import React, { useState } from 'react';
import { Language, TRANSLATIONS, CartItem } from '../types';
import { ShoppingCart, LayoutGrid, Sparkles, ShieldCheck, ClipboardList, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStateContext } from '../store/StateContext';

interface HeaderProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  activeTab: 'shop' | 'combo' | 'history' | 'admin';
  setActiveTab: (tab: 'shop' | 'combo' | 'history' | 'admin') => void;
  cart: CartItem[];
  onOpenCart: () => void;
  onOpenAdminLogin: () => void;
  isAdminLoggedIn: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  language,
  setLanguage,
  activeTab,
  setActiveTab,
  cart,
  onOpenCart,
  onOpenAdminLogin,
  isAdminLoggedIn
}) => {
  const t = TRANSLATIONS[language];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { setIsAdminLoggedIn } = useStateContext();
  
  // Total cart pieces
  const totalCartCount = cart.reduce((acc, curr) => acc + curr.quantity, 0);

  // Split logo name to animate individually
  const logoLetters = ["Z", "Y", "L", "O"];

  const NavButtons = () => (
    <>
      <motion.button
        id="nav_shop_btn"
        onClick={() => { setActiveTab('shop'); setMobileMenuOpen(false); }}
        className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer ${
          activeTab === 'shop'
            ? 'bg-red-500 text-white shadow-sm shadow-red-500/20'
            : 'text-slate-600 hover:bg-slate-50 hover:text-red-500'
        }`}
      >
        <LayoutGrid className="w-4 h-4" />
        {t.shop}
      </motion.button>

      <motion.button
        id="nav_combo_btn"
        onClick={() => { setActiveTab('combo'); setMobileMenuOpen(false); }}
        className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold transition-colors duration-200 relative overflow-hidden cursor-pointer ${
          activeTab === 'combo'
            ? 'bg-black text-white'
            : 'text-slate-600 hover:bg-slate-50 hover:text-black'
        }`}
      >
        <Sparkles className="w-4 h-4 text-pink-500 animate-pulse shrink-0" />
        {t.comboGiftBox}
      </motion.button>

      <motion.button
        id="nav_history_btn"
        onClick={() => { setActiveTab('history'); setMobileMenuOpen(false); }}
        className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer ${
          activeTab === 'history'
            ? 'bg-red-500 text-white shadow-sm shadow-red-500/20'
            : 'text-slate-600 hover:bg-slate-50 hover:text-red-500'
        }`}
      >
        <ClipboardList className="w-4 h-4 shrink-0" />
        {language === 'ta' ? 'எனது ஆர்டர்கள்' : 'My Orders'}
      </motion.button>

      {isAdminLoggedIn && (
        <motion.button
          id="nav_admin_btn"
          onClick={() => { setActiveTab('admin'); setMobileMenuOpen(false); }}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-colors duration-200 cursor-pointer ${
            activeTab === 'admin'
              ? 'bg-pink-100 text-pink-700 border border-pink-200'
              : 'text-slate-600 hover:bg-slate-50 hover:text-pink-600'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          {t.adminPanel}
          <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
        </motion.button>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Name */}
          <motion.div 
            id="brand_logo_click"
            onClick={() => setActiveTab('shop')} 
            className="flex items-center gap-3.5 cursor-pointer shrink-0 select-none"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-600 via-pink-500 to-red-500 flex items-center justify-center text-white font-black text-xl tracking-tighter shadow-md shadow-pink-500/20">
              Z
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-black text-2xl tracking-tight text-slate-900 inline-block">ZYLO</span>
              <span className="text-[9px] text-slate-400 block font-mono font-bold tracking-[0.25em] -mt-0.5 uppercase">PREMIUM</span>
            </div>
          </motion.div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-2">
            <NavButtons />
          </nav>

          {/* Mobile Tools */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
               onClick={() => onOpenCart()}
               className="p-2 rounded-full text-slate-800"
            >
              <ShoppingCart className="w-6 h-6" />
            </button>
            <button
               onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
               className="p-2 rounded-full text-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
          
          {/* Desktop Tools */}
          <div className="hidden lg:flex items-center gap-3">
            <motion.button
              id="cart_toggle_btn"
              onClick={onOpenCart}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="relative p-3 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-800 transition-all shrink-0 cursor-pointer"
              title={t.cart}
            >
              <ShoppingCart className="w-5 h-5 shrink-0" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 rounded-full bg-red-500 text-white font-mono text-[10px] font-bold flex items-center justify-center px-1 border-2 border-white animate-bounce shadow-md">
                  {totalCartCount}
                </span>
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden bg-white border-b border-slate-100 overflow-hidden"
          >
            <div className="flex flex-col gap-2 p-4">
              <NavButtons />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
