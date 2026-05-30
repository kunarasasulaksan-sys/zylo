import React, { useState } from 'react';
import { Search, Package, Send, ReceiptText } from 'lucide-react';
import QRCode from 'react-qr-code';
import { Order, Language, TRANSLATIONS, formatWhatsAppPhone } from '../types';
import { useStateContext } from '../store/StateContext';
import { motion } from 'motion/react';

interface TrackOrderByIdProps {
  orders: Order[];
  language: Language;
}

export const TrackOrderById: React.FC<TrackOrderByIdProps> = ({ orders, language }) => {
  const { settings } = useStateContext();
  const [orderCode, setOrderCode] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<Order | null>(null);
  const t = TRANSLATIONS[language];

  const handleSearch = () => {
    const found = orders.find(o => o.id === orderCode.trim());
    setSearchedOrder(found || null);
  };

  const cPhoneFormatted = formatWhatsAppPhone(settings?.contactWhatsApp || '0765427361');


  return (
    <div className="space-y-6">
      <div className="bg-white border text-center border-slate-100 rounded-3xl p-6 shadow-sm max-w-xl mx-auto">
        <div className="relative inline-flex items-center w-full">
          <span className="absolute left-4 text-slate-400">
            <Package className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={orderCode}
            onChange={(e) => setOrderCode(e.target.value)}
            placeholder={language === 'ta' ? 'ஆர்டர் குறியீடு (எ.கா: ZYLO-2026-XXXX)...' : 'Enter Order ID (e.g. ZYLO-2026-XXXX)...'}
            className="w-full pl-10 pr-24 py-3 text-sm bg-slate-50 hover:bg-slate-100/55 focus:bg-white border-2 border-slate-100 focus:border-red-500 focus:outline-none rounded-xl font-mono tracking-wide transition-all shadow-inner"
          />
          <button
            onClick={handleSearch}
            className="absolute right-2 px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wide rounded-lg transition-all cursor-pointer"
          >
            {language === 'ta' ? 'தேடுக' : 'Search'}
          </button>
        </div>
      </div>

      {searchedOrder && (
        <motion.div
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm max-w-3xl mx-auto space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Order ID</p>
              <p className="font-sans font-black text-slate-900">{searchedOrder.id}</p>
            </div>
            <div className="bg-white p-1 rounded-lg border border-slate-100">
              <QRCode value={searchedOrder.id} size={40} />
            </div>
          </div>
          
          <div className="text-xs space-y-2">
            <p><b className="text-slate-400">Status:</b> {searchedOrder.status}</p>
            <p><b className="text-slate-400">Total:</b> {t.currency} {searchedOrder.totalAmount.toLocaleString()}</p>
          </div>

          <a 
            href={`https://wa.me/${cPhoneFormatted}?text=${encodeURIComponent(`I checked my order status: ${searchedOrder.id}`)}`} 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs"
          >
            <Send className="w-4 h-4" /> Message Support
          </a>
        </motion.div>
      )}
    </div>
  );
};
