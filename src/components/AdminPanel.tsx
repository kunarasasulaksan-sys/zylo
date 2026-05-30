/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, Order, Review, WebsiteSettings, Language, TRANSLATIONS, ProductVariantColor, DynamicCategory, SRI_LANKA_DISTRICTS } from '../types';
import { PackagePlus, ClipboardList, Settings, ShieldCheck, Trash2, Plus, X, Lock, Eye, Check, LayoutGrid } from 'lucide-react';
import { useStateContext } from '../store/StateContext';

interface AdminPanelProps {
  language: Language;
  products: Product[];
  orders: Order[];
  reviews: Review[];
  settings: WebsiteSettings;
  onSaveProduct: (p: Product) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  onSaveSettings: (s: WebsiteSettings) => Promise<void>;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  language,
  products,
  orders,
  reviews,
  settings,
  onSaveProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onSaveSettings
}) => {
  const t = TRANSLATIONS[language];
  const { categories, saveCategory, deleteCategory, deleteOrder, deleteReview } = useStateContext();
  const [activeSubTab, setActiveSubTab] = useState<'products' | 'orders' | 'reviews' | 'settings' | 'categories'>('orders');
  
  // Product Form states
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingProductId, setDeletingProductId] = useState<string | null>(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);
  const [deletingOrderId, setDeletingOrderId] = useState<string | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const [hasColorVariants, setHasColorVariants] = useState(true);
  const [prodForm, setProdForm] = useState<{
    name: string;
    nameTa: string;
    description: string;
    descriptionTa: string;
    price: number;
    category: string;
    subcategory?: 'male' | 'female' | 'baby';
    room: string;
    sizes: string[];
    colors: ProductVariantColor[];
    images: { [key: string]: string | string[] };
    comboCompatible: boolean;
  }>({
    name: '',
    nameTa: '',
    description: '',
    descriptionTa: '',
    price: 0,
    category: 'organic',
    sizes: [],
    colors: [],
    images: {},
    comboCompatible: false
  });

  // Color variant line item form helper
  const [newColorLine, setNewColorLine] = useState({
    name: '',
    nameTa: '',
    colorHex: '#000000',
    imageBase64: ''
  });

  // Website details states
  const [webForm, setWebForm] = useState<WebsiteSettings>({ ...settings });

  // Category Form states
  const [catId, setCatId] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catNameTa, setCatNameTa] = useState('');
  const [catIcon, setCatIcon] = useState('🎁');

  // Handle opening New vs Edit product
  const handleOpenNewProduct = () => {
    setEditingProduct(null);
    setHasColorVariants(false);
    setProdForm({
      name: '',
      nameTa: '',
      description: '',
      descriptionTa: '',
      price: 0,
      category: 'organic',
      subcategory: undefined,
      room: '',
      sizes: [],
      colors: [],
      images: {},
      comboCompatible: false
    });
    setIsFormOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    const usesColors = prod.colors && prod.colors.length > 0;
    setHasColorVariants(usesColors);
    setProdForm({
      name: prod.name,
      nameTa: prod.nameTa,
      description: prod.description,
      descriptionTa: prod.descriptionTa,
      price: prod.price,
      category: prod.category,
      subcategory: prod.subcategory,
      room: prod.room || '',
      sizes: prod.sizes || [],
      colors: prod.colors || [],
      images: prod.images || {},
      comboCompatible: prod.comboCompatible || false
    });
    setIsFormOpen(true);
  };

  // Base64 Image Upload converting file input with multi-image support
  const handleColorImageUpload = (e: React.ChangeEvent<HTMLInputElement>, colorName: string) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    (Array.from(files) as File[]).forEach((file: File) => {
      if (file.size > 1.5 * 1024 * 1024) {
        alert(language === 'ta' ? 'அதிகபட்ச அளவு 1.5MB மட்டுமே! சிறிய அளவிலான அளவை தேர்வு செய்க.' : `File "${file.name}" is too large! Max allowance is 1.5MB for offline memory safety.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const loadedBase64 = reader.result;
          setProdForm((prev) => {
            const currentVal = prev.images[colorName];
            let list: string[] = [];
            if (Array.isArray(currentVal)) {
              list = [...currentVal];
            } else if (typeof currentVal === 'string' && currentVal) {
              list = [currentVal];
            }
            list.push(loadedBase64);

            return {
              ...prev,
              images: {
                ...prev.images,
                [colorName]: list
              }
            };
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Triggering Base64 for the color variant creation line itself
  const handleColorLineImageBlob = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewColorLine((prev) => ({ ...prev, imageBase64: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddColorLine = () => {
    if (!newColorLine.name.trim() || !newColorLine.nameTa.trim()) {
      alert(language === 'ta' ? 'வண்ண விவரங்களை நிரப்பவும்!' : 'Please enter Color Variant Names!');
      return;
    }

    // Add to color array
    const colorObj: ProductVariantColor = {
      name: newColorLine.name,
      nameTa: newColorLine.nameTa,
      colorHex: newColorLine.colorHex
    };

    setProdForm((prev) => {
      const currentVal = prev.images[newColorLine.name];
      let list: string[] = [];
      if (Array.isArray(currentVal)) {
        list = [...currentVal];
      } else if (typeof currentVal === 'string' && currentVal) {
        list = [currentVal];
      }
      if (newColorLine.imageBase64) {
        list.push(newColorLine.imageBase64);
      }

      return {
        ...prev,
        colors: [...prev.colors, colorObj],
        images: list.length > 0
          ? { ...prev.images, [newColorLine.name]: list }
          : prev.images
      };
    });

    // Reset line
    setNewColorLine({
      name: '',
      nameTa: '',
      colorHex: '#000000',
      imageBase64: ''
    });
  };

  const handleRemoveColorLine = (idx: number, colorName: string) => {
    setProdForm((prev) => {
      const nextColors = [...prev.colors];
      nextColors.splice(idx, 1);
      const nextImages = { ...prev.images };
      delete nextImages[colorName];
      return {
        ...prev,
        colors: nextColors,
        images: nextImages
      };
    });
  };

  const handleRemoveColorImage = (colorName: string, imgIdx: number) => {
    setProdForm((prev) => {
      const currentVal = prev.images[colorName];
      let list: string[] = [];
      if (Array.isArray(currentVal)) {
        list = [...currentVal];
      } else if (typeof currentVal === 'string' && currentVal) {
        list = [currentVal];
      }
      list.splice(imgIdx, 1);
      
      const nextImages = { ...prev.images };
      if (list.length === 0) {
        delete nextImages[colorName];
      } else {
        nextImages[colorName] = list;
      }

      return {
        ...prev,
        images: nextImages
      };
    });
  };

  const handleStandardImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    (Array.from(files) as File[]).forEach((file: File) => {
      if (file.size > 1.5 * 1024 * 1024) {
        alert(language === 'ta' ? 'அதிகபட்ச அளவு 1.5MB மட்டுமே! சிறிய அளவிலான அளவை தேர்வு செய்க.' : `File "${file.name}" is too large! Max allowance is 1.5MB for offline memory safety.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const loadedBase64 = reader.result;
          setProdForm((prev) => {
            const currentVal = prev.images['No Variant'];
            let list: string[] = [];
            if (Array.isArray(currentVal)) {
              list = [...currentVal];
            } else if (typeof currentVal === 'string' && currentVal) {
              list = [currentVal];
            }
            list.push(loadedBase64);

            return {
              ...prev,
              images: {
                ...prev.images,
                'No Variant': list
              }
            };
          });
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveStandardImage = (imgIdx: number) => {
    setProdForm((prev) => {
      const currentVal = prev.images['No Variant'];
      let list: string[] = [];
      if (Array.isArray(currentVal)) {
        list = [...currentVal];
      } else if (typeof currentVal === 'string' && currentVal) {
        list = [currentVal];
      }
      list.splice(imgIdx, 1);
      
      const nextImages = { ...prev.images };
      if (list.length === 0) {
        delete nextImages['No Variant'];
      } else {
        nextImages['No Variant'] = list;
      }

      return {
        ...prev,
        images: nextImages
      };
    });
  };

  const handleSaveProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Saving product:", prodForm, "Editing product:", editingProduct);
    if (!prodForm.name.trim() || !prodForm.nameTa.trim() || prodForm.price <= 0) {
      alert(language === 'ta' ? 'தயவுசெய்து அத்தியாவசிய விவரங்களை நிரப்பவும்!' : 'Mandatory fields are incomplete!');
      return;
    }

    const finalProduct: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      name: prodForm.name,
      nameTa: prodForm.nameTa,
      description: prodForm.description,
      descriptionTa: prodForm.descriptionTa,
      price: Number(prodForm.price),
      category: prodForm.category,
      subcategory: prodForm.subcategory,
      room: prodForm.room || undefined,
      sizes: hasColorVariants ? prodForm.sizes : [],
      colors: hasColorVariants ? prodForm.colors : [],
      images: prodForm.images,
      featured: editingProduct ? editingProduct.featured : false,
      createdAt: editingProduct ? editingProduct.createdAt : Date.now(),
      comboCompatible: prodForm.comboCompatible
    };
    
    console.log("Final product to save:", finalProduct);
    console.log("Images object:", prodForm.images);

    try {
      await onSaveProduct(finalProduct);
      setIsFormOpen(false);
      alert(language === 'ta' ? 'தயாரிப்பு வெற்றிகரமாக சேமிக்கப்பட்டது!' : 'Product details saved successfully!');
    } catch (err) {
      console.error("Error saving product:", err);
      alert('Error occurred saving product');
    }
  };

  const handleSaveSettingsForm = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await onSaveSettings(webForm);
      alert(language === 'ta' ? 'வலைத்தள அமைப்புகள் புதுப்பிக்கப்பட்டது!' : 'Settings updated in cloud!');
    } catch (err) {
      alert('Error saving settings');
    }
  };

  return (
    <div id="admin_full_dashboard" className="container mx-auto px-4 py-8 max-w-7xl">
      
      {/* Admin Panel Hero banner */}
      <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 text-white mb-8">
        <div>
          <span className="bg-red-500/10 text-red-400 font-mono text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full border border-red-500/20">
            SYSTEM ACCESS ACTIVE
          </span>
          <h2 className="font-sans font-black text-2xl tracking-tight mt-3">{t.adminTitle}</h2>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            {language === 'ta' ? 'இங்கு நீங்கள் புதிய தயரிப்புகளை சேர்க்கலாம், ஆர்டர்களின் நிலைகளை மாற்றலாம் மற்றும் மற்ற அமைப்புகளை நிர்வகிக்கலாம்.' : 'Perform product records CRUD, shift customer parcel status lines, and update delivery prices.'}
          </p>
        </div>

        {/* Dashboard quick metric figures */}
        <div className="flex gap-6 shrink-0 text-right">
          <div>
            <span className="text-xs text-slate-400 block uppercase font-mono font-bold tracking-wide">Products</span>
            <span className="text-2xl font-black text-red-500">{products.length}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block uppercase font-mono font-bold tracking-wide">Orders</span>
            <span className="text-2xl font-black text-pink-500">{orders.length}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block uppercase font-mono font-bold tracking-wide">Reviews</span>
            <span className="text-2xl font-black text-yellow-500">{reviews.length}</span>
          </div>
        </div>
      </div>

      {/* Internal Navigation tabs */}
      <div className="flex items-center gap-1.5 mb-8 border-b border-slate-100 pb-4 overflow-x-auto shrink-0">
        <button
          onClick={() => setActiveSubTab('orders')}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'orders' ? 'bg-red-600 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          {language === 'ta' ? 'ஆர்டர்கள் (Orders Stream)' : 'Orders Stream'}
        </button>

        <button
          onClick={() => setActiveSubTab('products')}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'products' ? 'bg-red-600 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <PackagePlus className="w-4 h-4" />
          {language === 'ta' ? 'தயாரிப்புகள் திருத்தம் (Products CRUD)' : 'Products CRUD'}
        </button>

        <button
          onClick={() => setActiveSubTab('categories')}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'categories' ? 'bg-red-600 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          {language === 'ta' ? 'பொருள் வகை அறை (Category Room)' : 'Item Category Room'}
        </button>

        <button
          onClick={() => setActiveSubTab('reviews')}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'reviews' ? 'bg-red-600 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          {language === 'ta' ? 'வாடிக்கையாளர் மதிப்புரைகள்' : 'Verified Reviews Room'}
        </button>

        <button
          onClick={() => setActiveSubTab('settings')}
          className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 ${
            activeSubTab === 'settings' ? 'bg-red-600 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Settings className="w-4 h-4" />
          {language === 'ta' ? 'விளம்பர தளம் அமைத்தல்' : 'Store Configuration'}
        </button>
      </div>

      {/* RENDER ACTIVE TAB BODY */}
      
      {/* ======================= TAB 1: ORDERS STREAM ======================= */}
      {activeSubTab === 'orders' && (
        <div id="admin_orders_subpanel" className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-sm overflow-hidden">
          <h3 className="font-sans font-black text-slate-900 text-lg mb-6">Customer Shopping Order Stream</h3>
          
          {orders.length === 0 ? (
            <div className="text-center py-16 text-slate-400 font-sans">
              <span className="text-4xl block mb-2">📥</span>
              {language === 'ta' ? 'ஆர்டர்கள் எதுவும் இன்னும் வரவில்லை!' : 'No customer orders received yet!'}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-mono font-bold tracking-widest text-[10px]">
                    <th className="py-4 px-3">Order ID</th>
                    <th className="py-4 px-3">Customer Details</th>
                    <th className="py-4 px-3">Items Purchased</th>
                    <th className="py-4 px-3">Parcel Address</th>
                    <th className="py-4 px-3 text-right">Total sum</th>
                    <th className="py-4 px-3 text-center">Status</th>
                    <th className="py-4 px-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((or) => (
                    <tr key={or.id} id={`admin-order-row-${or.id}`} className="hover:bg-slate-50/50 transition-colors">
                      {/* Code */}
                      <td className="py-4 px-3 font-mono font-extrabold text-red-600 whitespace-nowrap align-top">
                        {or.id}
                      </td>

                      {/* Customer Info */}
                      <td className="py-4 px-3 align-top font-sans space-y-1">
                        <span className="font-extrabold text-slate-905 block">{or.customerName}</span>
                        <span className="font-mono text-slate-500 block">{or.phoneNumber}</span>
                        {or.altPhone && <span className="font-mono text-[10px] text-slate-400 block">Alt: {or.altPhone}</span>}
                        {or.email && <span className="text-[10px] text-slate-500 block line-clamp-1">{or.email}</span>}
                      </td>

                      {/* Purchased products */}
                      <td className="py-4 px-3 align-top font-mono max-w-[250px]">
                        <div className="space-y-1 text-[11px] leading-relaxed">
                          {or.items.map((it, idx) => (
                            <div key={idx} className="text-slate-750">
                              • {language === 'ta' ? it.productNameTa : it.productName} 
                              <span className="text-slate-400 text-[10px]"> ({it.color || 'Natural'}) x {it.quantity}</span>
                            </div>
                          ))}

                          {or.giftBox && (
                            <div className="text-pink-600 font-bold bg-pink-50 p-1.5 rounded-lg border border-pink-100/65 mt-1">
                              🎁 Custom Crate ({or.giftBox.customName})
                              <div className="text-[10px] text-slate-500 font-normal pl-2 mt-0.5">
                                Note: "{or.giftBox.wishCardNote}"
                              </div>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Parcel Destination details */}
                      <td className="py-4 px-3 align-top font-sans max-w-[200px]">
                        <span className="font-extrabold text-slate-800 block">{or.district}</span>
                        <p className="text-slate-500 text-[11px] mt-1 leading-normal">{or.address}</p>
                        {or.landmark && (
                          <div className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded mt-1.5 w-fit font-semibold">
                            📍 LandMark: {or.landmark}
                          </div>
                        )}
                        {or.customNote && (
                          <p className="text-[10px] text-slate-400 italic mt-1 font-mono">"{or.customNote}"</p>
                        )}
                      </td>

                      {/* Fees */}
                      <td className="py-4 px-3 text-right font-mono font-bold text-slate-900 align-top">
                        {t.currency} {or.totalAmount.toLocaleString()}
                        <small className="block text-[8px] text-slate-400 font-sans mt-0.5">({t.currency} {or.deliveryCharges} Delivery)</small>
                      </td>

                      {/* Dynamic status selection dropdown */}
                      <td className="py-4 px-3 align-top text-center whitespace-nowrap">
                        <select
                          id={`admin-status-dropdown-${or.id}`}
                          value={or.status}
                          onChange={(e) => onUpdateOrderStatus(or.id, e.target.value as Order['status'])}
                          className={`px-3 py-1.5 rounded-full text-[10px] font-bold font-sans border focus:outline-none transition-all ${
                            or.status === 'Pending' ? 'bg-amber-50 border-amber-200 text-amber-700' :
                            or.status === 'Shipped' ? 'bg-blue-50 border-blue-200 text-blue-700' :
                            or.status === 'Delivered' ? 'bg-green-50 border-green-200 text-green-700' :
                            'bg-slate-50 border-slate-200 text-slate-500'
                          }`}
                        >
                          <option value="Pending">{t.pending}</option>
                          <option value="Shipped">{t.shipped}</option>
                          <option value="Delivered">{t.delivered}</option>
                          <option value="Cancelled">{t.cancelled}</option>
                        </select>
                      </td>

                      {/* Deletion action */}
                      <td className="py-4 px-3 align-top text-center whitespace-nowrap">
                        {deletingOrderId === or.id ? (
                          <div className="flex flex-col items-center gap-1">
                            <span className="text-[9px] text-red-600 font-bold">Confirm?</span>
                            <div className="flex gap-1.5 justify-center">
                              <button
                                id={`admin-confirm-delete-order-btn-${or.id}`}
                                onClick={async () => {
                                  try {
                                    await deleteOrder(or.id);
                                    setDeletingOrderId(null);
                                  } catch (error) {
                                    console.error("Order delete error", error);
                                  }
                                }}
                                className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white rounded font-bold text-[9px]"
                              >
                                {language === 'ta' ? 'ஆம்' : 'Yes'}
                              </button>
                              <button
                                id={`admin-cancel-delete-order-btn-${or.id}`}
                                onClick={() => setDeletingOrderId(null)}
                                className="px-2 py-0.5 bg-slate-250 hover:bg-slate-300 text-slate-700 rounded font-bold text-[9px]"
                              >
                                {language === 'ta' ? 'இல்லை' : 'No'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            id={`admin-delete-order-btn-${or.id}`}
                            onClick={() => setDeletingOrderId(or.id)}
                            className="p-1 px-2 text-slate-400 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer inline-flex items-center"
                            title={language === 'ta' ? 'ஆர்டரை நீக்கு' : 'Delete Order'}
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}


      {/* ======================= TAB 2: PRODUCTS CRUD ======================= */}
      {activeSubTab === 'products' && (
        <div id="admin_products_subpanel" className="space-y-6">
          <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-sm flex items-center justify-between gap-4">
            <div>
              <h3 className="font-sans font-black text-slate-900 text-lg">Product Portfolio List</h3>
              <p className="text-xs text-slate-400 mt-1">Manage core e-commerce product lists in real-time.</p>
            </div>
            
            <button
              id="admin_add_product_btn"
              onClick={handleOpenNewProduct}
              className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl flex items-center gap-1.5 text-xs font-bold transition-transform active:scale-95"
            >
              <Plus className="w-4.5 h-4.5 shrink-0" />
              {t.addProduct}
            </button>
          </div>

          {/* Form Editor Overlay Panel */}
          {isFormOpen && (
            <div id="product_crud_form_container" className="bg-white border-2 border-slate-200 rounded-3xl p-6 md:p-8 shadow-md">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                <h4 className="font-sans font-black text-base text-slate-900">
                  {editingProduct ? t.editProduct : t.addProduct}
                </h4>
                <button
                  id="close_crud_panel"
                  onClick={() => setIsFormOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-800 border border-slate-200 rounded-full hover:bg-slate-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveProductForm} className="space-y-6">
                
                {/* 1. Name properties */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.productNameEn}</label>
                    <input
                      id="form_prod_name_en"
                      type="text"
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none"
                      value={prodForm.name}
                      onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                      placeholder="e.g. Traditional Red Sandalwood Soap"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.productNameTa}</label>
                    <input
                      id="form_prod_name_ta"
                      type="text"
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none"
                      value={prodForm.nameTa}
                      onChange={(e) => setProdForm({ ...prodForm, nameTa: e.target.value })}
                      placeholder="எ.கா: பாரம்பரிய செஞ்சந்தன சோப்பு"
                    />
                  </div>
                </div>

                {/* 2. Descriptions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.descEn}</label>
                    <textarea
                      id="form_prod_desc_en"
                      rows={3}
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none resize-none"
                      value={prodForm.description}
                      onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.descTa}</label>
                    <textarea
                      id="form_prod_desc_ta"
                      rows={3}
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none resize-none"
                      value={prodForm.descriptionTa}
                      onChange={(e) => setProdForm({ ...prodForm, descriptionTa: e.target.value })}
                    />
                  </div>
                </div>

                {/* 3. Category & Price */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.priceRs}</label>
                    <input
                      id="form_prod_price"
                      type="number"
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none"
                      value={prodForm.price || ''}
                      onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">Category *</label>
                    <select
                      id="form_prod_category"
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none"
                      value={prodForm.category}
                      onChange={(e) => {
                        const val = e.target.value;
                        const isNonApparel = val === 'organic' || val === 'beauty';
                        setHasColorVariants(!isNonApparel);
                        setProdForm((prev) => ({
                          ...prev,
                          category: val,
                          sizes: isNonApparel ? [] : prev.sizes,
                          colors: isNonApparel ? [] : prev.colors
                        }));
                      }}
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.icon} {c.nameEn} ({c.nameTa})
                        </option>
                      ))}
                    </select>
                  </div>

                  {prodForm.category === 'dresses' && (
                    <div>
                      <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">Subcategory *</label>
                      <select
                        id="form_prod_subcategory"
                        className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none"
                        value={prodForm.subcategory || ''}
                        onChange={(e) => setProdForm({ ...prodForm, subcategory: e.target.value as any || undefined })}
                      >
                        <option value="">-- Choose Subcategory --</option>
                        <option value="male">{t.subcategories.male}</option>
                        <option value="female">{t.subcategories.female}</option>
                        <option value="baby">{t.subcategories.baby}</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">Room *</label>
                    <input
                      id="form_prod_room"
                      type="text"
                      placeholder="e.g. Living, Bedroom"
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none"
                      value={prodForm.room}
                      onChange={(e) => setProdForm({ ...prodForm, room: e.target.value })}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id="form_prod_combo_compatible"
                      type="checkbox"
                      className="w-4 h-4 rounded border-slate-200"
                      checked={prodForm.comboCompatible}
                      onChange={(e) => setProdForm({ ...prodForm, comboCompatible: e.target.checked })}
                    />
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-600">3D Combo Box Compatible</label>
                  </div>
                </div>
                                   {/* Product Variant Type Toggle */}
                <div className="bg-slate-50 border border-slate-250 rounded-2xl p-4 space-y-3">
                  <span className="text-[10px] uppercase font-bold font-mono text-slate-400 block tracking-wider">Product Variant Mode</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      id="opt_no_variant"
                      type="button"
                      onClick={() => setHasColorVariants(false)}
                      className={`p-4 rounded-2xl border text-left transition-all duration-300 ${
                        !hasColorVariants
                          ? 'border-red-500 bg-red-50/40 shadow-sm ring-1 ring-red-500/20'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <p className="font-sans font-bold text-xs text-slate-850">No Variants (Standard Simple)</p>
                      <p className="text-[10px] text-slate-500 mt-1 lines-clamp-2">Recommended for Organic Foods, Beauty Care, and generic accessories.</p>
                    </button>
                    <button
                      id="opt_with_variant"
                      type="button"
                      onClick={() => setHasColorVariants(true)}
                      className={`p-4 rounded-2xl border text-left transition-all duration-300 ${
                        hasColorVariants
                          ? 'border-red-500 bg-red-50/40 shadow-sm ring-1 ring-red-500/20'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <p className="font-sans font-bold text-xs text-slate-850">With Color Variants</p>
                      <p className="text-[10px] text-slate-500 mt-1 lines-clamp-2">Recommended for Sarees, Apparel, and dresses with specific color variants.</p>
                    </button>
                  </div>
                </div>

                {!hasColorVariants ? (
                  /* Standard Simple Multi-image Upload Panel */
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-6 space-y-4">
                    <h5 className="font-sans font-bold text-xs text-slate-850 uppercase tracking-widest block border-b border-slate-200 pb-2">
                      Standard Product Images (No Variants)
                    </h5>
                    <div className="bg-white p-4 border border-slate-100 rounded-xl space-y-4">
                      <div>
                        <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-2">
                          Select Product Images (Recommended for Organic Foods & Beauty Care)
                        </label>
                        <div className="flex items-center gap-3">
                          <input
                            id="standard_image_uploader"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleStandardImageUpload}
                            className="text-xs file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-[11px] file:font-bold file:bg-slate-900 file:text-white hover:file:bg-slate-800 cursor-pointer"
                          />
                        </div>
                        <p className="text-[9px] text-slate-400 mt-1.5 leading-normal">
                          Max size: 1.5MB per image file. You can select and upload multiple shots. Drag and drop is supported.
                        </p>
                      </div>

                      {/* Display uploaded standard images */}
                      {(() => {
                        const standardList = prodForm.images['No Variant'];
                        const imageList: string[] = Array.isArray(standardList)
                          ? standardList
                          : (standardList && typeof standardList === 'string' ? [standardList] : []);

                        if (imageList.length > 0) {
                          return (
                            <div className="space-y-3 pt-3 border-t border-slate-100">
                              <span className="text-[9px] uppercase font-mono text-slate-500 font-bold block">Uploaded Shots ({imageList.length})</span>
                              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-3">
                                {imageList.map((imgBase64, imgIdx) => (
                                  <div key={imgIdx} className="relative aspect-square border border-slate-200 rounded-xl overflow-hidden group">
                                    <img src={imgBase64} className="w-full h-full object-cover" alt="" />
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveStandardImage(imgIdx)}
                                      className="absolute inset-0 bg-red-650/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                      title="Remove this Image"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <div className="py-6 border-2 border-dashed border-slate-200 rounded-2xl text-center text-[11px] text-slate-400 font-sans">
                              No images uploaded. Add at least one image representing this organic/beauty item.
                            </div>
                          );
                        }
                      })()}
                    </div>
                  </div>
                ) : (
                  /* 4. EXPLICIT SPEC: Upload spec images for EACH color variant of product */
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 md:p-6 space-y-4">
                    <h5 className="font-sans font-bold text-xs text-slate-850 uppercase tracking-widest block border-b border-slate-200 pb-2">
                      {t.colorVariants}
                    </h5>

                    {/* Add variant line */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-white p-4 border border-slate-100 rounded-xl items-end">
                      <div>
                        <label className="text-[9px] uppercase font-bold font-mono text-slate-400 block mb-1">{t.colorNameEn}</label>
                        <input
                          id="variant_name_en"
                          type="text"
                          className="w-full px-3 py-2 text-[11px] border border-slate-250 rounded-lg focus:outline-none"
                          value={newColorLine.name}
                          onChange={(e) => setNewColorLine({ ...newColorLine, name: e.target.value })}
                          placeholder="e.g. Royal Pink"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] uppercase font-bold font-mono text-slate-400 block mb-1">{t.colorNameTa}</label>
                        <input
                          id="variant_name_ta"
                          type="text"
                          className="w-full px-3 py-2 text-[11px] border border-slate-250 rounded-lg focus:outline-none"
                          value={newColorLine.nameTa}
                          onChange={(e) => setNewColorLine({ ...newColorLine, nameTa: e.target.value })}
                          placeholder="எ.கா: இளஞ்சிவப்பு"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] uppercase font-bold font-mono text-slate-400 block mb-1">{t.colorHex}</label>
                        <input
                          id="variant_color_hex"
                          type="color"
                          className="w-full h-8 px-1 py-0.5 border border-slate-250 rounded-lg bg-white"
                          value={newColorLine.colorHex}
                          onChange={(e) => setNewColorLine({ ...newColorLine, colorHex: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="text-[9px] uppercase font-bold font-mono text-slate-400 block mb-1">{t.uploadImage}</label>
                        <input
                          id="variant_image_blob"
                          type="file"
                          accept="image/*"
                          className="w-full text-[10px]"
                          onChange={handleColorLineImageBlob}
                        />
                      </div>

                      <button
                        id="add_new_color_line_btn"
                        type="button"
                        onClick={handleAddColorLine}
                        className="col-span-1 sm:col-span-2 md:col-span-4 w-full py-2 bg-slate-900 text-white rounded-lg text-xs font-bold font-mono hover:bg-slate-800 transition-colors"
                      >
                        + ADD COLOR VARIANT SPECIFICATION
                      </button>
                    </div>

                    {/* Configured Variants Map Table */}
                    {prodForm.colors && prodForm.colors.length > 0 && (
                      <div className="space-y-4 mt-4">
                        <span className="text-[10px] uppercase font-bold font-mono text-slate-400 block">Active Color Matrices</span>
                        <div className="grid grid-cols-1 gap-4">
                          {prodForm.colors.map((clr, index) => {
                            const imgVal = prodForm.images[clr.name];
                            const imageList: string[] = Array.isArray(imgVal)
                              ? imgVal
                              : (imgVal && typeof imgVal === 'string' ? [imgVal] : []);

                            return (
                              <div key={index} className="bg-white p-4 border border-slate-200 rounded-2xl flex flex-col gap-3">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                  <div className="flex items-center gap-2">
                                    <span className="w-5 h-5 rounded-full border border-slate-300" style={{ backgroundColor: clr.colorHex }} />
                                    <div>
                                      <p className="font-bold text-[12px] text-slate-850">{clr.name} / {clr.nameTa}</p>
                                      <span className="text-[9px] font-mono text-slate-400 block mt-0.5">{clr.colorHex}</span>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveColorLine(index, clr.name)}
                                    className="p-1.5 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                    title="Remove Color Variant"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>

                                <div className="space-y-3">
                                  <div className="flex flex-wrap gap-2 items-center">
                                    <span className="text-[10px] uppercase font-mono text-slate-500">Images ({imageList.length})</span>
                                    <label className="cursor-pointer">
                                      <input
                                        type="file"
                                        accept="image/*"
                                        multiple
                                        className="hidden"
                                        onChange={(e) => handleColorImageUpload(e, clr.name)}
                                      />
                                      <span className="text-[9px] bg-slate-900 text-white hover:bg-slate-800 px-2.5 py-1.5 rounded-lg font-mono font-bold uppercase tracking-wider">
                                        + UPLOAD IMAGE(S)
                                      </span>
                                    </label>
                                  </div>

                                  {imageList.length > 0 ? (
                                    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                                      {imageList.map((imgBase64, imgIdx) => (
                                        <div key={imgIdx} className="relative aspect-square border border-slate-200 rounded-lg overflow-hidden group">
                                          <img src={imgBase64} className="w-full h-full object-cover" alt="" />
                                          <button
                                            type="button"
                                            onClick={() => handleRemoveColorImage(clr.name, imgIdx)}
                                            className="absolute inset-0 bg-red-650/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                            title="Remove this Image"
                                          >
                                            <Trash2 className="w-4.5 h-4.5" />
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <div className="py-4 border-2 border-dashed border-slate-200 rounded-xl text-center text-[11px] text-slate-400 font-sans">
                                      No images uploaded for this color variant yet.
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex gap-3 pt-4 border-t border-slate-100 shrink-0">
                  <button
                    id="save_product_form_btn"
                    type="submit"
                    className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl text-xs font-bold uppercase transition-shadow"
                  >
                    {t.saveProduct}
                  </button>
                  <button
                    id="cancel_product_form_btn"
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="flex-1 py-4 border-2 border-slate-250 text-slate-800 rounded-2xl text-xs font-bold uppercase hover:bg-slate-50"
                  >
                    {language === 'ta' ? 'ரத்துசெய் (Cancel)' : 'Cancel'}
                  </button>
                </div>

              </form>
            </div>
          )}

          {/* Products Table Portfolio */}
          <div className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-sans">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-mono font-bold tracking-widest text-[10px]">
                    <th className="py-4 px-3">Product Name</th>
                    <th className="py-4 px-3">Category</th>
                    <th className="py-4 px-3">Price</th>
                    <th className="py-4 px-3">Color Variants Map</th>
                    <th className="py-4 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-3">
                        <span className="font-extrabold text-slate-900 block text-[13px]">{p.name}</span>
                        <span className="text-slate-500 text-xs block mt-0.5">{p.nameTa}</span>
                      </td>
                      <td className="py-4 px-3">
                        <span className="bg-slate-100 text-slate-700 font-mono text-[9px] uppercase px-2.5 py-1 rounded-full">{p.category}</span>
                      </td>
                      <td className="py-4 px-3 font-mono font-bold text-slate-850">
                        {t.currency} {p.price.toLocaleString()}
                      </td>
                      <td className="py-4 px-3">
                        <div className="flex flex-wrap gap-1">
                          {p.colors?.map((c) => (
                            <span 
                              key={c.name} 
                              className="w-4 h-4 rounded-full border border-black/10 inline-block" 
                              style={{ backgroundColor: c.colorHex }}
                              title={`${c.name} / ${c.nameTa}`}
                            />
                          )) || 'No variants'}
                        </div>
                      </td>
                      <td className="py-4 px-3 text-right shrink-0 space-x-1.5 whitespace-nowrap">
                        <button
                          id={`admin-edit-prod-btn-${p.id}`}
                          onClick={() => handleOpenEditProduct(p)}
                          className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-205 text-slate-800 font-bold rounded-lg transition-colors text-[10px]"
                        >
                          EDIT
                        </button>
                        {deletingProductId === p.id ? (
                          <div className="inline-flex gap-1">
                            <button
                              id={`admin-confirm-delete-prod-btn-${p.id}`}
                              onClick={() => {
                                console.log("Delete product triggered:", p.id);
                                onDeleteProduct(p.id)
                                  .then(() => {
                                    console.log("Product deleted successfully");
                                    setDeletingProductId(null);
                                  })
                                  .catch(err => {
                                    console.error("Error deleting product:", err);
                                    setDeletingProductId(null);
                                  });
                              }}
                              className="px-2 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors text-[10px]"
                            >
                              CONFIRM
                            </button>
                            <button
                              id={`admin-cancel-delete-prod-btn-${p.id}`}
                              onClick={() => setDeletingProductId(null)}
                              className="px-2 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-lg transition-colors text-[10px]"
                            >
                              CANCEL
                            </button>
                          </div>
                        ) : (
                          <button
                            id={`admin-delete-prod-btn-${p.id}`}
                            onClick={() => {
                              setDeletingProductId(p.id);
                            }}
                            className="px-3.5 py-1.5 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-lg transition-colors text-[10px]"
                          >
                            DELETE
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}


      {/* ======================= TAB: CATEGORY MANAGER ======================= */}
      {activeSubTab === 'categories' && (
        <div id="admin_categories_subpanel" className="space-y-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Left Column: List Existing Categories with stats */}
            <div className="lg:col-span-2 bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6">
              <div className="space-y-1">
                <h3 className="font-sans font-black text-slate-900 text-lg">பொருள் வகை அறை / Item Category Room</h3>
                <p className="text-xs text-slate-400">Total active shopping categories where products are segmented dynamically.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {categories.map((c) => {
                  const associatedCount = products.filter(p => p.category === c.id).length;
                  return (
                    <div 
                      key={c.id} 
                      className="border border-slate-100 hover:border-slate-300 bg-slate-50/50 p-5 rounded-2xl flex flex-col justify-between gap-4 transition-all"
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-4xl p-2.5 bg-white border border-slate-100 rounded-xl shadow-sm leading-none shrink-0">
                          {c.icon}
                        </span>
                        <div className="overflow-hidden font-sans">
                          <h4 className="font-extrabold text-slate-900 text-sm">{c.nameEn}</h4>
                          <h5 className="font-medium text-slate-500 text-xs">{c.nameTa}</h5>
                          <span className="inline-block mt-2 font-mono text-[10px] text-slate-400 bg-slate-100 font-bold px-2 py-0.5 rounded-md tracking-wider">
                            ID: {c.id}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-100/70">
                        <span className="text-xs font-mono font-bold text-slate-500 uppercase">
                          📦 {associatedCount} Items
                        </span>
                        
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setCatId(c.id);
                              setCatNameEn(c.nameEn);
                              setCatNameTa(c.nameTa);
                              setCatIcon(c.icon);
                            }}
                            className="px-3 py-1 bg-white border border-slate-200 hover:border-slate-400 text-slate-700 text-[11px] font-bold rounded-lg transition-colors"
                          >
                            Edit
                          </button>
                          
                          {deletingCategoryId === c.id ? (
                            <div className="flex gap-1 animate-fadeIn">
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteCategory(c.id);
                                  setDeletingCategoryId(null);
                                }}
                                className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold rounded-lg transition-colors"
                              >
                                CONFIRM
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingCategoryId(null)}
                                className="px-2 py-1 bg-slate-200 hover:bg-slate-300 text-slate-800 text-[10px] font-bold rounded-lg transition-colors"
                              >
                                CANCEL
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setDeletingCategoryId(c.id);
                              }}
                              className="px-3 py-1 bg-red-50 hover:bg-red-100 text-red-650 hover:text-red-750 text-[11px] font-bold rounded-lg transition-colors"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Add / Update Category Form */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 space-y-6 self-start">
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 block pb-1 border-b border-slate-100 pb-1">
                  🔧 CAT CONFIG PANEL
                </span>
                <h3 className="font-sans font-black text-slate-900 text-md pt-2">Add or Update Category</h3>
              </div>

              <div className="space-y-4">
                
                {/* ID */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1">
                    Unique Category ID key *
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. jaggery, toys, bags"
                    value={catId}
                    onChange={(e) => setCatId(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                    disabled={categories.some(c => c.id === catId)}
                    className="w-full px-4 py-3 text-xs border border-slate-200 bg-white rounded-xl focus:border-red-400 focus:outline-none font-mono disabled:opacity-50"
                  />
                  {categories.some(c => c.id === catId) && (
                    <span className="text-[10px] font-mono text-amber-500 mt-1 block">
                      ⚠️ Existing Category (editing in progress)
                    </span>
                  )}
                </div>

                {/* English Name */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1">
                    Name in English
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Handmade Crafts"
                    value={catNameEn}
                    onChange={(e) => setCatNameEn(e.target.value)}
                    className="w-full px-4 py-3 text-xs border border-slate-200 bg-white rounded-xl focus:border-red-400 focus:outline-none font-sans"
                  />
                </div>

                {/* Tamil Name */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1">
                    Name in Tamil (தமிழ் பெயர்)
                  </label>
                  <input
                    type="text"
                    placeholder="எ.கா. கைவினைப் பொருட்கள்"
                    value={catNameTa}
                    onChange={(e) => setCatNameTa(e.target.value)}
                    className="w-full px-4 py-3 text-xs border border-slate-200 bg-white rounded-xl focus:border-red-400 focus:outline-none font-sans"
                  />
                </div>

                {/* Icon string */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1">
                    Category Icon (Emoji)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={4}
                      value={catIcon}
                      onChange={(e) => setCatIcon(e.target.value)}
                      className="w-16 px-3 py-3 text-center text-lg border border-slate-200 bg-white rounded-xl focus:border-red-400 focus:outline-none"
                    />
                    <div className="flex-1 flex flex-wrap gap-1.5 p-2 bg-slate-50 border border-slate-200 rounded-xl overflow-y-auto max-h-24">
                      {['👗', '🧴', '🍯', '🎁', '👜', '👠', '💍', '🎀', '🧸', '🕶️', '📦', '🛍️', '🪴', '🍎', '🍵', '🕯️', '🧼'].map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setCatIcon(emoji)}
                          className={`w-7 h-7 rounded-md bg-white border text-center transition-all flex items-center justify-center text-sm ${
                            catIcon === emoji ? 'border-red-500 shadow-sm scale-110' : 'border-slate-100 hover:border-slate-200'
                          }`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Submit button */}
                <button
                  type="button"
                  disabled={!catId || !catNameEn || !catNameTa || !catIcon}
                  onClick={async () => {
                    await saveCategory({ id: catId, nameEn: catNameEn, nameTa: catNameTa, icon: catIcon });
                    setCatId('');
                    setCatNameEn('');
                    setCatNameTa('');
                    setCatIcon('🎁');
                  }}
                  className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold uppercase transition-all shadow-sm shadow-red-500/10 disabled:opacity-50"
                >
                  Save Category / வகை சேமிக்கவும்
                </button>

                {catId && (
                  <button
                    type="button"
                    onClick={() => {
                      setCatId('');
                      setCatNameEn('');
                      setCatNameTa('');
                      setCatIcon('🎁');
                    }}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-xl text-xs font-bold transition-all text-center"
                  >
                    Clear Form / படிவத்தை அழிக்குக
                  </button>
                )}

              </div>
            </div>

          </div>

        </div>
      )}


      {/* ======================= TAB: REVIEWS MANAGEMENT ======================= */}
      {activeSubTab === 'reviews' && (
        <div id="admin_reviews_subpanel" className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-sm overflow-hidden">
          <h3 className="font-sans font-black text-slate-900 text-lg mb-6">Verified Customer Reviews Feed</h3>
          
          {reviews.length === 0 ? (
            <div className="text-center py-16 text-slate-400 font-sans">
              <span className="text-4xl block mb-2">⭐</span>
              {language === 'ta' ? 'மதிப்புரைகள் எதுவும் இன்னும் இல்லை!' : 'No customer reviews published yet! All is completely clear.'}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-400">Total published reviews: {reviews.length}. You can delete review messages from here to keep the feed perfectly clear.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="border-2 border-slate-50 hover:border-slate-100 rounded-2xl p-4 flex flex-col justify-between bg-slate-50/20 shadow-sm transition-all">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h4 className="font-sans font-bold text-slate-805 text-sm">{rev.customerName}</h4>
                          <span className="text-[9px] font-mono text-slate-400 block">{new Date(rev.createdAt).toLocaleString()}</span>
                        </div>
                        <span className="text-[8px] bg-green-50 border border-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-mono font-bold shrink-0">VERIFIED</span>
                      </div>

                      {/* Stars */}
                      <div className="flex text-amber-400 text-[10px]">
                        {[...Array(5)].map((_, idx) => (
                          <span key={idx} className={idx < rev.rating ? "text-amber-400" : "text-slate-200"}>★</span>
                        ))}
                      </div>

                      {rev.productName && (
                        <p className="text-[9px] font-mono text-pink-650 truncate bg-pink-50/40 border border-pink-100/50 px-1.5 py-0.5 rounded-md w-fit">
                          Item: {language === 'ta' && rev.productNameTa ? rev.productNameTa : rev.productName}
                        </p>
                      )}

                      <p className="text-xs text-slate-650 italic leading-relaxed font-sans">{rev.comment}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                      {deletingReviewId === rev.id ? (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-red-650 font-bold">Confirm delete?</span>
                          <button
                            id={`admin-confirm-delete-rev-${rev.id}`}
                            onClick={async () => {
                              try {
                                await deleteReview(rev.id);
                                setDeletingReviewId(null);
                              } catch (err) {
                                console.error("Review delete error", err);
                              }
                            }}
                            className="bg-red-600 text-white font-bold text-[9px] px-2 py-1 rounded"
                          >
                            {language === 'ta' ? 'ஆம்' : 'Yes'}
                          </button>
                          <button
                            id={`admin-cancel-delete-rev-${rev.id}`}
                            onClick={() => setDeletingReviewId(null)}
                            className="bg-slate-200 text-slate-700 font-bold text-[9px] px-2 py-1 rounded"
                          >
                            {language === 'ta' ? 'இல்லை' : 'No'}
                          </button>
                        </div>
                      ) : (
                        <button
                          id={`admin-delete-rev-${rev.id}`}
                          onClick={() => setDeletingReviewId(rev.id)}
                          className="text-xs text-red-500 hover:text-red-700 font-bold flex items-center gap-1 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {language === 'ta' ? 'நீக்குக' : 'Delete'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}


      {/* ======================= TAB 3: SETTINGS ======================= */}
      {activeSubTab === 'settings' && (
        <div id="admin_settings_subpanel" className="bg-white border-2 border-slate-100 rounded-3xl p-6 shadow-sm overflow-hidden max-w-2xl">
          <h3 className="font-sans font-black text-slate-900 text-lg mb-6">{t.editSiteDetails}</h3>
          
          <form onSubmit={handleSaveSettingsForm} className="space-y-6">
            
            {/* About Narrative */}
            <div>
              <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.aboutUsTextEn}</label>
              <textarea
                id="settings_about_en"
                rows={4}
                className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none resize-none font-sans"
                value={webForm.aboutUs}
                onChange={(e) => setWebForm({ ...webForm, aboutUs: e.target.value })}
              />
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.aboutUsTextTa}</label>
              <textarea
                id="settings_about_ta"
                rows={4}
                className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none resize-none font-sans"
                value={webForm.aboutUsTa}
                onChange={(e) => setWebForm({ ...webForm, aboutUsTa: e.target.value })}
              />
            </div>

            {/* Contacts & Delivery */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.whatsappNumber}</label>
                <input
                  id="settings_whatsapp"
                  type="text"
                  className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none font-mono"
                  value={webForm.contactWhatsApp}
                  onChange={(e) => setWebForm({ ...webForm, contactWhatsApp: e.target.value })}
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.deliveryCharges} ({t.currency})</label>
                <input
                  id="settings_delivery_charge"
                  type="number"
                  className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none font-mono"
                  value={webForm.baseDeliveryCharge || ''}
                  onChange={(e) => setWebForm({ ...webForm, baseDeliveryCharge: Number(e.target.value) })}
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">Business / Shop Address</label>
              <textarea
                id="settings_address"
                rows={2}
                className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none resize-none font-sans"
                value={webForm.address}
                onChange={(e) => setWebForm({ ...webForm, address: e.target.value })}
              />
            </div>

            {/* Custom delivery charges section for districts */}
            <div>
              <label className="text-[12px] font-bold font-sans text-slate-800 block mb-3 border-b border-slate-100 pb-2">Custom District Delivery Charges ({t.currency})</label>
              <div className="grid grid-cols-2 md:grid-cols-3 max-h-[300px] overflow-y-auto gap-4 pr-3 custom-scrollbar">
                {SRI_LANKA_DISTRICTS.map(dist => (
                  <div key={dist.id} className="flex flex-col gap-1">
                    <label className="text-[9px] uppercase font-bold font-mono text-slate-500 whitespace-nowrap overflow-hidden text-ellipsis" title={dist.nameEn}>
                      {dist.nameEn} ({dist.nameTa})
                    </label>
                    <input
                      type="number"
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:border-red-400 focus:outline-none font-mono"
                      value={webForm.districtDeliveryCharges?.[dist.id] !== undefined ? webForm.districtDeliveryCharges[dist.id] : dist.deliveryCharge}
                      onChange={(e) => {
                        const newCharges = { ...(webForm.districtDeliveryCharges || {}) };
                        if (e.target.value === '') {
                          delete newCharges[dist.id];
                        } else {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val)) {
                            newCharges[dist.id] = val;
                          }
                        }
                        setWebForm({ ...webForm, districtDeliveryCharges: newCharges });
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <button
              id="save_settings_btn"
              type="submit"
              className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-xs"
            >
              {t.saveSettings}
            </button>

          </form>
        </div>
      )}

    </div>
  );
};
