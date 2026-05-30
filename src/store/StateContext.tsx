/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Product, Order, Review, WebsiteSettings, CartItem, Language, ComboGiftBox, DynamicCategory
} from '../types';
import { db, isFirebaseActive, handleFirestoreError, OperationType, auth, googleProvider } from '../firebase';
import { 
  collection, getDocs, doc, setDoc, addDoc, updateDoc, 
  deleteDoc, onSnapshot, query, orderBy 
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

// Helper to recursively remove undefined values before writing to Firestore
function sanitizeFirestoreData(obj: any): any {
  if (obj === null || obj === undefined) {
    return null;
  }
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeFirestoreData(item));
  }
  if (typeof obj === 'object') {
    const fresh: any = {};
    for (const key of Object.keys(obj)) {
      const val = obj[key];
      if (val !== undefined) {
        fresh[key] = sanitizeFirestoreData(val);
      }
    }
    return fresh;
  }
  return obj;
}

function isEmailAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  const adminEmails = ['kunarasasulaksan@gmail.com', 'agencyhimalayan18@gmail.com'];
  return adminEmails.includes(email.toLowerCase());
}

// Initial default settings
const DEFAULT_SETTINGS: WebsiteSettings = {
  aboutUs: "Welcome to ZYLO, your ultimate premium shopping destination offering traditional luxury and pure organic goodness. We specialize in bringing handpicked silk garments, artisanal chemical-free skin care, and rich farm-fresh organic nutrition directly to your doorstep in high-quality gift combo crates designed by you in real-time.",
  aboutUsTa: "சைலோ (ZYLO) நிறுவனத்திற்கு உங்களை அன்போடு வரவேற்கிறோம்! பாரம்பரிய பட்டு ஆடைகள், இயற்கையான அழகு சாதன பொருட்கள் மற்றும் பண்ணை-புதிய இயற்கை நவதானிய உணவுகளை உங்களின் விருப்பத்திற்கு ஏற்ப உங்கள் இல்லத்திற்கே கொண்டு சேர்க்கிறோம்.",
  contactPhone: "+91 98765 43210",
  contactWhatsApp: "+91 98765 43210",
  address: "123 Main Street, Chennai, Tamil Nadu, India",
  baseDeliveryCharge: 100,
  districtDeliveryCharges: {
    "chennai": 50,
    "coimbatore": 80,
    "madurai": 80,
    "trichy": 90,
    "outside": 150
  }
};

// Default products to seed database/local storage
const DIRECT_DEFAULT_PRODUCTS: Product[] = [];

// Initial reviews
const DEFAULT_REVIEWS: Review[] = [];

const DEFAULT_CATEGORIES: DynamicCategory[] = [
  { id: 'dresses', nameEn: 'Dresses', nameTa: 'ஆடைகள்', icon: '👗' },
  { id: 'beauty', nameEn: 'Beauty Care', nameTa: 'அழகு சாதனங்கள்', icon: '🧴' },
  { id: 'organic', nameEn: 'Organic Food', nameTa: 'இயற்கை உணவுகள்', icon: '🍯' }
];

interface StateContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  products: Product[];
  orders: Order[];
  reviews: Review[];
  settings: WebsiteSettings;
  cart: CartItem[];
  comboGiftBox: ComboGiftBox;
  categories: DynamicCategory[];
  saveCategory: (category: DynamicCategory) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, qty: number) => void;
  clearCart: () => void;
  
  // Combo Box Customizer
  addItemToBox: (item: { productId: string; productName: string; productNameTa: string; price: number; color: string; size?: string; category: string; productImage?: string }) => void;
  removeItemFromBox: (productId: string, color: string, size?: string) => void;
  updateBoxMeta: (name: string, note: string, colorHex: string) => void;
  addBoxToCart: () => void;
  clearGiftBox: () => void;
  
  // CRUD Operations
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  updateOrderDeliveryStatus: (orderId: string, status: Order['status']) => Promise<void>;
  saveSiteSettings: (newSettings: WebsiteSettings) => Promise<void>;
  placeNewOrder: (customerData: Omit<Order, 'id' | 'items' | 'giftBox' | 'deliveryCharges' | 'totalAmount' | 'status' | 'createdAt'>, overrideDeliveryCharge?: number, customCartOverride?: CartItem[]) => Promise<Order>;
  submitCustomerReview: (review: Omit<Review, 'id' | 'verified' | 'createdAt'>) => Promise<void>;
  
  // Status check
  isFirebaseActive: boolean;

  // Admin Context Shared States
  isAdminLoggedIn: boolean;
  setIsAdminLoggedIn: (val: boolean) => void;
}

const StateContext = createContext<StateContextType | undefined>(undefined);

export const StateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en'); // Defaulting to English as requested
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<DynamicCategory[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Custom 3D combo box builder state
  const [comboGiftBox, setComboGiftBox] = useState<ComboGiftBox>({
    customName: '',
    wishCardNote: '',
    boxColor: '#FF0055', // Red Pink branding hex
    items: [],
    totalPrice: 0
  });

  // Load from Firebase or LocalStorage
  useEffect(() => {
    // LocalStorage loading function
    const loadFromLocalStorage = () => {
      // Ensure we clear the items and reviews cache exactly once so the store begins empty as requested by user
      const hasClearedV4 = localStorage.getItem('zylo_cleared_empty_v4');
      if (!hasClearedV4) {
        localStorage.removeItem('zylo_products');
        localStorage.removeItem('zylo_reviews');
        localStorage.setItem('zylo_cleared_empty_v4', 'cleaned');
      }

      // Categories
      const localCats = localStorage.getItem('zylo_categories');
      const deletedCatsStr = localStorage.getItem('zylo_deleted_categories');
      const deletedCatIds: string[] = deletedCatsStr ? JSON.parse(deletedCatsStr) : [];
      if (localCats) {
        const parsed: DynamicCategory[] = JSON.parse(localCats);
        setCategories(parsed.filter(c => !deletedCatIds.includes(c.id)));
      } else {
        const filteredCats = DEFAULT_CATEGORIES.filter(c => !deletedCatIds.includes(c.id));
        localStorage.setItem('zylo_categories', JSON.stringify(filteredCats));
        setCategories(filteredCats);
      }

      // Products
      const localProds = localStorage.getItem('zylo_products');
      const deletedProdsStr = localStorage.getItem('zylo_deleted_products');
      const deletedIds: string[] = deletedProdsStr ? JSON.parse(deletedProdsStr) : [];
      if (localProds) {
        const parsed: Product[] = JSON.parse(localProds);
        setProducts(parsed.filter(p => !deletedIds.includes(p.id)));
      } else {
        const filteredSeed = DIRECT_DEFAULT_PRODUCTS.filter(p => !deletedIds.includes(p.id));
        localStorage.setItem('zylo_products', JSON.stringify(filteredSeed));
        setProducts(filteredSeed);
      }

      // Settings
      const localSettings = localStorage.getItem('zylo_settings');
      if (localSettings) {
        setSettings(JSON.parse(localSettings));
      } else {
        localStorage.setItem('zylo_settings', JSON.stringify(DEFAULT_SETTINGS));
        setSettings(DEFAULT_SETTINGS);
      }

      // Orders
      const localOrders = localStorage.getItem('zylo_orders');
      if (localOrders) {
        setOrders(JSON.parse(localOrders));
      } else {
        localStorage.setItem('zylo_orders', JSON.stringify([]));
        setOrders([]);
      }

      // Reviews
      const localReviews = localStorage.getItem('zylo_reviews');
      if (localReviews) {
        setReviews(JSON.parse(localReviews));
      } else {
        localStorage.setItem('zylo_reviews', JSON.stringify(DEFAULT_REVIEWS));
        setReviews(DEFAULT_REVIEWS);
      }

      // Read Cart
      const localCart = localStorage.getItem('zylo_cart');
      if (localCart) {
        setCart(JSON.parse(localCart));
      }
    };

    if (isFirebaseActive && db) {
      console.log("ZYLO Database Link: Real Firebase is active! Syncing collections.");
      
      // Real-time products
      const pUnsub = onSnapshot(collection(db, 'products'), (snapshot) => {
        let list: Product[] = [];
        if (!snapshot.empty) {
          snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as Product));
        }

        // Apply deleted products local filter
        const deletedProdsStr = localStorage.getItem('zylo_deleted_products');
        const deletedIds: string[] = deletedProdsStr ? JSON.parse(deletedProdsStr) : [];
        const filteredList = list.filter(p => !deletedIds.includes(p.id));

        // Merge with local storage to avoid discarding offline/local edits
        const localProdsStr = localStorage.getItem('zylo_products');
        if (localProdsStr) {
          try {
            const localList: Product[] = JSON.parse(localProdsStr);
            const activeLocalList = localList.filter(p => !deletedIds.includes(p.id));
            const mergedList = [...filteredList];
            
            activeLocalList.forEach((lp) => {
              const idx = mergedList.findIndex((p) => p.id === lp.id);
              if (idx !== -1) {
                const lpTime = lp.updatedAt || lp.createdAt || 0;
                const dbTime = mergedList[idx].updatedAt || mergedList[idx].createdAt || 0;
                if (lpTime > dbTime) {
                  mergedList[idx] = lp;
                }
              }
            });
            setProducts(mergedList);

          } catch (e) {
            setProducts(filteredList);
          }
        } else {
          setProducts(filteredList);
        }
      }, (err) => {
        console.warn("Firestore products fetch failed. Falling back to LocalStorage.", err);
        const deletedProdsStr = localStorage.getItem('zylo_deleted_products');
        const deletedIds: string[] = deletedProdsStr ? JSON.parse(deletedProdsStr) : [];
        const localProds = localStorage.getItem('zylo_products');
        if (localProds) {
          try {
            const parsed: Product[] = JSON.parse(localProds);
            setProducts(parsed.filter(p => !deletedIds.includes(p.id)));
          } catch (e) {
            setProducts(DIRECT_DEFAULT_PRODUCTS.filter(p => !deletedIds.includes(p.id)));
          }
        } else {
          setProducts(DIRECT_DEFAULT_PRODUCTS.filter(p => !deletedIds.includes(p.id)));
        }
      });

      // Real-time settings
      const sUnsub = onSnapshot(collection(db, 'settings'), (snapshot) => {
        let dbSettings: WebsiteSettings | null = null;
        if (!snapshot.empty) {
          snapshot.forEach((doc) => {
            if (doc.id === 'general') {
              dbSettings = doc.data() as WebsiteSettings;
            }
          });
        }

        const localSettingsStr = localStorage.getItem('zylo_settings');
        if (localSettingsStr) {
          try {
            const localSettings: WebsiteSettings = JSON.parse(localSettingsStr);
            if (dbSettings) {
              const localTime = localSettings.updatedAt || 0;
              const dbTime = (dbSettings as WebsiteSettings).updatedAt || 0;
              if (localTime >= dbTime) {
                setSettings(localSettings);
              } else {
                setSettings(dbSettings);
                localStorage.setItem('zylo_settings', JSON.stringify(dbSettings));
              }
            } else {
              setSettings(localSettings);
            }
          } catch (e) {
            if (dbSettings) setSettings(dbSettings);
          }
        } else if (dbSettings) {
          setSettings(dbSettings);
        } else {
          // Seed settings ONLY if verified admin
          const adminEmail = currentUser?.email || auth?.currentUser?.email;
          if (isEmailAdmin(adminEmail)) {
            setDoc(doc(db, 'settings', 'general'), DEFAULT_SETTINGS).catch(err => {
              console.warn("Seed settings failed", err);
            });
          }
          setSettings(DEFAULT_SETTINGS);
        }
      }, (err) => {
        console.warn("Firestore settings fetch failed. Falling back to LocalStorage.", err);
        const localSettings = localStorage.getItem('zylo_settings');
        if (localSettings) {
          try {
            setSettings(JSON.parse(localSettings));
          } catch (e) {
            setSettings(DEFAULT_SETTINGS);
          }
        } else {
          setSettings(DEFAULT_SETTINGS);
        }
      });

      // Real-time reviews
      const rUnsub = onSnapshot(collection(db, 'reviews'), (snapshot) => {
        const list: Review[] = [];
        snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as Review));
        list.sort((a, b) => b.createdAt - a.createdAt);
        setReviews(list);
      }, (err) => {
        console.warn("Firestore reviews fetch failed. Falling back to LocalStorage.", err);
        const localReviews = localStorage.getItem('zylo_reviews');
        if (localReviews) {
          try {
            setReviews(JSON.parse(localReviews));
          } catch (e) {
            setReviews(DEFAULT_REVIEWS);
          }
        } else {
          setReviews(DEFAULT_REVIEWS);
        }
      });

      // Real-time categories
      const cUnsub = onSnapshot(collection(db, 'categories'), (snapshot) => {
        let list: DynamicCategory[] = [];
        if (!snapshot.empty) {
          snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as DynamicCategory));
        } else {
          // Sync default seed to Firebase ONLY if verified admin
          const adminEmail = currentUser?.email || auth?.currentUser?.email;
          if (isEmailAdmin(adminEmail)) {
            DEFAULT_CATEGORIES.forEach(async (c) => {
              try {
                await setDoc(doc(db, 'categories', c.id), sanitizeFirestoreData(c));
              } catch (err) {
                console.warn("Category sync failed", err);
              }
            });
          }
          list = [...DEFAULT_CATEGORIES];
        }

        // Apply deleted categories local filter
        const deletedCatsStr = localStorage.getItem('zylo_deleted_categories');
        const deletedIds: string[] = deletedCatsStr ? JSON.parse(deletedCatsStr) : [];
        const filteredList = list.filter(c => !deletedIds.includes(c.id));

        // Merge with local storage to avoid discarding offline/local categories
        const localCatsStr = localStorage.getItem('zylo_categories');
        if (localCatsStr) {
          try {
            const localList: DynamicCategory[] = JSON.parse(localCatsStr);
            const activeLocalList = localList.filter(c => !deletedIds.includes(c.id));
            const mergedList = [...filteredList];

            activeLocalList.forEach((lc) => {
              const idx = mergedList.findIndex((c) => c.id === lc.id);
              if (idx === -1) {
                mergedList.push(lc);
              } else {
                const lcTime = lc.updatedAt || 0;
                const dbTime = mergedList[idx].updatedAt || 0;
                if (lcTime > dbTime) {
                  mergedList[idx] = lc;
                }
              }
            });
            setCategories(mergedList);
          } catch (e) {
            setCategories(filteredList);
          }
        } else {
          setCategories(filteredList);
        }
      }, (err) => {
        console.warn("Firestore categories fetch failed. Falling back to LocalStorage.", err);
        const deletedCatsStr = localStorage.getItem('zylo_deleted_categories');
        const deletedCatIds: string[] = deletedCatsStr ? JSON.parse(deletedCatsStr) : [];
        const localCats = localStorage.getItem('zylo_categories');
        if (localCats) {
          try {
            const parsed: DynamicCategory[] = JSON.parse(localCats);
            setCategories(parsed.filter(c => !deletedCatIds.includes(c.id)));
          } catch (e) {
            setCategories(DEFAULT_CATEGORIES.filter(c => !deletedCatIds.includes(c.id)));
          }
        } else {
          setCategories(DEFAULT_CATEGORIES.filter(c => !deletedCatIds.includes(c.id)));
        }
      });

      // Cart is always client-side
      const localCart = localStorage.getItem('zylo_cart');
      if (localCart) {
        setCart(JSON.parse(localCart));
      }

      return () => {
        pUnsub();
        sUnsub();
        rUnsub();
        cUnsub();
      };
    } else {
      // Local fallbacks
      loadFromLocalStorage();
    }
  }, [currentUser]);

  // Sync Firebase Auth states
  useEffect(() => {
    if (isFirebaseActive && auth) {
      const authUnsub = onAuthStateChanged(auth, (user) => {
        setCurrentUser(user);
        if (user && isEmailAdmin(user.email)) {
          console.log("ZYLO Admin Auth detected: ", user.email);
          setIsAdminLoggedIn(true);
        } else {
          setIsAdminLoggedIn(false);
        }
      });
      return () => authUnsub();
    }
  }, []);

  // Sync Orders in Real-time only when Firebase is active and Admin is verified
  useEffect(() => {
    if (isFirebaseActive && db) {
      const isFirebaseAuthAdmin = isEmailAdmin(currentUser?.email);
      if (isAdminLoggedIn && isFirebaseAuthAdmin) {
        console.log("ZYLO Admin verified with Firebase. Subscribing to Cloud Firestore orders.");
        const oUnsub = onSnapshot(collection(db, 'orders'), (snapshot) => {
          const list: Order[] = [];
          snapshot.forEach((doc) => list.push({ id: doc.id, ...doc.data() } as Order));
          // Sort newest first
          list.sort((a, b) => b.createdAt - a.createdAt);
          setOrders(list);
        }, (err) => {
          console.warn("Permission denied or access error in billing/orders listener:", err);
        });
        return () => oUnsub();
      } else {
        const localOrders = localStorage.getItem('zylo_orders');
        if (localOrders && isAdminLoggedIn) {
          setOrders(JSON.parse(localOrders));
        } else {
          setOrders([]);
        }
      }
    } else {
      const localOrders = localStorage.getItem('zylo_orders');
      if (localOrders && isAdminLoggedIn) {
        setOrders(JSON.parse(localOrders));
      } else {
        setOrders([]);
      }
    }
  }, [isAdminLoggedIn, currentUser]);

  // Save cart changes to local storage whenever cart updates
  useEffect(() => {
    localStorage.setItem('zylo_cart', JSON.stringify(cart));
  }, [cart]);

  // Cart operations
  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      // Check if item exists in cart with same product ID, color, and size
      const existingIdx = prev.findIndex(
        (i) => i.product.id === item.product.id && 
               i.selectedColor === item.selectedColor && 
               i.selectedSize === item.selectedSize &&
               !i.isGiftBox
      );
      if (existingIdx > -1) {
        const nextCart = [...prev];
        nextCart[existingIdx].quantity += item.quantity;
        return nextCart;
      }
      return [...prev, item];
    });
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const updateCartQuantity = (cartItemId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) => prev.map((item) => item.id === cartItemId ? { ...item, quantity: qty } : item));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Combo gift box customizer operations
  const addItemToBox = (item: { productId: string; productName: string; productNameTa: string; price: number; color: string; size?: string; category: string; productImage?: string }) => {
    setComboGiftBox((prev) => {
      // Limit to 6 items to prevent overflow in 3D rendering
      if (prev.items.length >= 6) {
        alert(language === 'ta' ? 'பரிசுப் பெட்டியில் அதிகபட்சமாக 6 பொருட்களை மட்டுமே சேர்க்க முடியும்!' : 'Your combo gift box can hold up to 6 items only!');
        return prev;
      }
      const nextItems = [...prev.items, item];
      const nextPrice = nextItems.reduce((acc, curr) => acc + curr.price, 0);
      return {
        ...prev,
        items: nextItems,
        totalPrice: nextPrice
      };
    });
  };

  const removeItemFromBox = (productId: string, color: string, size?: string) => {
    setComboGiftBox((prev) => {
      const idx = prev.items.findIndex((item) => item.productId === productId && item.color === color && item.size === size);
      if (idx === -1) return prev;
      const nextItems = [...prev.items];
      nextItems.splice(idx, 1);
      const nextPrice = nextItems.reduce((acc, curr) => acc + curr.price, 0);
      return {
        ...prev,
        items: nextItems,
        totalPrice: nextPrice
      };
    });
  };

  const updateBoxMeta = (name: string, note: string, colorHex: string) => {
    setComboGiftBox((prev) => ({
      ...prev,
      customName: name,
      wishCardNote: note,
      boxColor: colorHex
    }));
  };

  const addBoxToCart = () => {
    if (comboGiftBox.items.length === 0) {
      alert(language === 'ta' ? 'பெட்டி காலியாக உள்ளது! பொருட்களைச் சேர்த்த பின்னரே கூடையில் சேர்க்க முடியும்.' : 'The gift box is empty! Add items before placing in cart.');
      return;
    }
    if (!comboGiftBox.customName.trim()) {
      alert(language === 'ta' ? 'பெட்டியில் செதுக்குவதற்கு ஒரு பெயரை உள்ளிடவும்!' : 'Please enter a name to engrave on your Gift Box!');
      return;
    }

    const mockProduct: Product = {
      id: `combo-box-${Date.now()}`,
      name: `Custom Combo Box (${comboGiftBox.customName})`,
      nameTa: `வடிவமைத்த பரிசுப் பெட்டி (${comboGiftBox.customName})`,
      description: `Custom Gift box with ${comboGiftBox.items.length} items. Card Note: ${comboGiftBox.wishCardNote || 'None'}`,
      descriptionTa: `${comboGiftBox.items.length} பொருட்கள் கொண்ட தனிப்பயன் பரிசுப் பெட்டி. வாழ்த்து அட்டை: ${comboGiftBox.wishCardNote || 'இல்லை'}`,
      price: comboGiftBox.totalPrice,
      category: 'organic', // Treat as gift suite
      images: {},
      featured: false,
      createdAt: Date.now()
    };

    const cartItem: CartItem = {
      id: `box-${Date.now()}`,
      product: mockProduct,
      selectedColor: comboGiftBox.boxColor,
      selectedSize: 'Premium Crate',
      quantity: 1,
      isGiftBox: true,
      customBoxData: comboGiftBox
    };

    // Stash actual box config so order holds it securely
    (cartItem as any).customBoxData = comboGiftBox;

    setCart((prev) => [...prev, cartItem]);
    clearGiftBox();
    alert(language === 'ta' ? 'பரிசுப் பெட்டி கூடையில் வெற்றிகரமாக சேர்க்கப்பட்டது!' : 'Your Custom Gift Box is placed in the Cart!');
  };

  const clearGiftBox = () => {
    setComboGiftBox({
      customName: '',
      wishCardNote: '',
      boxColor: '#FF0055',
      items: [],
      totalPrice: 0
    });
  };

  // Database actions conforming to system-spec error handling and atomic saves
  const saveProduct = async (product: Product) => {
    const finalProduct = { ...product, updatedAt: Date.now() };
    const originalProds = [...products];

    // Maintain local tracking list of deleted products
    const deletedProdsStr = localStorage.getItem('zylo_deleted_products');
    let deletedIds: string[] = deletedProdsStr ? JSON.parse(deletedProdsStr) : [];
    if (deletedIds.includes(product.id)) {
      deletedIds = deletedIds.filter(id => id !== product.id);
      localStorage.setItem('zylo_deleted_products', JSON.stringify(deletedIds));
    }

    // Immediate optimistic local update
    const nextProds = products.some(p => p.id === finalProduct.id)
      ? products.map(p => p.id === finalProduct.id ? finalProduct : p)
      : [...products, finalProduct];
    setProducts(nextProds);
    localStorage.setItem('zylo_products', JSON.stringify(nextProds));

    if (isFirebaseActive && db) {
      if (!isAdminLoggedIn || !auth?.currentUser) {
        console.info("Offline administrator: product save stashed locally in localStorage/state (Google Auth not verified)");
        return;
      }
      try {
        await setDoc(doc(db, 'products', finalProduct.id), sanitizeFirestoreData(finalProduct));
      } catch (err) {
        // Rollback
        setProducts(originalProds);
        localStorage.setItem('zylo_products', JSON.stringify(originalProds));
        handleFirestoreError(err, OperationType.WRITE, `products/${finalProduct.id}`);
      }
    }
  };

  const deleteProduct = async (productId: string) => {
    console.log("StateContext: Attempting deletion of product:", productId);
    const originalProds = [...products];

    // Track deleted product locally to prevent snapshot overwrite
    const deletedProdsStr = localStorage.getItem('zylo_deleted_products');
    const deletedIds: string[] = deletedProdsStr ? JSON.parse(deletedProdsStr) : [];
    if (!deletedIds.includes(productId)) {
      deletedIds.push(productId);
      localStorage.setItem('zylo_deleted_products', JSON.stringify(deletedIds));
    }

    const nextProds = products.filter(p => p.id !== productId);
    setProducts(nextProds);
    localStorage.setItem('zylo_products', JSON.stringify(nextProds));

    if (isFirebaseActive && db) {
      if (!isAdminLoggedIn || !auth?.currentUser) {
        console.info("Offline administrator: product deletion stashed locally in localStorage/state (Google Auth not verified)");
        return;
      }
      try {
        console.log("StateContext: Deleting from Firestore:", productId);
        await deleteDoc(doc(db, 'products', productId));
        console.log("StateContext: Successfully deleted from Firestore:", productId);
      } catch (err) {
        console.error("StateContext: Error deleting from Firestore:", err);
        setProducts(originalProds);
        localStorage.setItem('zylo_products', JSON.stringify(originalProds));
        handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
      }
    }
  };

  const saveCategory = async (cat: DynamicCategory) => {
    const finalCat = { ...cat, updatedAt: Date.now() };
    const originalCats = [...categories];

    // Maintain local tracking list of deleted categories
    const deletedCatsStr = localStorage.getItem('zylo_deleted_categories');
    let deletedIds: string[] = deletedCatsStr ? JSON.parse(deletedCatsStr) : [];
    if (deletedIds.includes(cat.id)) {
      deletedIds = deletedIds.filter(id => id !== cat.id);
      localStorage.setItem('zylo_deleted_categories', JSON.stringify(deletedIds));
    }

    const nextCats = categories.filter(c => c.id !== finalCat.id);
    nextCats.push(finalCat);
    setCategories(nextCats);
    localStorage.setItem('zylo_categories', JSON.stringify(nextCats));

    if (isFirebaseActive && db) {
      if (!isAdminLoggedIn || !auth?.currentUser) {
        console.info("Offline administrator: category save stashed locally in localStorage/state (Google Auth not verified)");
        return;
      }
      try {
        await setDoc(doc(db, 'categories', finalCat.id), sanitizeFirestoreData(finalCat));
      } catch (err) {
        setCategories(originalCats);
        localStorage.setItem('zylo_categories', JSON.stringify(originalCats));
        handleFirestoreError(err, OperationType.WRITE, `categories/${finalCat.id}`);
      }
    }
  };

  const deleteCategory = async (categoryId: string) => {
    const originalCats = [...categories];

    // Track deleted category to prevent snapshot overwrites
    const deletedCatsStr = localStorage.getItem('zylo_deleted_categories');
    const deletedIds: string[] = deletedCatsStr ? JSON.parse(deletedCatsStr) : [];
    if (!deletedIds.includes(categoryId)) {
      deletedIds.push(categoryId);
      localStorage.setItem('zylo_deleted_categories', JSON.stringify(deletedIds));
    }

    const nextCats = categories.filter(c => c.id !== categoryId);
    setCategories(nextCats);
    localStorage.setItem('zylo_categories', JSON.stringify(nextCats));

    if (isFirebaseActive && db) {
      if (!isAdminLoggedIn || !auth?.currentUser) {
        console.info("Offline administrator: category deletion stashed locally in localStorage/state (Google Auth not verified)");
        return;
      }
      try {
        await deleteDoc(doc(db, 'categories', categoryId));
      } catch (err) {
        setCategories(originalCats);
        localStorage.setItem('zylo_categories', JSON.stringify(originalCats));
        handleFirestoreError(err, OperationType.DELETE, `categories/${categoryId}`);
      }
    }
  };

  const updateOrderDeliveryStatus = async (orderId: string, status: Order['status']) => {
    const originalOrders = [...orders];
    const nextOrders = orders.map(o => o.id === orderId ? { ...o, status } : o);
    setOrders(nextOrders);
    localStorage.setItem('zylo_orders', JSON.stringify(nextOrders));

    if (isFirebaseActive && db) {
      if (!isAdminLoggedIn || !auth?.currentUser) {
        console.info("Offline administrator: order status shift stashed locally in localStorage/state (Google Auth not verified)");
        return;
      }
      try {
        await updateDoc(doc(db, 'orders', orderId), { status });
      } catch (err) {
        setOrders(originalOrders);
        localStorage.setItem('zylo_orders', JSON.stringify(originalOrders));
        handleFirestoreError(err, OperationType.UPDATE, `orders/${orderId}`);
      }
    }
  };

  const saveSiteSettings = async (newSettings: WebsiteSettings) => {
    const finalSettings = { ...newSettings, updatedAt: Date.now() };
    const originalSettings = settings;
    setSettings(finalSettings);
    localStorage.setItem('zylo_settings', JSON.stringify(finalSettings));

    if (isFirebaseActive && db) {
      if (!isAdminLoggedIn || !auth?.currentUser) {
        console.info("Offline administrator: web configuration stashed locally in localStorage/state (Google Auth not verified)");
        return;
      }
      try {
        await setDoc(doc(db, 'settings', 'general'), finalSettings);
      } catch (err) {
        setSettings(originalSettings);
        localStorage.setItem('zylo_settings', JSON.stringify(originalSettings));
        handleFirestoreError(err, OperationType.WRITE, 'settings/general');
      }
    }
  };

  const deleteOrder = async (orderId: string) => {
    const originalOrders = [...orders];
    const nextOrders = orders.filter(o => o.id !== orderId);
    setOrders(nextOrders);
    localStorage.setItem('zylo_orders', JSON.stringify(nextOrders));

    if (isFirebaseActive && db) {
      if (!isEmailAdmin(auth?.currentUser?.email) && !isAdminLoggedIn) {
        console.info("Offline or unverified administrator: order deletion stashed locally");
        return;
      }
      try {
        await deleteDoc(doc(db, 'orders', orderId));
      } catch (err) {
        setOrders(originalOrders);
        localStorage.setItem('zylo_orders', JSON.stringify(originalOrders));
        handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
      }
    }
  };

  const deleteReview = async (reviewId: string) => {
    const originalReviews = [...reviews];
    const nextReviews = reviews.filter(r => r.id !== reviewId);
    setReviews(nextReviews);
    localStorage.setItem('zylo_reviews', JSON.stringify(nextReviews));

    if (isFirebaseActive && db) {
      if (!isEmailAdmin(auth?.currentUser?.email) && !isAdminLoggedIn) {
        console.info("Offline or unverified administrator: review deletion stashed locally");
        return;
      }
      try {
        await deleteDoc(doc(db, 'reviews', reviewId));
      } catch (err) {
        setReviews(originalReviews);
        localStorage.setItem('zylo_reviews', JSON.stringify(originalReviews));
        handleFirestoreError(err, OperationType.DELETE, `reviews/${reviewId}`);
      }
    }
  };

  const submitCustomerReview = async (reviewInput: Omit<Review, 'id' | 'verified' | 'createdAt'>) => {
    const newId = `rev-${Date.now()}`;
    const newRev: Review = {
      ...reviewInput,
      id: newId,
      verified: true, // Auto-verified for live demo
      createdAt: Date.now()
    };

    const nextReviews = [newRev, ...reviews];
    setReviews(nextReviews);
    localStorage.setItem('zylo_reviews', JSON.stringify(nextReviews));

    if (isFirebaseActive && db) {
      try {
        await setDoc(doc(db, 'reviews', newId), sanitizeFirestoreData(newRev));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reviews/${newId}`);
      }
    }
  };

  // Placing order with Invoice Order Code generations
  const placeNewOrder = async (
    customerData: Omit<Order, 'id' | 'items' | 'giftBox' | 'deliveryCharges' | 'totalAmount' | 'status' | 'createdAt'>,
    overrideDeliveryCharge?: number,
    customCartOverride?: CartItem[]
  ): Promise<Order> => {
    // Generate a beautiful, unique order invoice code e.g. ZYLO-2026-X83C
    const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codeSuffix = '';
    for (let i = 0; i < 4; i++) {
      codeSuffix += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    const orderId = `ZYLO-2026-${codeSuffix}`;

    const cartToUse = customCartOverride || cart;

    // Map cart items
    const orderItems = cartToUse.filter(c => !c.isGiftBox).map((c) => ({
      productId: c.product.id,
      productName: c.product.name,
      productNameTa: c.product.nameTa,
      price: c.product.price,
      color: c.selectedColor,
      size: c.selectedSize,
      quantity: c.quantity
    }));

    // Check if there is a gift box inside the cart
    const boxCartItem = cartToUse.find(c => c.isGiftBox);
    const boxData: ComboGiftBox | undefined = boxCartItem ? (boxCartItem as any).customBoxData : undefined;

    // Calculate sum of individual items
    const itemsTotal = orderItems.reduce((acc, curr) => acc + (curr.price * curr.quantity), 0);
    const boxTotal = boxData ? boxData.totalPrice : 0;
    const finalDeliveryCharge = overrideDeliveryCharge !== undefined ? overrideDeliveryCharge : settings.baseDeliveryCharge;
    const finalBill = itemsTotal + boxTotal + finalDeliveryCharge;

    const fullOrder: Order = {
      ...customerData,
      id: orderId,
      items: orderItems,
      giftBox: boxData,
      deliveryCharges: finalDeliveryCharge,
      totalAmount: finalBill,
      status: 'Pending',
      createdAt: Date.now()
    };

    // Save to State and LocalStorage
    const nextOrders = [fullOrder, ...orders];
    setOrders(nextOrders);
    localStorage.setItem('zylo_orders', JSON.stringify(nextOrders));

    // Clear cart after purchase
    if (!customCartOverride || customCartOverride === cart) {
      clearCart();
    }

    // Save to Firebase
    if (isFirebaseActive && db) {
      try {
        await setDoc(doc(db, 'orders', orderId), sanitizeFirestoreData(fullOrder));
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `orders/${orderId}`);
      }
    }

    return fullOrder;
  };

  return (
    <StateContext.Provider value={{
      language,
      setLanguage,
      products,
      orders,
      reviews,
      settings,
      cart,
      comboGiftBox,
      categories,
      saveCategory,
      deleteCategory,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      addItemToBox,
      removeItemFromBox,
      updateBoxMeta,
      addBoxToCart,
      clearGiftBox,
      saveProduct,
      deleteProduct,
      deleteOrder,
      deleteReview,
      updateOrderDeliveryStatus,
      saveSiteSettings,
      placeNewOrder,
      submitCustomerReview,
      isFirebaseActive,
      isAdminLoggedIn,
      setIsAdminLoggedIn
    }}>
      {children}
    </StateContext.Provider>
  );
};

export const useStateContext = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error('useStateContext must be used within a StateProvider');
  }
  return context;
};
