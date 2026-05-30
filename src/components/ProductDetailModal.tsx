import React, { useState } from 'react';
import { Product, Language, TRANSLATIONS } from '../types';
import { ProductVectorImage } from './ProductVectorImage';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingCart, Sparkles, Star, Plus, Minus, Info, Share2, Copy } from 'lucide-react';
import { useStateContext } from '../store/StateContext';

interface ProductDetailModalProps {
  product: Product;
  language: Language;
  onClose: () => void;
  onAddToCart: (item: any) => void;
  onAddToGiftBox: (item: any) => void;
  onInstantBuy: (item: any) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  language,
  onClose,
  onAddToCart,
  onAddToGiftBox,
  onInstantBuy
}) => {
  const t = TRANSLATIONS[language];
  const { categories, products } = useStateContext();
  const defaultColor = product.colors && product.colors.length > 0 ? product.colors[0] : { name: 'Natural', nameTa: 'இயற்கை', colorHex: '#A6840A' };
  const [selectedColor, setSelectedColor] = useState(defaultColor);
  const [selectedSize, setSelectedSize] = useState(product.sizes && product.sizes.length > 0 ? product.sizes[0] : undefined);
  const [quantity, setQuantity] = useState(1);
  const [successMsg, setSuccessMsg] = useState('');

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Helper to safely fetch images array for a color variant
  const getImagesForVariant = (colorName: string): string[] => {
    if (!product.images) return [];
    const val = product.images[colorName];
    if (!val) return [];
    if (Array.isArray(val)) return val;
    return [val];
  };

  const activeImagesList = getImagesForVariant(selectedColor.name);
  let displayImages = activeImagesList;
  if (displayImages.length === 0 && product.images && Object.keys(product.images).length > 0) {
    const firstColorKey = Object.keys(product.images)[0];
    displayImages = getImagesForVariant(firstColorKey);
  }

  // Reset image index when switching colors
  React.useEffect(() => {
    setActiveImageIdx(0);
  }, [selectedColor]);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 2000);
  };

  const buildCartItem = () => {
    return {
      id: `${product.id}_${selectedColor.name}_${selectedSize || 'none'}`,
      product: { ...product },
      selectedColor: selectedColor.name,
      selectedSize: selectedSize,
      quantity: quantity
    };
  };

  const handleAddToCart = () => {
    onAddToCart(buildCartItem());
    showSuccess(t.addedToCart);
  };

  const handleInstantBuy = () => {
    onInstantBuy(buildCartItem());
    onClose();
  };

  const handleAddToBox = () => {
    onAddToGiftBox({
      productId: product.id,
      productName: product.name,
      productNameTa: product.nameTa,
      price: product.price,
      color: selectedColor.name,
      size: selectedSize,
      category: product.category,
      productImage: displayImages[0] || ''
    });
    showSuccess('Added to Combo Box!');
  };

  const handleShare = async () => {
    const productUrl = `${window.location.origin}?product_id=${product.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Check out ${product.name}`,
          text: product.description,
          url: productUrl,
        });
      } catch (err) {
        console.warn('Error sharing', err);
      }
    } else {
      navigator.clipboard.writeText(productUrl).then(() => {
        showSuccess('Product link copied!');
      });
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-slate-900/40 backdrop-blur-sm p-0 sm:p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="w-full sm:max-w-2xl bg-white sm:rounded-[2rem] rounded-t-[2rem] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex justify-end p-4 absolute top-0 right-0 z-10 w-full bg-gradient-to-b from-black/50 to-transparent pointer-events-none gap-2">
            <button
              onClick={handleShare}
              className="bg-white/80 backdrop-blur-md p-2 rounded-full text-slate-800 hover:bg-white transition-colors pointer-events-auto"
              title="Share"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="bg-white/80 backdrop-blur-md p-2 rounded-full text-slate-800 hover:bg-white transition-colors pointer-events-auto"
              title="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="overflow-y-auto hide-scrollbar flex-1 pb-40">
            {/* Image Section with Thumbnail Gallery Slider */}
            <div className="flex flex-col bg-slate-50 border-b border-slate-100">
              <div className="relative aspect-square sm:aspect-video w-full bg-slate-50 overflow-hidden">
                {displayImages.length > 0 ? (
                  <img
                    src={displayImages[activeImageIdx]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-all duration-300"
                  />
                ) : (
                  <ProductVectorImage
                    category={product.category}
                    colorHex={selectedColor.colorHex}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              
              {/* Staged Thumbnail Slider Bar */}
              {displayImages.length > 1 && (
                <div className="flex items-center gap-2 p-3 overflow-x-auto hide-scrollbar justify-center bg-slate-100/50 border-t border-slate-200">
                  {displayImages.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-14 h-14 rounded-xl border-2 overflow-hidden shrink-0 transition-all ${
                        activeImageIdx === idx 
                          ? 'border-indigo-600 scale-105 shadow-md shadow-indigo-600/10' 
                          : 'border-slate-250 hover:border-slate-400 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={imgUrl} className="w-full h-full object-cover" alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details section */}
            <div className="p-6 space-y-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">{product.name}</h2>
                <div className="flex items-center gap-4">
                  <span className="text-xl font-black text-red-600">
                    {t.currency} {product.price.toLocaleString()}
                  </span>
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-sm font-bold">
                    <Star className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                    <span>{product.rating}</span>
                  </div>
                </div>
              </div>

              <p className="text-slate-600 text-sm leading-relaxed">{product.description}</p>

              {/* Options */}
              <div className="space-y-4">
                {/* Colors */}
                {product.colors && product.colors.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 block">Color Selection</h4>
                    <div className="flex flex-wrap gap-2">
                      {product.colors.map((variant) => (
                        <button
                          key={variant.name}
                          onClick={() => setSelectedColor(variant)}
                          className={`group relative w-10 h-10 rounded-full transition-all duration-300 ${
                            selectedColor.name === variant.name 
                              ? 'ring-2 ring-offset-2 ring-slate-900 scale-110 shadow-md' 
                              : 'hover:scale-105 border border-slate-200'
                          }`}
                          style={{ backgroundColor: variant.colorHex }}
                          title={variant.name}
                        >
                           {selectedColor.name === variant.name && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-2 h-2 rounded-full bg-white/90 drop-shadow-sm" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sizes */}
                {product.sizes && product.sizes.length > 0 && (
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 block">Size</h4>
                    <div className="flex flex-wrap gap-2">
                      {product.sizes.map(size => (
                        <button
                          key={size}
                          onClick={() => setSelectedSize(size)}
                          className={`
                            px-4 py-2 text-sm font-bold rounded-xl transition-all duration-300
                            ${selectedSize === size 
                              ? 'bg-slate-900 text-white shadow-md' 
                              : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                            }
                          `}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Quantity */}
                <div>
                   <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 block">Quantity</h4>
                   <div className="flex items-center gap-4 bg-slate-50 border border-slate-100 p-1.5 w-fit rounded-xl">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setQuantity(Math.max(1, quantity - 1));
                      }}
                      className="w-10 h-10 rounded-lg flex items-center justify-center bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-8 text-center font-bold text-slate-900 font-mono text-lg">{quantity}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setQuantity(quantity + 1);
                      }}
                      className="w-10 h-10 rounded-lg flex items-center justify-center bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Sticky Bottom Actions */}
          <div className="absolute bottom-0 left-0 w-full bg-white/90 backdrop-blur-lg border-t border-slate-100 p-4 sm:p-6 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-4 rounded-2xl font-bold tracking-wide hover:shadow-xl hover:shadow-slate-900/20 active:scale-[0.98] transition-all"
                >
                  <ShoppingCart className="w-5 h-5" />
                  {t.addToCart}
                </button>
                <button
                  onClick={handleInstantBuy}
                  className="flex-1 flex items-center justify-center gap-2 bg-green-600 text-white px-6 py-4 rounded-2xl font-bold tracking-wide hover:shadow-xl hover:shadow-green-600/20 active:scale-[0.98] transition-all"
                >
                  <Sparkles className="w-5 h-5" />
                  Buy Now
                </button>
              </div>
              
              <button
                onClick={handleAddToBox}
                className="w-full flex items-center justify-center gap-2 bg-slate-100 text-slate-800 border-2 border-dashed border-slate-300 hover:border-slate-800 hover:bg-slate-50 px-6 py-3 rounded-2xl font-bold font-mono tracking-wide active:scale-[0.98] transition-all"
              >
                <Sparkles className="w-4 h-4 text-pink-500" />
                Add to Combo Box
              </button>
            </div>
            
            {successMsg && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute -top-12 left-1/2 -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg whitespace-nowrap"
              >
                {successMsg}
              </motion.div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
