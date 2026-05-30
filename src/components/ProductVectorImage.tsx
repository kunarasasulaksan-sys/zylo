/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

interface ProductVectorImageProps {
  category: string;
  colorHex?: string;
  className?: string;
}

export const ProductVectorImage: React.FC<ProductVectorImageProps> = ({ 
  category, 
  colorHex = '#FF0555', 
  className = "w-full h-full" 
}) => {
  // Select vector layout based on category
  if (category === 'dresses') {
    return (
      <div className={`relative flex items-center justify-center bg-slate-50 overflow-hidden ${className}`}>
        {/* Abstract background design patterns */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <svg viewBox="0 0 200 200" className="w-10/12 h-10/12 drop-shadow-md" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Saree Backdrop/Hangar */}
          <path d="M40 50 L160 50 L120 160 L80 160 Z" fill={colorHex} fillOpacity="0.85" stroke="#111" strokeWidth="2.5" />
          {/* Gold borders */}
          <path d="M48 60 L152 60" stroke="#FFD700" strokeWidth="6" />
          <path d="M76 150 L124 150" stroke="#FFD700" strokeWidth="8" />
          {/* Golden patterns / zari design */}
          <circle cx="100" cy="100" r="15" stroke="#FFD700" strokeWidth="2" strokeDasharray="4 4" />
          <path d="M40 50 L100 150 L160 50" stroke="#FFF" strokeWidth="1" strokeOpacity="0.4" />
          <circle cx="100" cy="100" r="8" fill="#FFD700" />
          {/* Shirt overlay representing wedding pack */}
          <rect x="75" y="65" width="50" height="60" rx="4" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
          {/* Shirt fold vectors */}
          <path d="M75 80 L100 95 L125 80" stroke="#000000" strokeWidth="2" />
          <path d="M100 95 L100 125" stroke="#000000" strokeWidth="2" />
          <circle cx="100" cy="104" r="2" fill={colorHex} />
          <circle cx="100" cy="112" r="2" fill={colorHex} />
          {/* Veshti border lines at bottom */}
          <rect x="55" y="135" width="90" height="20" rx="2" fill="#FDFDFD" stroke="#000" strokeWidth="1.5" />
          <line x1="55" y1="148" x2="145" y2="148" stroke="#FFD700" strokeWidth="4" />
        </svg>
      </div>
    );
  }

  if (category === 'beauty') {
    return (
      <div className={`relative flex items-center justify-center bg-slate-50 overflow-hidden ${className}`}>
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <svg viewBox="0 0 200 200" className="w-9/12 h-9/12 drop-shadow-md" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Glossy luxury cosmetic jar */}
          <rect x="60" y="80" width="80" height="70" rx="16" fill="#111111" stroke="#333" strokeWidth="2" />
          {/* Body fill using the selected variant hex */}
          <rect x="65" y="100" width="70" height="42" rx="4" fill={colorHex} fillOpacity="0.9" />
          {/* Luxury label border */}
          <rect x="72" y="105" width="56" height="32" rx="2" fill="#FFF" stroke="#FFD700" strokeWidth="1.5" />
          <text x="100" y="125" fill="#111" fontSize="9" fontWeight="bold" fontFamily="Space Grotesk" textAnchor="middle">ZYLO LUXE</text>
          {/* Golden Cap */}
          <rect x="52" y="62" width="96" height="20" rx="6" fill="url(#goldGradient)" stroke="#8F7824" strokeWidth="1.5" />
          
          {/* Sparkles around cosmetic cream jar */}
          <path d="M35 80 L39 84 L35 88 L31 84 Z" fill="#FFD700" />
          <path d="M165 110 L169 114 L165 118 L161 114 Z" fill="#FFD700" />
          
          <defs>
            <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFE066" />
              <stop offset="50%" stopColor="#DFBA1F" />
              <stop offset="100%" stopColor="#A6840A" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  if (category === 'organic') {
    return (
      <div className={`relative flex items-center justify-center bg-slate-50 overflow-hidden ${className}`}>
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]" />
        
        <svg viewBox="0 0 200 200" className="w-9/12 h-9/12 drop-shadow-md" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Honey / Food Flask Body */}
          <path d="M65 65 L135 65 L145 150 C145 160, 135 165, 100 165 C65 165, 55 160, 55 150 Z" fill="#FFA500" fillOpacity="0.15" stroke="#5C4033" strokeWidth="3" />
          {/* Honey inside jar with chosen variant coloring */}
          <path d="M58 95 L142 95 L144 145 C144 155, 135 159, 100 159 C65 159, 56 155, 56 145 Z" fill={colorHex} fillOpacity="0.85" />
          {/* Organic Tag */}
          <rect x="75" y="105" width="50" height="30" rx="3" fill="#FFFFFF" stroke="#006633" strokeWidth="1" />
          <rect x="78" y="108" width="44" height="24" rx="1" fill="#E8F5E9" />
          <text x="100" y="123" fill="#2E7D32" fontSize="7" fontWeight="bold" fontFamily="sans-serif" textAnchor="middle">100% PURE</text>
          {/* Lid wrapped with traditional cloth and string */}
          <path d="M55 52 L145 52 L140 68 L60 68 Z" fill="#8B4513" stroke="#5C4033" strokeWidth="1.5" />
          <line x1="50" y1="65" x2="150" y2="65" stroke="#FFD700" strokeWidth="2.5" />
          {/* Drip vector */}
          <path d="M100 95 C100 105, 95 110, 95 115 C95 120, 105 120, 105 115 C105 110, 100 105, 100 95 Z" fill={colorHex} />
        </svg>
      </div>
    );
  }

  // Fallback vector for newly added dynamic categories (E.g. Dynamic Luxury Gift Box)
  return (
    <div className={`relative flex items-center justify-center bg-slate-50 overflow-hidden ${className}`}>
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:16px_16px]" />
      
      <svg viewBox="0 0 200 200" className="w-9/12 h-9/12 drop-shadow-md" fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Dynamic customized luxury gift pack */}
        <rect x="50" y="70" width="100" height="85" rx="12" fill={colorHex} fillOpacity="0.8" stroke="#1a1a1a" strokeWidth="2.5" />
        
        {/* Soft lining */}
        <line x1="100" y1="70" x2="100" y2="155" stroke="#FFF" strokeWidth="18" strokeOpacity="0.25" />
        <line x1="50" y1="112" x2="150" y2="112" stroke="#FFF" strokeWidth="18" strokeOpacity="0.25" />
        
        {/* Golden Satin Ribbon Cross */}
        <line x1="100" y1="70" x2="100" y2="155" stroke="#FFD700" strokeWidth="6" />
        <line x1="50" y1="112" x2="150" y2="112" stroke="#FFD700" strokeWidth="6" />
        
        {/* Ribbon Bow on Top */}
        <path d="M100 70 C85 50, 75 60, 100 70 Z" fill="#FFD700" stroke="#b39700" strokeWidth="1.5" />
        <path d="M100 70 C115 50, 125 60, 100 70 Z" fill="#FFD700" stroke="#b39700" strokeWidth="1.5" />
        <circle cx="100" cy="70" r="7" fill="#FFF" stroke="#FFD700" strokeWidth="2" />
        
        {/* Elegance text logo */}
        <rect x="70" y="98" width="60" height="28" rx="4" fill="#FFFFFF" stroke="#1a1a1a" strokeWidth="1.5" />
        <text x="100" y="115" fill="#111" fontSize="8" fontWeight="black" fontFamily="sans-serif" textAnchor="middle">PREMIUM</text>
        
        {/* Sparkles */}
        <path d="M30 40 L34 44 L30 48 L26 44 Z" fill="#FFD700" />
        <path d="M170 60 L174 64 L170 68 L166 64 Z" fill="#FFD700" />
      </svg>
    </div>
  );
};
