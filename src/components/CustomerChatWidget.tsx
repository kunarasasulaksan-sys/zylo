/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Language, TRANSLATIONS, formatWhatsAppPhone } from '../types';
import { MessageCircle, X, Send, ArrowRight, MessageSquareCode } from 'lucide-react';

interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: number;
}

interface CustomerChatWidgetProps {
  language: Language;
  whatsappNumber: string;
}

export const CustomerChatWidget: React.FC<CustomerChatWidgetProps> = ({ language, whatsappNumber }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[language];

  // Initialize welcome message
  useEffect(() => {
    setMessages([
      {
        id: 'welcome-msg',
        text: t.chatWelcome,
        sender: 'assistant',
        timestamp: Date.now()
      }
    ]);
  }, [language]);

  // Scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  // Automated smart virtual assistant logic based on product context
  const getAssistantResponse = (userInput: string): string => {
    const input = userInput.toLowerCase();
    
    if (language === 'ta') {
      if (input.includes('dress') || input.includes('ஆடை') || input.includes('புடவை') || input.includes('சாறி') || input.includes('வேஷ்டி')) {
        return "உங்களின் விருப்பத்திற்கு மிக்க நன்றி! எங்களிடம் தூய காஞ்சிபுரம் பட்டு வேஷ்டி, பட்டு சட்டை மற்றும் மணப்பெண் பட்டுப்புடவைகள் உள்ளன. நீங்கள் உங்களின் 3D Combo Crate-இல் இவைகளை சேர்த்து உங்களின் சொந்த பரிசுப் பெட்டிகளை வடிவமைக்கலாம்.";
      }
      if (input.includes('beauty') || input.includes('அழகு') || input.includes('முகப் பொடி') || input.includes('சந்தனம்') || input.includes('சீயக்காய்')) {
        return "எங்களது அழகு சாதன பொருட்கள் 100% இயற்கை முறையில் இரசாயனம் இன்றி தயாரிக்கப்படுபவை. கிழக்கு தொடர்ச்சி மலையிலிருந்து பெறப்பட்ட தூய செஞ்சந்தனப் பொடி மற்றும் மூலிகை ஷாம்புகள் எங்களிடம் உள்ளன!";
      }
      if (input.includes('organic') || input.includes('உணவு') || input.includes('கருப்பட்டி') || input.includes('தேன்') || input.includes('ஆரோக்கியம்')) {
        return "எங்களின் இயற்கை போசாக்குணவுகள் உடலுக்கு மிகுந்த சத்து தரக்கூடியவை. அசல் பனைவெல்லம் (கருப்பட்டி) மற்றும் தூய மலைத்தேன் ஆகியவற்றை உங்களின் 3D பரிசுப் பெட்டியுடன் சேர்த்து வாங்கலாம்.";
      }
      if (input.includes('delivery') || input.includes('அனுப்ப') || input.includes('விநியோகம்') || input.includes('கட்டணம்')) {
        return "அனைத்து மாவட்டங்களுக்கும் பாதுகாப்பான முறையில் பார்சல் மூலமாக பொருட்கள் அனுப்பப்படும். அடிப்படை விநியோகக் கட்டணம் ரூ.150 ஆகும். செக்அவுட் பக்கத்தில் இது தெளிவாகக் காண்பிக்கப்படும்.";
      }
      return "வணக்கம்! சைலோவின் அதிநவீன தளம் பற்றி வேறு ஏதேனும் சந்தேகம் உள்ளதா? அல்லது கூடுதல் உதவிக்கு கீழே உள்ள வாட்ஸ்அப் பட்டனை கிளிக் செய்து எங்களை நேரடியாகத் தொடர்பு கொள்ளலாம்!";
    } else {
      if (input.includes('dress') || input.includes('saree') || input.includes('veshti') || input.includes('clothe') || input.includes('shirt')) {
        return "Great choice! We offer 100% pure handwoven Kanchipuram bride silk sarees, and traditional gold-zari silk veshtis. You can choose size & color directly from the item cards or build them into a 3D combo box.";
      }
      if (input.includes('beauty') || input.includes('cosmetic') || input.includes('sandalwood') || input.includes('skin') || input.includes('shampoo')) {
        return "Our beauty products are 100% herbal & toxin-free. Our pure Red Sandalwood powder works miracles for acne and skin glow, and the herbal Hibiscus shampoo controls hair fall naturally.";
      }
      if (input.includes('organic') || input.includes('food') || input.includes('honey') || input.includes('jaggery') || input.includes('karuppatti')) {
        return "Our natural food products are directly sourced from traditional farms. Traditional Palm Jaggery (Karuppatti) acts as an excellent mineral sweet substitute, and wild mountain-forest honey is rich in antioxidants.";
      }
      if (input.includes('delivery') || input.includes('shipping') || input.includes('charge') || input.includes('post')) {
        return "We ship across Tamil Nadu and all of India. The flat delivery rate is Rs.150 per order, and packages are fully sealed to ensure freshness and safety.";
      }
      return "Thank you! I am here to help. For major customization, bulk ordering, or special requests, please tap the green WhatsApp support panel to speak to our live representative.";
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessageId = `user-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: userMessageId,
      text: inputText,
      sender: 'user',
      timestamp: Date.now()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');

    // Trigger typing lag response
    setTimeout(() => {
      const helperId = `helper-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: helperId,
          text: getAssistantResponse(userMsg.text),
          sender: 'assistant',
          timestamp: Date.now()
        }
      ]);
    }, 850);
  };

  // Pre-formatted WhatsApp text launch action
  const cleanPhone = formatWhatsAppPhone(whatsappNumber);
  const waUrl = `https://wa.me/${cleanPhone || '94765427361'}?text=${encodeURIComponent(
    language === 'ta' 
      ? 'வணக்கம் ZYLO! எனக்கு உங்களது பொருட்கள் மற்றும் 3D பரிசு பெட்டி பற்றி விவரம் தேவை.' 
      : 'Hello ZYLO! I would like to query about your premium products and custom 3D Combo Crate.'
  )}`;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
      
      {/* 1. Floating Chat Console (Open/Closed) */}
      {isOpen && (
        <div id="assist_chat_console" className="w-[340px] sm:w-[380px] h-[480px] bg-white rounded-3xl border-2 border-slate-100 shadow-xl overflow-hidden flex flex-col pointer-events-auto transition-transform duration-300">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-pink-500 p-4 shrink-0 flex items-center justify-between text-white">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-black">Z</div>
              <div>
                <h4 className="font-bold text-sm tracking-tight">{t.chatTitle}</h4>
                <span className="text-[9px] text-pink-100 font-mono flex items-center gap-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  ONLINE ASSISTANT
                </span>
              </div>
            </div>
            <button
              id="close_chat_btn"
              onClick={() => setIsOpen(false)}
              className="p-1 px-2 rounded-full hover:bg-white/15 transition-colors text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Interactive Chat Board */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50 flex flex-col gap-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-red-500 text-white self-end rounded-br-none font-medium'
                    : 'bg-white border border-slate-100 text-slate-700 self-start rounded-bl-none shadow-sm/50'
                }`}
              >
                {m.text}
                <span className="block text-[8px] opacity-70 font-mono text-right mt-1.5">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Form */}
          <form onSubmit={handleSendMessage} className="p-3.5 border-t border-slate-100 bg-white shrink-0 flex gap-2">
            <input
              id="chat_input"
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.chatPlaceholder}
              className="flex-1 px-4 py-2 text-xs border border-slate-200 rounded-full focus:outline-none focus:border-red-400 font-sans"
            />
            <button
              id="send_chat_btn"
              type="submit"
              className="p-2.5 bg-black hover:bg-slate-800 text-white rounded-full transition-colors active:scale-95 shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

      {/* 2. Floating Action FAB Bar (Horizontal Row of Active Buttons) */}
      <div className="flex items-center gap-3 pointer-events-auto">
        
        {/* The green WhatsApp button */}
        <a
          id="whatsapp_floating_fab"
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center gap-2 h-14 px-4 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-xl hover:bg-[#20ba56] transition-all transform active:scale-95 duration-300"
          title={t.whatsappHelp}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current hover:rotate-12 transition-transform" xmlns="http://www.w3.org/2000/svg">
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.266 2.268 3.507 5.28 3.51 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.1 1.455 4.7 1.456 5.304 0 9.619-4.223 9.621-9.414.002-2.514-.974-4.877-2.752-6.658C16.48 2.76 14.122 1.782 11.66 1.782c-4.99 0-9.052 3.976-9.055 8.916-.001 1.63.443 3.22 1.285 4.63l-.946 3.454 3.553-.913z" />
          </svg>
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 text-xs font-bold font-sans tracking-wide whitespace-nowrap">
            {t.whatsappHelp}
          </span>
        </a>

        {/* The Assistant chat opener */}
        <button
          id="chat_floating_fab"
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-lg cursor-pointer transform active:scale-95 transition-all duration-300 ${
            isOpen 
              ? 'bg-slate-900 border-2 border-slate-800' 
              : 'bg-red-500 hover:bg-red-650'
          }`}
          title={t.chatTitle}
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <MessageCircle className="w-6 h-6 animate-pulse" />
          )}
        </button>

      </div>

    </div>
  );
};
