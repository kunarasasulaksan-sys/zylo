/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Product, Language, TRANSLATIONS, CartItem, ProductVariantColor } from '../types';
import { ProductVectorImage } from './ProductVectorImage';
import { ShoppingCart, Sparkles, Star, Plus, Minus, Share2, Copy } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useStateContext } from '../store/StateContext';

interface ProductCardProps {
  product: Product;
  language: Language;
  onAddToCart: (item: CartItem) => void;
  onAddToGiftBox: (item: { productId: string; productName: string; productNameTa: string; price: number; color: string; size?: string; category: string }) => void;
  onInstantBuy: (item: CartItem) => void;
  onProductClick?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  language,
  onAddToCart,
  onAddToGiftBox,
  onInstantBuy,
  onProductClick
}) => {
  const t = TRANSLATIONS[language];
  const { categories } = useStateContext();

  // Set default state values
  const defaultColor = product.colors && product.colors.length > 0 ? product.colors[0] : { name: 'Natural', nameTa: 'இயற்கை', colorHex: '#A6840A' };
  const [selectedColor, setSelectedColor] = useState<ProductVariantColor>(defaultColor);
  
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const triggerActionMessage = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 1000);
  };

  // Derive dynamic product image based on selected color
  let base64ImageSrc = '';
  const getImagesForVariant = (colorName: string): string[] => {
    if (!product.images) return [];
    const val = product.images[colorName];
    if (!val) return [];
    if (Array.isArray(val)) return val;
    return [val];
  };

  const currentColorImages = getImagesForVariant(selectedColor.name);
  if (currentColorImages.length > 0) {
    base64ImageSrc = currentColorImages[0];
  } else if (product.images && Object.keys(product.images).length > 0) {
    // Fall back to first image available if matching color doesn't have an image
    const firstColorKey = Object.keys(product.images)[0];
    const fallbackImages = getImagesForVariant(firstColorKey);
    if (fallbackImages.length > 0) {
      base64ImageSrc = fallbackImages[0];
    }
  }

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
        triggerActionMessage('Product link copied!');
      });
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-20px" }}
      transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
      whileHover={{ y: -6, boxShadow: "0 15px 35px -12px rgba(0,0,0,0.12)" }}
      id={`product-card-${product.id}`} 
      className="bg-white rounded-3xl border-2 border-slate-100 overflow-hidden flex flex-col h-full bg-white group shadow-sm/30"
    >
      
      {/* Dynamic Color Product Image Frame */}
      <div 
        className="relative aspect-square w-full shrink-0 overflow-hidden border-b border-slate-100/50 bg-slate-50 cursor-pointer"
        onClick={() => onProductClick && onProductClick(product)}
      >
        {base64ImageSrc ? (
          <motion.img
            src={base64ImageSrc}
            alt={product.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.4 }}
          />
        ) : (
          <div className="w-full h-full object-cover">
            <ProductVectorImage 
              category={product.category} 
              colorHex={selectedColor.colorHex} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
        )}

        {/* High visibility category badges inside banner */}
        <div className="absolute top-4 left-4 bg-black/85 backdrop-blur-md text-white font-mono text-[9px] px-3 py-1 uppercase font-bold tracking-widest rounded-full z-10 pointer-events-none">
          {(() => {
            const catObj = categories?.find(c => c.id === product.category);
            const catLabel = catObj 
              ? (language === 'ta' ? catObj.nameTa : catObj.nameEn)
              : (t.categories[product.category] || product.category);
            return product.subcategory 
              ? `${catLabel} • ${t.subcategories[product.subcategory]}`
              : catLabel;
          })()}
        </div>

        {/* Share Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            handleShare();
          }}
          className="absolute top-4 right-4 bg-white/90 backdrop-blur-md p-2 rounded-full shadow-md text-slate-700 hover:text-black hover:scale-110 transition-all z-20 cursor-pointer"
          title="Share Product"
        >
          <Share2 className="w-4 h-4" />
        </button>

        {/* Price tag */}
        <div className="absolute bottom-4 right-4 bg-red-600 font-sans font-black text-white px-3.5 py-1.5 rounded-full shadow-lg text-xs font-medium tracking-wide z-10 pointer-events-none">
          {t.currency} {product.price.toLocaleString()}
        </div>
      </div>

      {/* Information, Pickers & Action Buttons body */}
      <div 
        className="p-3 sm:p-4 flex-1 flex flex-col cursor-pointer"
        onClick={() => onProductClick && onProductClick(product)}
      >
        
        {/* Title */}
        <div className="mb-2">
          <h3 className="font-sans font-extrabold text-slate-900 text-sm group-hover:text-red-500 transition-colors line-clamp-1">
            {product.name}
          </h3>
        </div>

        <div className="mt-auto">
          {/* A. Variant Color picker dots */}
          {product.colors && product.colors.length > 0 && (
            <div>
              <div className="flex flex-wrap gap-1.5">
                {product.colors.map((c) => (
                  <div
                    key={c.name}
                    className="w-4 h-4 rounded-full border border-slate-200 shadow-sm"
                    style={{ backgroundColor: c.colorHex }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
