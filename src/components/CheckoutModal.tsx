/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CartItem, Language, TRANSLATIONS, Order, SRI_LANKA_DISTRICTS, formatWhatsAppPhone } from '../types';
import { X, CheckCircle, Receipt, Download, Truck, CreditCard, ShoppingBag, Eye } from 'lucide-react';
import { useStateContext } from '../store/StateContext';

interface CheckoutModalProps {
  language: Language;
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  deliveryCharge: number;
  whatsappNumber?: string;
  onPlaceOrder: (customerData: {
    customerName: string;
    phoneNumber: string;
    altPhone?: string;
    email?: string;
    district: string;
    address: string;
    landmark?: string;
    customNote?: string;
  }, overrideDeliveryCharge?: number) => Promise<Order>;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  language,
  isOpen,
  onClose,
  cart,
  deliveryCharge,
  whatsappNumber = "+94 76 542 7361",
  onPlaceOrder
}) => {
  const { settings } = useStateContext();
  const t = TRANSLATIONS[language];
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields State variables
  const [formData, setFormData] = useState({
    customerName: '',
    phoneNumber: '',
    altPhone: '',
    email: '',
    district: '',
    address: '',
    landmark: '',
    customNote: ''
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: boolean }>({});

  if (!isOpen) return null;

  // Compute Bill Summary values with district specific accurate sri lankan prices
  const totalItemsPrice = cart.reduce((acc, curr) => acc + (curr.product.price * curr.quantity), 0);
  const selectedDistrictObj = SRI_LANKA_DISTRICTS.find(d => d.nameEn === formData.district);
  const currentDeliveryCharge = selectedDistrictObj 
    ? (settings?.districtDeliveryCharges?.[selectedDistrictObj.id] ?? selectedDistrictObj.deliveryCharge) 
    : deliveryCharge;
  const finalBillTotal = totalItemsPrice + currentDeliveryCharge;

  // Inputs Change handler
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: false }));
    }
  };

  // Secure validation
  const validateForm = () => {
    const errors: { [key: string]: boolean } = {};
    if (!formData.customerName.trim()) errors.customerName = true;
    if (!formData.phoneNumber.trim() || formData.phoneNumber.length < 8) errors.phoneNumber = true;
    if (!formData.district.trim()) errors.district = true;
    if (!formData.address.trim() || formData.address.length < 10) errors.address = true;

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      alert(language === 'ta' ? 'தயவுசெய்து கட்டாயப் புலங்களைச் சரியாக நிரப்பவும்!' : 'Please fill all mandatory fields correctly!');
      return;
    }

    setIsSubmitting(true);
    try {
      const order = await onPlaceOrder({
        customerName: formData.customerName,
        phoneNumber: formData.phoneNumber,
        altPhone: formData.altPhone || undefined,
        email: formData.email || undefined,
        district: formData.district,
        address: formData.address,
        landmark: formData.landmark || undefined,
        customNote: formData.customNote || undefined
      }, currentDeliveryCharge);
      setPlacedOrder(order);
    } catch (err) {
      alert(language === 'ta' ? 'ஆர்டர் சமர்ப்பிப்பதில் தோல்வி!' : 'Failed to place order! Try again.');
      console.warn(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Invoice Printing Handler triggering PDF layouts
  const handlePrintInvoice = () => {
    console.log("Invoice data placedOrder:", placedOrder);
    window.print();
  };

  // Pre-formatted WhatsApp text launch action for Invoice dispatch
  let cleanPhone = formatWhatsAppPhone(whatsappNumber || '94765427361');
  
  const itemsText = placedOrder 
    ? placedOrder.items.map(it => `- ${language === 'ta' ? it.productNameTa : it.productName} (${it.color}) x ${it.quantity} (${t.currency} ${(it.price * it.quantity).toLocaleString()})`).join('\n') 
    : '';
  
  const boxText = (placedOrder && placedOrder.giftBox) 
    ? `\n🎁 *Custom 3D Gift Box (${placedOrder.giftBox.customName})* (${t.currency} ${placedOrder.giftBox.totalPrice.toLocaleString()})\n` 
    : '';

  const waInvoiceUrl = placedOrder 
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        `Hello ZYLO Admin! I just placed a premium order 🛍️\n\n` +
        `*Order Code (Invoice):* ${placedOrder.id}\n` +
        `*Customer Name:* ${placedOrder.customerName}\n` +
        `*Phone Number:* ${placedOrder.phoneNumber}\n` +
        `*District:* ${placedOrder.district}\n` +
        `*Delivery Address:* ${placedOrder.address}\n\n` +
        `*Selected Items:*\n${itemsText}` +
        `${boxText}\n` +
        `*Delivery Charge:* ${t.currency} ${placedOrder.deliveryCharges.toLocaleString()}\n` +
        `*Grand Total Amount:* ${t.currency} ${placedOrder.totalAmount.toLocaleString()}\n\n` +
        `Kindly register this order for packaging and delivery. Thank you!`
      )}` 
    : '';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div id="checkout_modal_container" className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-100 px-6 py-5 shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-2.5 text-slate-900">
            <Receipt className="w-5.5 h-5.5 text-red-500" />
            <h2 className="font-sans font-black text-xl tracking-tight">
              {placedOrder ? t.orderSuccess : t.checkoutTitle}
            </h2>
          </div>
          <button
            id="close_checkout_modal_btn"
            onClick={() => {
              setPlacedOrder(null);
              onClose();
            }}
            className="p-1 px-2 text-xs font-bold text-slate-500 hover:text-black border border-slate-200 hover:border-slate-350 rounded-full transition-colors active:scale-95"
          >
            {t.shipped === 'status_shipped' ? 'மூடவும்' : 'CLOSE'}
          </button>
        </div>

        {/* Dynamic content rendering depending on Placed status */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          
          {!placedOrder ? (
            
            // --- VIEW A: SECURE CHECKOUT FORM ---
            <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 md:grid-cols-5 gap-8">
              
              {/* Left Column: Input values */}
              <div className="md:col-span-3 space-y-6">
                
                <p className="text-xs text-red-500 font-semibold font-mono tracking-wide">
                  {t.mandatoryFields}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Customer Name */}
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                      {t.customerName}
                    </label>
                    <input
                      id="checkout_name_input"
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 text-xs border rounded-xl focus:outline-none focus:border-red-400 font-sans ${
                        formErrors.customerName ? 'border-red-500 bg-red-50/50' : 'border-slate-200'
                      }`}
                      placeholder={language === 'ta' ? 'எ.கா: சுந்தரம் ரமேஷ்' : 'e.g. Ramesh Kumar'}
                    />
                  </div>

                  {/* Phone Num */}
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                      {t.phoneNumber}
                    </label>
                    <input
                      id="checkout_phone_input"
                      type="tel"
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={handleInputChange}
                      className={`w-full px-4 py-3 text-xs border rounded-xl focus:outline-none focus:border-red-400 font-sans ${
                        formErrors.phoneNumber ? 'border-red-500 bg-red-50/50' : 'border-slate-200'
                      }`}
                      placeholder="e.g. +91 9443210123"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Alt Phone (Optional) */}
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                      {t.altPhone}
                    </label>
                    <input
                      id="checkout_alt_phone_input"
                      type="tel"
                      name="altPhone"
                      value={formData.altPhone}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-red-400 font-sans"
                      placeholder="e.g. +91 9444123456"
                    />
                  </div>

                  {/* Email Address */}
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                      {t.emailAddress}
                    </label>
                    <input
                      id="checkout_email_input"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-red-400 font-sans"
                      placeholder="e.g. ramesh@gmail.com"
                    />
                  </div>
                </div>

                {/* District dropdown selector */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                    {t.district}
                  </label>
                  <select
                    id="checkout_district_select"
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 text-xs border rounded-xl bg-white focus:outline-none focus:border-red-400 font-sans ${
                      formErrors.district ? 'border-red-500 bg-red-50/50' : 'border-slate-200'
                    }`}
                  >
                    <option value="">{language === 'ta' ? '-- மாவட்டத்தைத் தேர்வு செய்யவும் --' : '-- Choose District --'}</option>
                    {SRI_LANKA_DISTRICTS.map((dst) => (
                      <option key={dst.id} value={dst.nameEn}>
                        {dst.nameEn} ({dst.nameTa}) - {t.currency} {settings?.districtDeliveryCharges?.[dst.id] ?? dst.deliveryCharge} Delivery
                      </option>
                    ))}
                  </select>
                </div>

                {/* Delivery Address */}
                <div>
                  <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                    {t.address}
                  </label>
                  <textarea
                    id="checkout_address_input"
                    name="address"
                    rows={3}
                    value={formData.address}
                    onChange={handleInputChange}
                    className={`w-full px-4 py-3 text-xs border rounded-xl focus:outline-none focus:border-red-400 font-sans resize-none ${
                      formErrors.address ? 'border-red-500 bg-red-50/50' : 'border-slate-200'
                    }`}
                    placeholder={language === 'ta' ? 'கதவு எண், தெரு பெயர், ஊர் பெயர், பின்கோடு...' : 'Door No., Street Name, Village/City, Post Code...'}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nearest Landmark */}
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                      {t.landmark}
                    </label>
                    <input
                      id="checkout_landmark_input"
                      type="text"
                      name="landmark"
                      value={formData.landmark}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-red-400 font-sans"
                      placeholder={language === 'ta' ? 'எ.கா: அரசு பள்ளி அருகில்' : 'e.g. Near Govt High School'}
                    />
                  </div>

                  {/* Custom Note */}
                  <div>
                    <label className="text-[10px] uppercase font-bold font-mono text-slate-400 block mb-1.5">
                      {t.customNote}
                    </label>
                    <input
                      id="checkout_note_input"
                      type="text"
                      name="customNote"
                      value={formData.customNote}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-red-400 font-sans"
                      placeholder={language === 'ta' ? 'எ.கா: மாலையில் டெலிவரி செய்யவும்' : 'e.g. Deliver in the evening'}
                    />
                  </div>
                </div>

              </div>

              {/* Right Column: Order Bill details */}
              <div className="md:col-span-2 bg-slate-50 border border-slate-100 rounded-2xl p-6 flex flex-col justify-between h-fit self-start">
                
                <div>
                  <h3 className="font-sans font-extrabold text-sm text-slate-800 uppercase tracking-widest block mb-4 border-b border-slate-100 pb-2">
                    {t.selectedItems}
                  </h3>

                  {/* Cart items list */}
                  <div className="space-y-4 max-h-[220px] overflow-y-auto mb-6 pr-1">
                    {cart.map((item) => (
                      <div key={item.id} className="flex gap-3 text-xs border-b border-dashed border-slate-200 pb-2.5">
                        <div className="w-8 h-8 rounded-lg bg-red-100 flex items-center justify-center shrink-0">
                          <span className="text-lg">👗</span>
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <h4 className="font-bold text-slate-800 line-clamp-1">
                            {language === 'ta' ? item.product.nameTa : item.product.name}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {item.selectedColor} • {item.selectedSize || 'Standard'} x {item.quantity}
                          </span>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="font-bold font-mono">
                            {t.currency} {(item.product.price * item.quantity).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Receipt breakdown calculations */}
                  <div className="space-y-3 font-mono text-xs border-t border-slate-200 pt-4 leading-relaxed">
                    <div className="flex justify-between text-slate-500">
                      <span>Subtotal:</span>
                      <span>{t.currency} {totalItemsPrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-slate-500">
                      <span>{t.deliveryCharges}:</span>
                      <span>{t.currency} {currentDeliveryCharge.toLocaleString()}</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-slate-900 border-t border-slate-200 pt-3 mt-1 font-sans">
                      <span className="font-black text-sm">{t.totalSum}:</span>
                      <span className="font-black font-mono text-base text-red-600">
                        {t.currency} {finalBillTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 space-y-4">
                  {/* Secure delivery text badge */}
                  <div className="flex items-start gap-2 text-xs bg-red-50 text-red-700/80 p-3 rounded-2xl">
                    <Truck className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">COD (Cash on Delivery)</p>
                      <p className="text-[10px] leading-snug mt-0.5">
                        {language === 'ta' ? 'விநியோகத்தின் போது பணமாக செலுத்தலாம். பாதுகாப்பானது!' : 'Pay in cash when parcel reaches your doorstep!'}
                      </p>
                    </div>
                  </div>

                  <button
                    id="submit_checkout_btn"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 bg-red-600 hover:bg-red-700 disabled:bg-slate-450 text-white rounded-2xl flex items-center justify-center gap-2 font-bold transition-all duration-300 shadow-md shadow-red-500/20 text-xs tracking-wider"
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    {isSubmitting ? t.loading : t.placeOrder}
                  </button>
                </div>

              </div>

            </form>

          ) : (

            // --- VIEW B: POST SUCCESS INVOICE RECEIPT BOARD ---
            <div id="print_area" className="flex flex-col items-center max-w-xl mx-auto py-4">
              
              <div className="w-20 h-20 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-green-500/10 mb-6 shrink-0 transform scale-110">
                <CheckCircle className="w-12 h-12" />
              </div>

              <h3 className="font-sans font-black text-2xl text-slate-900 text-center mb-1">
                {t.orderSuccess}
              </h3>
              <p className="text-slate-500 text-xs font-mono text-center mb-8">
                {t.orderCode}: <span className="font-extrabold text-red-600 text-sm bg-red-50 border border-red-100/50 px-2.5 py-1 rounded-md">{placedOrder.id}</span>
              </p>

              {/* Printable Cash Register Invoice */}
              <div className="w-full bg-slate-50 border border-slate-200 rounded-3xl p-6 shadow-sm/50 print:bg-white print:border-none print:shadow-none mb-8 leading-relaxed">
                
                <div className="text-center pb-4 border-b border-dashed border-slate-350">
                  <h4 className="font-sans font-black text-lg text-slate-900">ZYLO E-COMMERCE CO.</h4>
                  <span className="text-[9px] text-slate-400 font-mono tracking-widest uppercase mt-0.5 block">{t.tagline}</span>
                  <span className="text-[10px] text-slate-600 font-mono block mt-1.5">{new Date(placedOrder.createdAt).toLocaleString()}</span>
                </div>

                {/* Patient / customer info */}
                <div className="py-4 border-b border-dashed border-slate-250 text-xs font-sans space-y-2">
                  <p><b className="text-slate-500">{t.customerName}:</b> <span className="float-right text-slate-800 font-bold">{placedOrder.customerName}</span></p>
                  <p><b className="text-slate-500">{t.phoneNumber}:</b> <span className="float-right font-mono font-bold">{placedOrder.phoneNumber}</span></p>
                  <p><b className="text-slate-500">{t.district}:</b> <span className="float-right text-slate-800">{placedOrder.district}</span></p>
                  <p className="leading-snug pt-1"><b className="text-slate-500 block mb-0.5">{t.address}:</b> <span className="text-slate-800">{placedOrder.address}</span></p>
                </div>

                {/* Items purchases listing */}
                <div className="py-4 border-b border-dashed border-slate-250 text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-3">LIST OF PURCHASED GOODS</span>
                  
                  <div className="space-y-3">
                    {placedOrder.items.map((it, idx) => (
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

                    {placedOrder.giftBox && (
                      <div className="flex justify-between gap-4 font-mono border-t border-slate-100 pt-3">
                        <span className="flex-1 text-slate-700 font-bold text-pink-600">
                          🎁 Custom 3D Gift Box ({placedOrder.giftBox.customName})
                          <small className="block text-[10px] text-slate-400">{placedOrder.giftBox.items.length} items packed nicely</small>
                        </span>
                        <span className="font-bold text-slate-900 shrink-0">
                          {t.currency} {placedOrder.giftBox.totalPrice.toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>

                </div>

                {/* Delivery & Fees calculations */}
                <div className="pt-4 text-xs space-y-2.5 leading-relaxed">
                  <p className="font-mono text-slate-500">Subtotal: <span className="float-right text-slate-800 font-bold">{t.currency} {(placedOrder.totalAmount - placedOrder.deliveryCharges).toLocaleString()}</span></p>
                  <p className="font-mono text-slate-500">{t.deliveryCharges}: <span className="float-right text-slate-800 font-bold">{t.currency} {placedOrder.deliveryCharges.toLocaleString()}</span></p>
                  
                  <div className="border-t border-slate-250 border-dashed pt-3 mt-1 font-sans flex justify-between items-center text-slate-900">
                    <span className="font-black text-sm uppercase">CASH RECEIPT TOTAL:</span>
                    <span className="font-black font-mono text-base text-red-600">{t.currency} {placedOrder.totalAmount.toLocaleString()}</span>
                  </div>
                </div>

                {/* Footer seal barcode emulation */}
                <div className="mt-6 pt-4 border-t border-dashed border-slate-250 text-center text-xs text-slate-400 font-mono">
                  <p className="tracking-wide text-[9px]">ZYLO COD GATEWAY SECURED</p>
                  <div className="w-full h-8 bg-slate-200 mt-2 rounded flex items-center justify-center font-bold tracking-widest text-slate-500 overflow-hidden line-clamp-1 text-[11px]">
                    ||||||| | ||||| |||| || {placedOrder.id} ||||| ||
                  </div>
                  <p className="mt-3 text-[9px]">{language === 'ta' ? 'வருகைக்கு நன்றி! மீண்டும் வருக!' : 'Thank you for shopping with us!'}</p>
                </div>

              </div>

              {/* PRINT AND CLOSE OPERATIONS BAR */}
              <div className="flex flex-col sm:flex-row gap-3 w-full shrink-0">
                <button
                  id="print_invoice_btn"
                  onClick={handlePrintInvoice}
                  className="flex-1 py-4 bg-slate-900 hover:bg-slate-850 text-white rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  {language === 'ta' ? 'விலைப்பட்டியல் பதிவிறக்கம் / அச்சிடுக' : 'Download Invoice / Print'}
                </button>
                
                {waInvoiceUrl && (
                  <a
                    id="send_invoice_whatsapp_btn"
                    href={waInvoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all duration-300 shadow-sm hover:shadow-md text-center no-underline cursor-pointer"
                  >
                    <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
                      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.457L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8 1.45 5.356 0 9.713-4.359 9.716-9.719.002-2.597-1.005-5.038-2.837-6.871-1.833-1.83-4.275-2.838-6.878-2.84-5.36 0-9.721 4.357-9.724 9.716-.002 1.83.483 3.61 1.401 5.172l-.991 3.623 3.713-.973zm11.373-6.495c-.31-.156-1.834-.905-2.11-.1-.277.1-.476.712-.584.837-.107.124-.216.14-.526-.015-.309-.156-1.305-.48-2.483-1.533-.918-.819-1.537-1.83-1.717-2.139-.18-.31-.02-.477.135-.632.14-.139.31-.361.464-.543.153-.182.205-.31.309-.516.103-.206.052-.387-.025-.543-.078-.156-.713-1.718-.978-2.355-.258-.62-.519-.535-.712-.545-.184-.01-.397-.012-.61-.012-.213 0-.559.08-8.5.885-.292.305-.733.916-.733 2.234 0 1.26.918 2.478 1.042 2.643.125.165 1.8 2.748 4.364 3.854.61.263 1.085.42 1.457.538.614.196 1.173.168 1.615.102.493-.073 1.834-.75 2.09-1.474.258-.724.258-1.344.181-1.474-.077-.13-.284-.21-.593-.365z"/>
                    </svg>
                    {language === 'ta' ? 'வாட்ஸ்அப் மூலம் அனுப்பவும்' : 'Send Invoice to WhatsApp'}
                  </a>
                )}

                <button
                  id="finish_invoice_close_btn"
                  onClick={() => {
                    setPlacedOrder(null);
                    onClose();
                  }}
                  className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all duration-300 cursor-pointer shadow-sm hover:shadow-md"
                >
                  {language === 'ta' ? 'அகற்று (Finish)' : 'Close Window'}
                </button>
              </div>

            </div>

          )}

        </div>

      </div>
    </div>
  );
};
