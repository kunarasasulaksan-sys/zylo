/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { StateProvider, useStateContext } from './store/StateContext';
import { Header } from './components/Header';
import { ThreeComboBox } from './components/ThreeComboBox';
import { ProductCard } from './components/ProductCard';
import { CheckoutModal } from './components/CheckoutModal';
import { AdminPanel } from './components/AdminPanel';
import { AdminLoginModal } from './components/AdminLoginModal';
import { CustomerChatWidget } from './components/CustomerChatWidget';
import { OrderTracking } from './components/OrderTracking';
import { TrackOrderById } from './components/TrackOrderById';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartItem, Product, Review, TRANSLATIONS, Order, formatWhatsAppPhone } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Star, Info, Eye, LogOut, Check, ShoppingCart, HelpCircle, X, ClipboardList, Phone, Printer, Send } from 'lucide-react';

const cleanPhoneForCompare = (phone: string) => {
  if (!phone) return '';
  let cleaned = phone.replace(/[\s+()-]/g, '');
  if (cleaned.startsWith('94')) {
    cleaned = cleaned.substring(2);
  }
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }
  return cleaned;
};

function ZYLOAppContent() {
  const {
    language,
    setLanguage,
    products,
    orders,
    reviews,
    settings,
    cart,
    comboGiftBox,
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
    updateOrderDeliveryStatus,
    saveSiteSettings,
    placeNewOrder,
    submitCustomerReview,
    isFirebaseActive,
    isAdminLoggedIn,
    setIsAdminLoggedIn,
    categories
  } = useStateContext();

  const tGlobal = TRANSLATIONS[language];
  const t = {
    ...tGlobal,
    heroTitle: language === 'en' 
      ? "Bespoke Traditional Luxury & Pristine Organic Healing" 
      : "பாரம்பரிய ஆடைகள் மற்றும் இயற்கை போசாக்குணவுகளின் அதிநவீன தளம்",
    heroDesc: language === 'en' 
      ? "Select and preview magnificent handloom bridal wear, wild-forest medicines, and pure jaggery crops. Curate custom 3D Combo Gift boxes for birthdays and weddings engraved with your custom names in real-time." 
      : "தூய கைத்தறி பட்டுப் புடவைகள், அசல் காட்டுத்தேன் மற்றும் இரசாயனமற்ற இயற்கை மூலிகை அழகு சாதனங்கள். உங்களின் சொந்த பரிசு பெட்டிகளை 3D முறையில் வடிவமைத்து, உங்களின் பெயரை அதன் மீது பொறித்து பெற்றுக்கொள்ளுங்கள்.",
    exploreShop: language === 'en' ? "Explore Collection" : "தயாரிப்புகளைக் காண்க",
    buildCrate: language === 'en' ? "Build 3D Gift Box" : "3D பரிசுப் பெட்டி வடிவமைப்பு",
    cartTitle: language === 'en' ? "Your Shopping Bag" : "உங்களது ஷாப்பிங் கூடைக் கணக்கு",
    checkout: language === 'en' ? "PROCEED TO SECURE CHECKOUT" : "பாதுகாப்பான செக்அவுட்டிற்குச் செல்லவும்",
    reviewsTitle: language === 'en' ? "Our Verified Reviews" : "வாடிக்கையாளர் உண்மை மதிப்புரைகள்",
    writeReviewTitle: language === 'en' ? "Submit Your Store Experience" : "மதிப்புரையை சமர்ப்பிக்கவும்",
    writeReviewPrompt: language === 'en' ? "Write an authentic customer response to improve our quality of service:" : "எங்களது தயாரிப்புகள் பற்றிய உங்களது திருப்திகரமான கருத்துக்களைப் பதிவிடவும்:",
    customerName: language === 'en' ? "Your Full Name *" : "உங்கள் முழுப் பெயர் *",
    rating: language === 'en' ? "Rating (Stars) *" : "மதிப்பீடு (நட்சத்திரங்கள்) *",
    aboutUsTitle: language === 'en' ? "Our Deep Heritage" : "எங்களது ஆழமான பாரம்பரியம்",
    noReviews: language === 'en' ? "No verified reviews listed. Write the first review!" : "மதிப்புரைகள் எதுவும் இல்லை. முதல் மதிப்பீட்டை எழுதவும்!",
    logout: language === 'en' ? "Logout Admin" : "நிர்வாகியிலிருந்து வெளியேறு",
    promoAlert: language === 'en' ? "💖 PROMO: Cash on Delivery fully active across Tamil Nadu! Pure ingredients guaranteed." : "💖 முக்கிய செய்தி: தமிழ்நாடு முழுவதும் COD (கேஷ் ஆன் டெড়িয়েரி) மூலம் விரைவான விநியோகம் செய்யப்படுகிறது!",
    subtotal: language === 'en' ? "Gross Subtotal" : "பொருட்களின் மொத்த தொகை",
    taxText: language === 'en' ? "No added taxes (GST included)" : "கூடுதல் வரிகள் இல்லை (ஜிஎஸ்டி உட்பட்டது)",
    shippingFee: language === 'en' ? "Base shipping delivery fee added at billing" : "அடிப்படை விநியோகக் கட்டணம் பில்லிங்கில் சேர்க்கப்படும்",
    cartEmpty: language === 'en' ? "Your shopping bag is completely empty." : "உங்களது ஷாப்பிங் கூடை காலியாக உள்ளது."
  };

  // View States
  const [activeTab, setActiveTab] = useState<'shop' | 'combo' | 'history' | 'admin'>('shop');
  const [cartOpen, setCartOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  
  // Instant checkout holds a temporary single item bypass if clicking "Buy Now"
  const [instantCheckoutItem, setInstantCheckoutItem] = useState<CartItem | null>(null);

  // Shop filters Sifting
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<'all' | 'male' | 'female' | 'baby'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // New review form values
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewProdId, setNewReviewProdId] = useState('');

  // Order history state variables
  const [historySearchPhone, setHistorySearchPhone] = useState('');
  const [hasSearchedHistory, setHasSearchedHistory] = useState(false);
  const [printingOrder, setPrintingOrder] = useState<Order | null>(null);
  
  // Detail Modal
  const [selectedProductForDetails, setSelectedProductForDetails] = useState<Product | null>(null);

  // Easter egg 5-click tracking
  const [clickCount, setClickCount] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [toastTimeout, setToastTimeout] = useState<any>(null);

  const showToast = (msg: string) => {
    if (toastTimeout) clearTimeout(toastTimeout);
    setToast(msg);
    const timeout = setTimeout(() => {
      setToast(null);
    }, 1500);
    setToastTimeout(timeout);
  };

  const handleFooterLogoClick = () => {
    const now = Date.now();
    let currentCount = 1;
    if (now - lastClickTime < 2500) {
      currentCount = clickCount + 1;
    }
    setClickCount(currentCount);
    setLastClickTime(now);

    if (currentCount > 0 && currentCount < 5) {
      showToast(`${5 - currentCount} more clicks to toggle Admin Panel`);
    }

    if (currentCount >= 5) {
      setClickCount(0);
      if (isAdminLoggedIn) {
        setIsAdminLoggedIn(false);
        setActiveTab('shop');
        showToast('Admin Panel Hidden (Logged Out)');
      } else {
        showToast('Opening Admin Access Gateway...');
        setAdminLoginOpen(true);
      }
    }
  };

  // Handle direct Buy Now logic (triggers instant checkout bypass)
  const handleInstantBuyNow = (item: CartItem) => {
    setInstantCheckoutItem(item);
    setCheckoutOpen(true);
  };

  // Handle admin bypass/trigger URL parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const adminParam = params.get('admin') || params.get('manage');
    if (adminParam === 'true') {
      setAdminLoginOpen(true);
      showToast('Opening Admin Access Gateway...');
      
      // Clean query string
      const nextURL = window.location.pathname;
      window.history.replaceState({}, '', nextURL);
    }
  }, []);

  // Handle shared product_id
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const productId = params.get('product_id');
    if (productId && activeTab === 'shop' && products.length > 0) {
      setTimeout(() => {
        const el = document.getElementById(`product-card-${productId}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.classList.add('ring-4', 'ring-red-500', 'ring-offset-4', 'transition-all', 'duration-500');
          setTimeout(() => el.classList.remove('ring-4', 'ring-red-500', 'ring-offset-4'), 2500);
          
          const foundProduct = products.find(p => p.id === productId);
          if (foundProduct) {
             setSelectedProductForDetails(foundProduct);
          }

          // Optionally clear the query string without reloading
          window.history.replaceState({}, '', window.location.pathname);
        }
      }, 500); // Wait for rendering
    }
  }, [products, activeTab]);

  // Process order save with State callbacks
  const handleCheckoutSubmitOrder = async (customerDetails: any, overrideDeliveryCharge?: number) => {
    // If instant item checkout exists, we replace standard cart with this temporary item
    const originalCart = [...cart];
    let cartToOrder = cart;
    if (instantCheckoutItem) {
      cartToOrder = [instantCheckoutItem];
    }

    try {
      // Custom inject items list before placing
      const placed = await placeNewOrder(customerDetails, overrideDeliveryCharge, cartToOrder);
      // Clean up temp
      setInstantCheckoutItem(null);
      return placed;
    } catch (err) {
      throw err;
    }
  };

  const handleReviewFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) {
      alert(language === 'ta' ? 'அனைத்து தரவுகளையும் நிரப்பவும்!' : 'Please enter all details for review!');
      return;
    }

    const linkedProduct = products.find(p => p.id === newReviewProdId);

    try {
      await submitCustomerReview({
        customerName: newReviewName,
        rating: newReviewRating,
        comment: newReviewComment,
        productId: newReviewProdId || undefined,
        productName: linkedProduct?.name || undefined,
        productNameTa: linkedProduct?.nameTa || undefined
      });
      alert(language === 'ta' ? 'மதிப்புரை சமர்ப்பிக்கப்பட்டது!' : 'Combined customer review saved!');
      setNewReviewName('');
      setNewReviewComment('');
      setNewReviewRating(5);
      setNewReviewProdId('');
    } catch (err) {
      alert('Failed saving review');
    }
  };

  // Filtered lists sifting
  const filteredProducts = products.filter((p) => {
    const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchSubcategory = selectedSubcategory === 'all' || p.subcategory === selectedSubcategory;
    
    const query = searchQuery.toLowerCase().trim();
    const matchSearch = query === '' || 
      p.name.toLowerCase().includes(query) || 
      p.nameTa.toLowerCase().includes(query) || 
      (p.description && p.description.toLowerCase().includes(query)) || 
      (p.descriptionTa && p.descriptionTa.toLowerCase().includes(query));

    return matchCategory && matchSubcategory && matchSearch;
  });

  return (
    <div id="zylo_master_layout" className="min-h-screen bg-white text-slate-800 font-sans antialiased text-sm">
      
      {/* Promo banner ticker */}
      <div className="bg-red-650 text-white font-sans text-center py-2.5 px-4 text-xs font-bold tracking-wide flex items-center justify-center gap-2">
        <span>{t.promoAlert}</span>
        {isFirebaseActive && (
          <span className="bg-green-500 font-mono text-[9px] uppercase px-2 py-0.5 rounded-full border border-green-400">
            CLOUDS CONNECTED
          </span>
        )}
      </div>

      {/* Main Header navigation */}
      <Header
        language={language}
        setLanguage={setLanguage}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        cart={cart}
        onOpenCart={() => setCartOpen(true)}
        onOpenAdminLogin={() => setAdminLoginOpen(true)}
        isAdminLoggedIn={isAdminLoggedIn}
      />

      {/* RENDER MASTER TABS */}
      
      {/* 1. SHOP FRONT VIEW */}
      {activeTab === 'shop' && (
        <main className="space-y-12 pb-24">
          
          {/* Hero Section */}
          <section className="relative overflow-hidden bg-gradient-to-b from-red-50/20 via-pink-50/5 to-white py-14 md:py-24 border-b border-slate-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
              
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-1.5 bg-gradient-to-r from-red-50 to-pink-50 text-red-600 px-4 py-1.5 rounded-full font-mono text-[10px] font-extrabold tracking-widest uppercase border border-red-100"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>ZYLO ELITE BOUTIQUE</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.6 }}
                className="font-sans font-black text-4xl sm:text-6xl tracking-tight text-slate-900 leading-none max-w-4xl mx-auto"
              >
                {t.heroTitle}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="text-slate-550 text-base sm:text-lg leading-relaxed max-w-3xl mx-auto font-sans"
              >
                {t.heroDesc}
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.45 }}
                className="flex flex-wrap items-center justify-center gap-3 pt-4"
              >
                <button
                  id="hero_explore_btn"
                  onClick={() => {
                    const el = document.getElementById('product_portfolio_feed');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-8 py-4 bg-red-600 hover:bg-red-700 hover:shadow-lg hover:shadow-red-500/10 text-white rounded-2xl text-xs font-black uppercase transition-all duration-300"
                >
                  {t.exploreShop}
                </button>
                <button
                  id="hero_combo_btn"
                  onClick={() => setActiveTab('combo')}
                  className="px-8 py-4 bg-slate-950 hover:bg-slate-850 text-white rounded-2xl text-xs font-black uppercase transition-all duration-300"
                >
                  {t.buildCrate}
                </button>
              </motion.div>

            </div>

            {/* Ambient vector shapes */}
            <div className="absolute top-[20%] left-[-10%] w-[40%] aspect-square rounded-full bg-red-100/20 blur-[130px]" />
            <div className="absolute bottom-0 right-[-10%] w-[35%] aspect-square rounded-full bg-pink-100/30 blur-[120px]" />
          </section>

          {/* Product Category Filters Section & Subcategories block */}
          <section id="product_portfolio_feed" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            
            {/* Header list catalog and search information */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-100 pb-6">
              <div>
                <h2 className="font-sans font-black text-slate-900 text-2xl tracking-tight">
                  {language === 'ta' ? 'அதிநவீன கடைத் தொகுதி' : 'ZYLO Premium Catalog'}
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-normal">
                  {language === 'ta' ? 'உயர்தர பாரம்பரிய மற்றும் இயற்கை தயாரிப்புகளை உங்களது விருப்ப நிறங்களில் தேர்வு செய்க.' : 'Filter catalog records and navigate through bespoke garments or raw dietary elements.'}
                </p>
              </div>

              {/* Dynamic Live Search Bar */}
              <div className="relative w-full lg:max-w-md">
                <input
                  id="catalog_search_query_input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={language === 'ta' ? 'பெயர், விளக்கம் தேடுக...' : 'Search brand items, honey, silks...'}
                  className="w-full pl-10 pr-16 py-3.5 text-xs bg-slate-50 hover:bg-slate-100/50 focus:bg-white border border-slate-200 focus:border-red-500 focus:outline-none rounded-2xl font-sans transition-all shadow-inner"
                />
                <span className="absolute left-3.5 top-3.5 text-sm select-none">
                  🔍
                </span>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-2.5 px-2 py-1 text-[10px] font-mono font-bold bg-slate-200/80 hover:bg-slate-300 text-slate-600 rounded-lg cursor-pointer transition-all active:scale-95"
                  >
                    CLEAR
                  </button>
                )}
              </div>
            </div>

            {/* Main Categories Pill Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50 p-4 rounded-3xl border border-slate-100/80">
              <span className="text-xs font-bold text-slate-500 font-mono">
                {language === 'ta' ? `காண்பிக்கப்படும் பொருட்கள்: ${filteredProducts.length}` : `SHOWING ITEMS: ${filteredProducts.length}`}
              </span>

              <div className="flex flex-wrap items-center gap-1.5 shrink-0 bg-slate-50 border border-slate-100 rounded-2xl p-1.5">
                <button
                  id="cat-filter-all"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSelectedSubcategory('all');
                  }}
                  className={`px-4.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedCategory === 'all' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-black'
                  }`}
                >
                  {language === 'ta' ? 'அனைத்தும் (All)' : 'All Shop'}
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    id={`cat-filter-${c.id}`}
                    onClick={() => {
                      setSelectedCategory(c.id);
                      setSelectedSubcategory('all');
                    }}
                    className={`px-4.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      selectedCategory === c.id ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-600 hover:text-black'
                    }`}
                  >
                    {c.icon} {language === 'ta' ? c.nameTa : c.nameEn}
                  </button>
                ))}
              </div>
            </div>

            {/* Nested Clothing subcategory selectors */}
            {selectedCategory === 'dresses' && (
              <div className="flex flex-wrap items-center gap-2 bg-red-50/40 p-3 rounded-2xl border border-red-100/50 w-fit">
                <span className="text-[10px] font-mono font-extrabold uppercase text-red-650 tracking-wider px-2 block">{language === 'ta' ? 'ஆடை பிரிவுகள்:' : 'Garments:'}</span>
                <button
                  id="subcat-filter-all"
                  onClick={() => setSelectedSubcategory('all')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors duration-200 ${
                    selectedSubcategory === 'all' ? 'bg-red-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {language === 'ta' ? 'அனைத்து ஆடைகளும்' : 'All Clothing'}
                </button>
                <button
                  id="subcat-filter-male"
                  onClick={() => setSelectedSubcategory('male')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors duration-200 ${
                    selectedSubcategory === 'male' ? 'bg-red-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {language === 'ta' ? 'ஆண்கள்' : 'Men\'s Wear'}
                </button>
                <button
                  id="subcat-filter-female"
                  onClick={() => setSelectedSubcategory('female')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors duration-200 ${
                    selectedSubcategory === 'female' ? 'bg-red-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {language === 'ta' ? 'பெண்கள்' : 'Women\'s Wear'}
                </button>
                <button
                  id="subcat-filter-baby"
                  onClick={() => setSelectedSubcategory('baby')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors duration-200 ${
                    selectedSubcategory === 'baby' ? 'bg-red-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  {language === 'ta' ? 'குழந்தைகள்' : 'Baby wear'}
                </button>
              </div>
            )}

            {/* Products grid portfolio feed */}
            {filteredProducts.length === 0 ? (
              <div className="bg-slate-50 border border-slate-100 rounded-3xl py-16 text-center text-slate-500 font-sans">
                <p className="text-lg">🌾 {language === 'ta' ? 'இந்த பிரிவில் பொருட்கள் இன்னும் சேர்க்கப்படவில்லை!' : 'No listed products in selected filter.'}</p>
                <p className="text-xs text-slate-400 mt-1">{language === 'ta' ? 'வேறு பிரிவை தேர்வு செய்யவும் அல்லது நிர்வாகி மூலம் பதிவேற்றவும்' : 'Try selecting another tab or switch to the Admin section.'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-6 pb-6 pt-2 px-2 sm:px-0">
                {filteredProducts.map((p) => (
                  <div key={p.id}>
                    <ProductCard
                      product={p}
                      language={language}
                      onAddToCart={addToCart}
                      onAddToGiftBox={addItemToBox}
                      onInstantBuy={handleInstantBuyNow}
                      onProductClick={(product) => setSelectedProductForDetails(product)}
                    />
                  </div>
                ))}
              </div>
            )}

          </section>

          {/* Customer Order Tracking (added functionality) */}
          <section className="bg-white py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="text-center">
                 <h3 className="font-sans font-black text-slate-900 text-xl tracking-tight">Track Your Recent Orders</h3>
                 <p className="text-xs text-slate-500 mt-1">Easily check your order status with your phone number.</p>
              </div>
              <OrderTracking orders={orders} language={language} />
            </div>
          </section>

          {/* Customer Reviews listing section */}
          <section className="bg-slate-50 border-y border-slate-100 py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-5 gap-12">
              
              {/* Left col: Write review form */}
              <div className="lg:col-span-2 space-y-6">
                <div>
                  <h3 className="font-sans font-black text-slate-900 text-xl tracking-tight">{t.writeReviewTitle}</h3>
                  <p className="text-xs text-slate-500 mt-1">{t.writeReviewPrompt}</p>
                </div>

                <form onSubmit={handleReviewFormSubmit} className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm/50 space-y-4">
                  
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.customerName}</label>
                    <input
                      id="review_name_input"
                      type="text"
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none"
                      value={newReviewName}
                      onChange={(e) => setNewReviewName(e.target.value)}
                      placeholder="e.g. Ramesh Kumar"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">{t.rating}</label>
                      <select
                        id="review_rating_select"
                        className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none"
                        value={newReviewRating}
                        onChange={(e) => setNewReviewRating(Number(e.target.value))}
                      >
                        <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                        <option value="4">⭐⭐⭐⭐ (4/5)</option>
                        <option value="3">⭐⭐⭐ (3/5)</option>
                        <option value="2">⭐⭐ (2/5)</option>
                        <option value="1">⭐ (1/5)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">Linked Item (Optional)</label>
                      <select
                        id="review_product_select"
                        className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl bg-white focus:outline-none truncate"
                        value={newReviewProdId}
                        onChange={(e) => setNewReviewProdId(e.target.value)}
                      >
                        <option value="">-- General Store Experience --</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id}>{language === 'ta' ? p.nameTa : p.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">Review Comment *</label>
                    <textarea
                      id="review_comment_input"
                      rows={3}
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:border-red-400 focus:outline-none resize-none"
                      placeholder="Share your honest reviews..."
                      value={newReviewComment}
                      onChange={(e) => setNewReviewComment(e.target.value)}
                    />
                  </div>

                  <button
                    id="submit_review_btn"
                    type="submit"
                    className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all duration-300"
                  >
                    SUBMIT VERIFIED APPRAISAL
                  </button>

                </form>
              </div>

              {/* Right col: Reviews board */}
              <div className="lg:col-span-3 space-y-6">
                <h3 className="font-sans font-black text-slate-900 text-xl tracking-tight leading-none">{t.reviewsTitle}</h3>
                
                {reviews.length === 0 ? (
                  <div className="bg-white border border-slate-100 rounded-3xl py-12 text-center text-slate-400">
                    {t.noReviews}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[460px] overflow-y-auto pr-1">
                    {reviews.map((r) => (
                      <div key={r.id} className="bg-white border border-slate-100 rounded-2xl p-5 shadow-sm space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-sans font-extrabold text-slate-800 text-xs block">{r.customerName}</span>
                          <span className="text-[10px] bg-green-50 border border-green-150 text-green-700 px-1.5 py-0.5 rounded-full font-mono font-bold shrink-0">VERIFIED</span>
                        </div>
                        
                        <div className="flex text-amber-400 text-xs shrink-0">
                          {[...Array(5)].map((_, idx) => (
                            <Star key={idx} className={`w-3 h-3 fill-current ${idx < r.rating ? 'text-amber-400' : 'text-slate-150'}`} />
                          ))}
                        </div>

                        {r.productName && (
                          <span className="text-[9px] uppercase font-mono text-slate-400 block truncate">
                            Item: {language === 'ta' && r.productNameTa ? r.productNameTa : r.productName}
                          </span>
                        )}

                        <p className="text-slate-550 text-xs leading-relaxed italic">"{r.comment}"</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </section>

          {/* Brand About section */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <div className="bg-[radial-gradient(#ffe4e6_1px,transparent_1px)] [background-size:24px_24px] border-2 border-slate-100 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-12">
              
              <div className="space-y-4 max-w-2xl font-sans">
                <div className="flex items-center gap-2 text-red-500 font-bold uppercase font-mono text-xs">
                  <Info className="w-5 h-5 shrink-0" />
                  <span>{t.aboutUsTitle}</span>
                </div>
                <h3 className="font-sans font-black text-slate-900 text-xl tracking-tight">ZYLO HERITAGE STORY</h3>
                <p className="text-slate-550 text-xs sm:text-sm leading-relaxed">
                  {language === 'ta' ? settings.aboutUsTa : settings.aboutUs}
                </p>
                <div className="pt-2 font-mono text-[11px] text-slate-400 space-y-2 block">
                  <p>📍 Head Office: {settings.address}</p>
                  <p>☎ Support Number: {settings.contactPhone}</p>
                  {settings.contactWhatsApp && (
                    <div className="pt-2">
                      <a
                        href={`https://wa.me/${formatWhatsAppPhone(settings.contactWhatsApp)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold font-sans text-xs rounded-xl transition-all cursor-pointer shadow-sm hover:shadow select-none"
                      >
                        <span className="text-sm">💬</span>
                        {language === 'ta' ? 'வாட்ஸ்அப் மூலம் சாட் செய்க' : 'Chat via WhatsApp'}
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Pure badge vector */}
              <div className="w-48 h-48 rounded-full border-4 border-dashed border-red-500/10 flex flex-col items-center justify-center p-4 rounded-full shrink-0 bg-red-50/20 text-center select-none">
                <span className="text-4xl block">🌾</span>
                <span className="font-sans font-black text-slate-900 text-sm tracking-tight block mt-2">100% PURE</span>
                <span className="font-mono text-[9px] text-slate-500 uppercase mt-0.5 block">NATIVE CODES</span>
              </div>

            </div>
          </section>

        </main>
      )}

      {/* 2. COMBO BOX BUILDER VIEW */}
      {activeTab === 'combo' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-24 space-y-12">
          
          <div className="space-y-3">
            <span className="bg-red-50 text-red-600 font-mono text-[9px] uppercase font-bold tracking-widest px-3 py-1.5 rounded-full border border-red-100">
              CUSTOM CRATE MAKER ENGINE
            </span>
            <h2 className="font-sans font-black text-slate-900 text-2xl tracking-tight sm:text-3xl mt-2">
              {t.comboCustomizer}
            </h2>
            <p className="text-slate-550 text-xs sm:text-sm leading-relaxed max-w-3xl">
              {t.comboDesc}
            </p>
          </div>

          {/* Double column: Inputs left, 3D Canvas Box Right */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            
            {/* Left Column: Properties metadata, Custom Ribbon Color & selected items deletion */}
            <div className="lg:col-span-2 bg-slate-50 border border-slate-100 rounded-3xl p-6 md:p-8 space-y-6 self-start">
              
              {/* Box Metadata */}
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 block border-b border-slate-200 pb-1.5 flex items-center gap-1">
                  🖋 ENGRAVING SPECIFICATIONS
                </span>
                
                {/* 1. Name Engrave */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                    {language === 'ta' ? 'பெட்டியின் மேல் பெயர் *' : 'Name to Engrave on Front *'}
                  </label>
                  <input
                    id="combo_engrave_name"
                    type="text"
                    value={comboGiftBox.customName}
                    onChange={(e) => updateBoxMeta(e.target.value, comboGiftBox.wishCardNote, comboGiftBox.boxColor)}
                    placeholder={t.boxNamePlaceholder}
                    maxLength={20}
                    className="w-full px-4 py-3 text-xs border border-slate-250 bg-white rounded-xl focus:border-red-400 focus:outline-none font-sans"
                  />
                </div>

                {/* 2. Wish Card Note */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                    {language === 'ta' ? 'வாழ்த்து அட்டை குறிப்பு' : 'Wish Card Note Text'}
                  </label>
                  <textarea
                    id="combo_wish_card"
                    rows={3}
                    value={comboGiftBox.wishCardNote}
                    onChange={(e) => updateBoxMeta(comboGiftBox.customName, e.target.value, comboGiftBox.boxColor)}
                    placeholder={t.wishCardPlaceholder}
                    maxLength={80}
                    className="w-full px-4 py-3 text-xs border border-slate-250 bg-white rounded-xl focus:border-red-400 focus:outline-none resize-none font-sans"
                  />
                </div>

                {/* 3. Satin Ribbon color Hex */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                    {language === 'ta' ? 'ரிப்பன் சாயம் தேர்வு:' : 'Satin Ribbon Color shade'}
                  </label>
                  <div className="flex flex-wrap gap-2 pt-2">
                    {['#FF0055', '#990000', '#FF1493', '#FF8C00', '#FFD700', '#111111'].map((hex) => (
                      <button
                        key={hex}
                        id={`ribbon-color-${hex}`}
                        onClick={() => updateBoxMeta(comboGiftBox.customName, comboGiftBox.wishCardNote, hex)}
                        className={`w-8 h-8 rounded-full border-2 transition-transform duration-200 shrink-0 ${
                          comboGiftBox.boxColor === hex ? 'border-red-500 scale-110 shadow' : 'border-slate-250 hover:border-slate-350'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Items packed inside list */}
              <div className="space-y-4">
                <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-slate-400 block border-b border-slate-200 pb-1.5 flex items-center justify-between">
                  <span>🍱 {t.selectedItems}</span>
                  <span className="text-[11px] font-bold text-red-600 font-mono">({comboGiftBox.items.length}/6 items)</span>
                </span>

                {comboGiftBox.items.length === 0 ? (
                  <p className="text-slate-450 italic text-xs leading-normal">
                    {t.emptyBox}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                    {comboGiftBox.items.map((it, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-3 bg-white p-3 border border-slate-200 rounded-xl">
                        <span className="text-base shrink-0">🎁</span>
                        <div className="flex-1 overflow-hidden font-sans">
                          <p className="font-bold text-xs text-slate-800 line-clamp-1">
                            {language === 'ta' ? it.productNameTa : it.productName}
                          </p>
                          <span className="text-[9px] font-mono text-slate-500">{it.color} {it.size ? `• size ${it.size}` : ''}</span>
                        </div>
                        <span className="font-bold text-slate-900 text-xs shrink-0">{t.currency} {it.price}</span>
                        <button
                          onClick={() => removeItemFromBox(it.productId, it.color, it.size)}
                          className="p-1 text-slate-400 hover:text-red-500 border border-slate-100 rounded-md"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Price list sum and checkout submit triggers */}
              <div className="border-t border-slate-200 pt-6 space-y-4">
                <div className="flex justify-between items-center text-slate-900 leading-normal">
                  <span className="font-sans font-black text-sm uppercase">{t.totalSum}:</span>
                  <span className="font-mono font-black text-lg text-red-600">
                    {t.currency} {comboGiftBox.totalPrice.toLocaleString()}
                  </span>
                </div>

                <button
                  id="checkout_custom_box_btn"
                  onClick={addBoxToCart}
                  className="w-full py-4 bg-red-600 hover:bg-red-700 hover:shadow-lg hover:shadow-red-500/10 text-white rounded-2xl flex items-center justify-center gap-2 text-xs font-black uppercase transition-all duration-300"
                >
                  <ShoppingBag className="w-4.5 h-4.5" />
                  {t.proceedToCheckoutBox}
                </button>
              </div>

            </div>

            {/* Right Column: 3D interactive holographic Canvas */}
            <div className="lg:col-span-3">
              <ThreeComboBox giftBox={comboGiftBox} language={language} />
            </div>

          </div>

          <div className="border-t border-slate-100 pt-8 mt-12">
            <h3 className="font-sans font-black text-slate-900 text-lg tracking-tight text-center mb-6">
              {language === 'ta' ? 'பொருட்களைச் சேர்க்கவும்' : 'Add Products to Box'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3 sm:gap-6 px-2 sm:px-0">
              {products.map((p) => (
                <div key={p.id}>
                  <ProductCard
                    product={p}
                    language={language}
                    onAddToCart={addToCart}
                    onAddToGiftBox={addItemToBox}
                    onInstantBuy={handleInstantBuyNow}
                    onProductClick={(product) => setSelectedProductForDetails(product)}
                  />
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-400 font-mono text-center mt-8">
            {language === 'ta' ? 'ஆடைகள், அழகு சாதனங்கள் மற்றும் இயற்கை உணவுகள் பிரிவுகளில் இருந்து உங்களது பொருட்களைத் தேர்வு செய்யலாம்!' : 'Filter dress, hygiene creams, or jaggery from our Shop and pile them up into your luxurious 3D customized box!'}
          </p>

        </main>
      )}

      {/* 2.5 CUSTOMER ORDER HISTORY SEARCH VIEW */}
      {activeTab === 'history' && (
        <main className="max-w-4xl mx-auto px-4 py-12 space-y-8 min-h-[60vh]">
          
          {/* Order Portfolio */}
          <div className="space-y-4">
             <h3 className="font-sans font-black text-slate-900 text-lg tracking-tight">Track by Order ID</h3>
             <TrackOrderById orders={orders} language={language} />
          </div>

          <div className="border-t pt-8 space-y-4">
             <h3 className="font-sans font-black text-slate-900 text-lg tracking-tight">Track by Phone</h3>
             <OrderTracking orders={orders} language={language} />
          </div>

        </main>
      )}

      {/* 3. SECURED ADMIN PANEL VIEW */}
      {activeTab === 'admin' && isAdminLoggedIn && (
        <main className="pb-24">
          <AdminPanel
            language={language}
            products={products}
            orders={orders}
            reviews={reviews}
            settings={settings}
            onSaveProduct={saveProduct}
            onDeleteProduct={deleteProduct}
            onUpdateOrderStatus={updateOrderDeliveryStatus}
            onSaveSettings={saveSiteSettings}
          />
          <div className="max-w-7xl mx-auto px-4 text-center">
            <button
              id="admin_logout_direct_btn"
              onClick={() => {
                setIsAdminLoggedIn(false);
                setActiveTab('shop');
              }}
              className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all inline-flex items-center gap-2"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {t.logout}
            </button>
          </div>
        </main>
      )}

      {/* RETAIL FOOTER DETAILS BAR */}
      <footer className="border-t border-slate-100 bg-slate-50/70 py-12 shrink-0 relative">
        {/* Floating Easter Egg Toast Notification within Footer proximity */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10, x: '-50%' }}
              animate={{ opacity: 1, scale: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, scale: 0.9, y: 10, x: '-50%' }}
              transition={{ duration: 0.2 }}
              className="absolute -top-12 left-1/2 z-[100] bg-slate-900 border border-slate-700 text-white text-xs font-mono font-medium tracking-wide px-5 py-2.5 rounded-full shadow-2xl flex items-center gap-1.5 whitespace-nowrap"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block" />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left space-y-1">
            <span 
              className="font-sans font-black text-base text-slate-900 tracking-tight block cursor-pointer select-none"
              onClick={handleFooterLogoClick}
            >
              ZYLO
            </span>
            <p className="text-slate-400 text-xs font-mono">{t.tagline}</p>
          </div>
          <div className="text-center">
            <p className="text-slate-400 text-xs font-mono">© 2026 ZYLO E-Commerce. Built with extreme React & Firebase synchronization.</p>
          </div>
          <div className="flex gap-4 items-center font-mono text-[11px] text-slate-400">
            <span>VERSION 2.0.46</span>
            {isAdminLoggedIn && (
              <>
                <span>•</span>
                <button
                  onClick={() => setActiveTab('admin')}
                  className="text-green-600 font-bold hover:underline cursor-pointer"
                >
                  Admin Control
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {/* --- EXTRA CORE MODALS DRAWERS FLUID OVERLAYS --- */}

      {/* A. CLIENT SHOPPING BAG CART FLYOUT DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-sm pointer-events-auto">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
              <div className="pointer-events-auto w-screen max-w-md">
                <div id="shopping_bag_flyout" className="flex h-full flex-col overflow-y-auto bg-white shadow-2xl border-l border-slate-100">
                  
                  {/* Header */}
                  <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100 shrink-0">
                    <div className="flex items-center gap-2 text-slate-900">
                      <ShoppingCart className="w-5.5 h-5.5 text-red-500" />
                      <h3 className="font-sans font-black text-lg tracking-tight">{t.cartTitle}</h3>
                    </div>
                    <button
                      id="close_cart_flyout"
                      onClick={() => setCartOpen(false)}
                      className="p-1 text-slate-400 hover:text-slate-800 border border-slate-200 rounded-full"
                    >
                      <X className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  {/* Cart Contents list */}
                  <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {cart.length === 0 ? (
                      <div className="text-center py-24 text-slate-400 space-y-4">
                        <span className="text-5xl block animate-bounce">👜</span>
                        <p className="font-medium text-slate-500 text-xs">{t.cartEmpty}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {cart.map((ct) => (
                          <div key={ct.id} className="flex gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-4 relative overflow-hidden">
                            <span className="text-2xl pt-1 shrink-0">👗</span>
                            
                            <div className="flex-1 font-sans overflow-hidden">
                              <h4 className="font-extrabold text-xs text-slate-800 line-clamp-1 pr-4">
                                {language === 'ta' ? ct.product.nameTa : ct.product.name}
                              </h4>
                              <p className="text-[10px] text-slate-500 font-mono mt-1">
                                {ct.selectedColor} • size {ct.selectedSize || 'Free'}
                              </p>

                              {/* Price multiplier */}
                              <div className="flex items-center justify-between mt-3.5">
                                <span className="font-mono font-bold text-slate-900">{t.currency} {ct.product.price}</span>
                                
                                {/* Qty selector */}
                                <div className="inline-flex items-center border border-slate-200 bg-white rounded-lg overflow-hidden shrink-0">
                                  <button
                                    onClick={() => updateCartQuantity(ct.id, ct.quantity - 1)}
                                    className="px-2 py-1 text-slate-400 hover:text-black font-semibold bg-slate-50 border-r border-slate-100"
                                  >
                                    -
                                  </button>
                                  <span className="px-3 text-[11px] font-mono font-bold text-slate-800">{ct.quantity}</span>
                                  <button
                                    onClick={() => updateCartQuantity(ct.id, ct.quantity + 1)}
                                    className="px-2 py-1 text-slate-400 hover:text-black font-semibold bg-slate-50 border-l border-slate-100"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>

                            {/* Delete specific */}
                            <button
                              onClick={() => removeFromCart(ct.id)}
                              className="absolute top-3.5 right-3.5 text-slate-400 hover:text-red-500"
                              title="Delete Item"
                            >
                              <X className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Calculations & Checkout Button triggers */}
                  {cart.length > 0 && (
                    <div className="bg-slate-50 border-t border-slate-150 p-6 space-y-4 shrink-0 font-sans">
                      <div className="space-y-2 text-xs font-mono">
                        <div className="flex justify-between text-slate-500">
                          <span>{t.subtotal}:</span>
                          <span className="font-bold text-slate-800">{t.currency} {cart.reduce((ac, cu) => ac + (cu.product.price * cu.quantity), 0).toLocaleString()}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal italic">{t.taxText}</p>
                        <p className="text-[10px] text-slate-400 leading-normal italic">{t.shippingFee}</p>
                      </div>

                      <button
                        id="drawer_checkout_initiator"
                        onClick={() => {
                          setCartOpen(false);
                          setCheckoutOpen(true);
                        }}
                        className="w-full py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl flex items-center justify-center text-xs font-black uppercase transition-shadow"
                      >
                        {t.checkout}
                      </button>
                    </div>
                  )}

                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* B. SECURE CHECKOUT MODAL FLOW (STANDARD & DIRECT BUY NOW COUPLING) */}
      <CheckoutModal
        language={language}
        isOpen={checkoutOpen}
        onClose={() => {
          setInstantCheckoutItem(null); // delete direct bypass
          setCheckoutOpen(false);
        }}
        cart={instantCheckoutItem ? [instantCheckoutItem] : cart}
        deliveryCharge={settings.baseDeliveryCharge}
        whatsappNumber={settings.contactWhatsApp}
        onPlaceOrder={handleCheckoutSubmitOrder}
      />

      {/* C. ADMINISTRATOR LOGIN ACCESS TERMINAL popup */}
      <AdminLoginModal
        language={language}
        isOpen={adminLoginOpen}
        onClose={() => setAdminLoginOpen(false)}
        onSuccessLogin={() => {
          setIsAdminLoggedIn(true);
          setActiveTab('admin');
        }}
      />

      {/* D. FLOATING CLIENT ASSIST CHAT WIDGET & WHATSAPP FAB BAR */}
      <CustomerChatWidget
        language={language}
        whatsappNumber={settings.contactWhatsApp}
      />

      {selectedProductForDetails && (
        <ProductDetailModal
          product={selectedProductForDetails}
          language={language}
          onClose={() => setSelectedProductForDetails(null)}
          onAddToCart={addToCart}
          onAddToGiftBox={addItemToBox}
          onInstantBuy={handleInstantBuyNow}
        />
      )}

      {/* E. HIDDEN PRINT RECEIPT ANCHOR BLOCK FOR ORDER HISTORY PRINTINGS */}
      {printingOrder && (
        <div id="print_area" className="hidden print:block font-mono p-6 leading-relaxed max-w-sm mx-auto bg-white text-slate-900">
          <div className="text-center pb-4 border-b border-dashed border-slate-305">
            <h4 className="font-sans font-black text-lg text-slate-900 uppercase">ZYLO E-COMMERCE CO.</h4>
            <span className="text-[9px] text-slate-400 font-mono tracking-widest uppercase mt-0.5 block">{t.tagline}</span>
            <span className="text-[10px] text-slate-650 font-mono block mt-1.5">{new Date(printingOrder.createdAt).toLocaleString()}</span>
          </div>

          <div className="py-4 border-b border-dashed border-slate-250 text-xs font-sans space-y-2">
            <p><b className="text-slate-500">{t.customerName}:</b> <span className="float-right text-slate-805 font-bold">{printingOrder.customerName}</span></p>
            <p><b className="text-slate-500">{t.phoneNumber}:</b> <span className="float-right font-mono font-bold">{printingOrder.phoneNumber}</span></p>
            <p><b className="text-slate-500">{t.district}:</b> <span className="float-right text-slate-805">{printingOrder.district}</span></p>
            <p className="leading-snug pt-1"><b className="text-slate-500 block mb-0.5">{t.address}:</b> <span className="text-slate-805">{printingOrder.address}</span></p>
          </div>

          <div className="py-4 border-b border-dashed border-slate-250 text-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-3">LIST OF PURCHASED GOODS</span>
            <div className="space-y-3">
              {printingOrder.items.map((it, idx) => (
                <div key={idx} className="flex justify-between gap-4 font-mono">
                  <span className="flex-1 text-slate-700">
                    {language === 'ta' ? it.productNameTa : it.productName} ({it.color})
                    <small className="block text-[10px] text-slate-400">Qty {it.quantity} x {t.currency} {it.price}</small>
                  </span>
                  <span className="font-bold text-slate-900 shrink-0">
                    {t.currency} {(it.price * it.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
              {printingOrder.giftBox && (
                <div className="flex justify-between gap-4 font-mono border-t border-slate-100 pt-3">
                  <span className="flex-1 text-slate-750 font-bold text-pink-650">
                    🎁 Custom 3D Crate ({printingOrder.giftBox.customName})
                    <small className="block text-[10px] text-slate-400">{printingOrder.giftBox.items.length} items</small>
                  </span>
                  <span className="font-bold text-slate-900 shrink-0">
                    {t.currency} {printingOrder.giftBox.totalPrice.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 text-xs space-y-2.5 leading-relaxed">
            <p className="font-mono text-slate-500 font-medium">Subtotal: <span className="float-right text-slate-850 font-bold">{t.currency} {(printingOrder.totalAmount - printingOrder.deliveryCharges).toLocaleString()}</span></p>
            <p className="font-mono text-slate-500 font-medium">{t.deliveryCharges}: <span className="float-right text-slate-850 font-bold">{t.currency} {printingOrder.deliveryCharges.toLocaleString()}</span></p>
            <div className="border-t border-slate-250 border-dashed pt-3 mt-1 font-sans flex justify-between items-center text-slate-900">
              <span className="font-black text-xs uppercase">CASH RECEIPT TOTAL:</span>
              <span className="font-black font-mono text-sm text-red-650 text-right">{t.currency} {printingOrder.totalAmount.toLocaleString()}</span>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-dashed border-slate-250 text-center text-xs text-slate-400 font-mono">
            <p className="tracking-wide text-[8px]">ZYLO COD GATEWAY SECURED</p>
            <div className="w-full h-8 bg-slate-200 mt-2 rounded flex items-center justify-center font-bold tracking-widest text-slate-500 overflow-hidden text-[9px]">
              ||||||| | ||||| |||| || {printingOrder.id} ||||| ||
            </div>
            <p className="mt-3 text-[8px]">{language === 'ta' ? 'வருகைக்கு நன்றி! மீண்டும் வருக!' : 'Thank you for shopping with us!'}</p>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <StateProvider>
      <ZYLOAppContent />
    </StateProvider>
  );
}
