import React, { useState } from 'react';
import { Phone, ClipboardList, Package, Printer, Send } from 'lucide-react';
import QRCode from 'react-qr-code';
import { Order, Language, TRANSLATIONS, formatWhatsAppPhone } from '../types';
import { useStateContext } from '../store/StateContext';
import { motion } from 'motion/react';

interface OrderTrackingProps {
  orders: Order[];
  language: Language;
}

export const OrderTracking: React.FC<OrderTrackingProps> = ({ orders, language }) => {
  const { settings } = useStateContext();
  const [historySearchPhone, setHistorySearchPhone] = useState('');
  const t = TRANSLATIONS[language];
  
  const cleanPhoneForCompare = (phone: string) => {
    if (!phone) return '';
    // Remove all non-numeric characters first
    let cleaned = phone.replace(/\D/g, '');
    // If it starts with 94 (Sri Lanka prefix), remove it
    if (cleaned.startsWith('94')) {
      cleaned = cleaned.substring(2);
    }
    // If it now starts with 0, remove it
    if (cleaned.startsWith('0')) {
      cleaned = cleaned.substring(1);
    }
    return cleaned;
  };

  const supportPhoneClean = formatWhatsAppPhone(settings?.contactWhatsApp || '0765427361');
  const adminSupportLink = `https://wa.me/${supportPhoneClean}?text=${encodeURIComponent("Hello! I need support with my order.")}`;

  const cleanedQuery = cleanPhoneForCompare(historySearchPhone);
  const matchingOrders = cleanedQuery.length >= 5
    ? orders.filter(o => {
        const oPhone = cleanPhoneForCompare(o.phoneNumber);
        const oAlt = o.altPhone ? cleanPhoneForCompare(o.altPhone) : '';
        return oPhone.includes(cleanedQuery) || oAlt.includes(cleanedQuery);
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="bg-white border text-center border-slate-100 rounded-3xl p-6 shadow-sm max-w-xl mx-auto">
        <div className="relative inline-flex items-center w-full">
          <span className="absolute left-4 text-slate-400">
            <Phone className="w-4 h-4" />
          </span>
          <input
            id="history_search_phone_input"
            type="text"
            value={historySearchPhone}
            onChange={(e) => setHistorySearchPhone(e.target.value)}
            placeholder={language === 'ta' ? 'மொபைல் எண் எ.கா: 0765427361...' : 'Enter phone number (e.g. 0765427361)...'}
            className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 hover:bg-slate-100/55 focus:bg-white border-2 border-slate-100 focus:border-red-500 focus:outline-none rounded-xl font-mono tracking-wide transition-all shadow-inner"
          />
        </div>
      </div>

      {cleanedQuery.length >= 5 && (
        <div className="space-y-4">
          {matchingOrders.length === 0 ? (
            <div className="bg-red-50/20 border border-red-100 rounded-3xl p-8 py-10 text-center max-w-xl mx-auto space-y-2">
              <p className="text-red-700 font-extrabold text-sm">❌ {language === 'ta' ? 'ஆர்டர்கள் எதுவும் கண்டறியப்படவில்லை' : 'No Purchase Orders Registered'}</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2 max-w-3xl mx-auto">
                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                  {matchingOrders.length} {language === 'ta' ? 'ஆர்டர்(கள்) கண்டறியப்பட்டது' : 'Result(s) matching request'}
                </span>
              </div>

              {matchingOrders.map((o) => {
                const statusColorMap: { [key: string]: string } = {
                  Draft: 'bg-slate-150 text-slate-700 border-slate-200',
                  Packaging: 'bg-amber-50 text-amber-700 border-amber-200',
                  Shipping: 'bg-blue-50 text-blue-700 border-blue-200',
                  Delivered: 'bg-green-50 text-green-700 border-green-200',
                  Cancelled: 'bg-red-50 text-red-700 border-red-200'
                };

                const cPhoneFormatted = formatWhatsAppPhone(settings?.contactWhatsApp || '0765427361');
                
                const itemsText = o.items.map(it => `- ${language === 'ta' ? it.productNameTa : it.productName} (${it.color}) x ${it.quantity}`).join('\n');
                const boxText = o.giftBox ? `\n🎁 *Custom 3D Crate (${o.giftBox.customName})*` : '';
                const customWaText = `Hello ZYLO Clerk! I am checking status of my package 🛍️\n\n` +
                  `*Order Code:* ${o.id}\n` +
                  `*District:* ${o.district}\n` +
                  `*Grand Total Amount:* ${t.currency} ${o.totalAmount.toLocaleString()}\n` +
                  `*Current status:* ${o.status}\n\n` +
                  `*Contents:*\n${itemsText}${boxText}\n\n` +
                  `Please update me on delivery dispatch. Gracias!`;
                
                const waInquireLink = `https://wa.me/${cPhoneFormatted}?text=${encodeURIComponent(customWaText)}`;

                return (
                  <motion.div
                    key={o.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm max-w-3xl mx-auto space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div>
                        <p className="text-[10px] font-mono font-bold text-slate-400 uppercase">Order ID</p>
                        <p className="font-sans font-black text-slate-900">{o.id}</p>
                      </div>
                      <div className="bg-white p-1 rounded-lg border border-slate-100">
                        <QRCode value={o.id} size={40} />
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${statusColorMap[o.status] || 'bg-slate-100'}`}>
                        {o.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                       <div>
                        <p className="text-slate-400 font-bold">Total Amount</p>
                        <p className="font-bold text-slate-900">{t.currency} {o.totalAmount.toLocaleString()}</p>
                       </div>
                    </div>

                    <a 
                      href={waInquireLink} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs"
                    >
                      <Send className="w-4 h-4" /> Message Support
                    </a>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Support Section */}
      <div className="bg-slate-50 border border-slate-100/50 rounded-3xl p-6 text-center max-w-xl mx-auto space-y-4">
        <p className="text-xs text-slate-500 font-medium">
          {language === 'ta' ? 'உதவி தேவையா? சிக்கல்கள் உள்ளனவா?' : 'Need help with your order?'}
        </p>
        <a 
          href={adminSupportLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 text-slate-800 rounded-xl font-bold text-xs transition-colors"
        >
          <Send className="w-4 h-4 text-emerald-600" /> {language === 'ta' ? 'வாட்ஸ்அப்பில் தொடர்புகொள்ளுங்கள்' : 'Chat via WhatsApp'}
        </a>
      </div>
    </div>
  );
};
