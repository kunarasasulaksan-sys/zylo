/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'ta' | 'en';

export interface ProductVariantColor {
  name: string;      // English name e.g., 'Red'
  nameTa: string;    // Tamil name e.g., 'சிகப்பு'
  colorHex: string;  // e.g., '#FF0000'
  imageBase64?: string; // Optional variant image
}

export interface DynamicCategory {
  id: string;
  nameEn: string;
  nameTa: string;
  icon: string;
  updatedAt?: number;
}

export interface Product {
  id: string;
  name: string;
  nameTa: string;
  description: string;
  descriptionTa: string;
  price: number;
  category: string;
  subcategory?: 'male' | 'female' | 'baby'; // For Dresses only
  room?: string; // Optional room categorization
  sizes?: string[]; // clothing sizes e.g., S, M, L, XL (Dress only)
  colors?: ProductVariantColor[]; // individual specific images for EACH color variant
  images: { [colorName: string]: string | string[] }; // Map of colorName (English) -> Base64 Image or images array
  featured: boolean;
  createdAt: number;
  comboCompatible?: boolean; // New: is it compatible with combo box
  updatedAt?: number;
}

export interface CustomGiftBoxItem {
  productId: string;
  productName: string;
  productNameTa: string;
  price: number;
  color: string;
  size?: string;
  category: string;
  productImage?: string; // New: for preview
}

export interface ComboGiftBox {
  customName: string; // Custom Name written on the box
  wishCardNote: string; // Wish card note text
  boxColor: string; // Hex color for the ribbon / lid customizer
  items: CustomGiftBoxItem[];
  totalPrice: number;
}

export interface CartItem {
  id: string; // Unique for cart (e.g. productId_color_size)
  product: Product;
  selectedColor: string;
  selectedSize?: string;
  quantity: number;
  isGiftBox?: boolean;
  customBoxData?: ComboGiftBox;
}

export interface Order {
  id: string; // Unique order code
  customerName: string;
  phoneNumber: string;
  altPhone?: string;
  email?: string;
  district: string;
  address: string;
  landmark?: string;
  customNote?: string;
  items: Array<{
    productId: string;
    productName: string;
    productNameTa: string;
    price: number;
    color: string;
    size?: string;
    quantity: number;
  }>;
  giftBox?: ComboGiftBox;
  deliveryCharges: number;
  totalAmount: number;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  createdAt: number;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number; // 1-5
  comment: string;
  productId?: string;
  productName?: string;
  productNameTa?: string;
  verified: boolean;
  createdAt: number;
}

export interface WebsiteSettings {
  aboutUs: string;
  aboutUsTa: string;
  contactPhone: string;
  contactWhatsApp: string;
  address: string;
  baseDeliveryCharge: number;
  districtDeliveryCharges: { [districtId: string]: number };
  updatedAt?: number;
}

// Translations structure
export const TRANSLATIONS = {
  ta: {
    appName: "சைலோ ஜீரோ",
    tagline: "உயர்தர இருமொழி மின்-வணிக நிறுவனம்",
    toggleLanguage: "English-க்கு மாற்றுக",
    home: "முகப்பு",
    shop: "கடை",
    comboGiftBox: "இணைப்பு பரிசுப் பெட்டி (3D Combo Box)",
    adminPanel: "நிர்வாகி பகுதி",
    cart: "கூடை",
    aboutUs: "எங்களை பற்றி",
    contactUs: "தொடர்பு கொள்ள",
    currency: "ரூ.",
    allCategories: "அனைத்து பிரிவுகள்",
    categories: {
      dresses: "ஆடைகள் (Dresses)",
      beauty: "அழகு சாதன பொருட்கள் (Beauty Products)",
      organic: "இயற்கை போசாக்குணவுகள் (Organic Foods)"
    },
    subcategories: {
      male: "ஆண்கள்",
      female: "பெண்கள்",
      baby: "குழந்தைகள்"
    },
    size: "அளவு (Size)",
    color: "நிறம் (Color)",
    quantity: "அளவு (Qty)",
    addToCart: "கூடையில் சேர்க்கவும்",
    buyNow: "இப்போதே வாங்குங்கள்",
    featuredProducts: "சிறப்பு தயாரிப்புகள்",
    noProducts: "தயாரிப்புகள் எதுவும் கிடைக்கவில்லை. நிர்வாகி தயாரிப்புகளை பதிவேற்ற வேண்டும்.",
    price: "விலை",
    reviews: "மதிப்புரைகள்",
    addReview: "மதிப்பீடு எழுதுக",
    writeReview: "உங்கள் மதிப்புரையை இங்கே எழுதவும்...",
    rating: "மதிப்பீடு",
    submitReview: "மதிப்புரையை சமர்ப்பி",
    loading: "ஏற்றப்படுகிறது...",
    success: "வெற்றி!",
    error: "பிழை!",
    
    // Combo Box
    comboCustomizer: "3D பரிசுப் பெட்டி வடிவமைப்பு",
    comboDesc: "கீழே உள்ள 3 பிரிவுகளில் இருந்தும் பொருட்களை தேர்ந்தெடுத்து உங்களின் சொந்த கூட்டு பரிசு பெட்டியை வடிவமைக்கவும்! பெட்டியின் மீது உங்கள் பெயரை பொறித்து, வாழ்த்து அட்டையும் எழுதலாம்.",
    boxNamePlaceholder: "பெட்டியின் மேல் எழுத வேண்டிய பெயர் (முழுப்பெயர்)",
    wishCardPlaceholder: "வாழ்த்து அட்டை குறிப்பு (எ.கா: பிறந்தநாள் வாழ்த்துக்கள்!)",
    addItemsToBox: "வடிவமைப்பிற்கு பொருட்களை சேர்க்க",
    selectedItems: "பெட்டியில் உள்ள பொருட்கள்",
    preview3D: "3D முப்பரிமாண அட்டை மற்றும் பெட்டி முன்னோட்டம் (3D Canvas Preview)",
    boxEngraving: "பெட்டி பெயர் பொறித்தல்",
    ribbonColor: "ரிப்பன் நிறம்",
    wishCardNoteText: "வாழ்த்து அட்டை குறிப்பு",
    proceedToCheckoutBox: "பரிசு பெட்டியுடன் செக்அவுட் செய்ய",
    totalSum: "மொத்த தொகை",
    emptyBox: "உங்கள் பரிசுப் பெட்டி காலியாக உள்ளது! பொருட்களை சேர்க்கவும்.",

    // Checkout
    checkoutTitle: "செக்அவுட் விவரங்கள்",
    customerName: "வாடிக்கையாளர் பெயர் *",
    phoneNumber: "கைபேசி எண் *",
    altPhone: "மாற்று கைபேசி எண்",
    emailAddress: "மின்னஞ்சல் முகவரி",
    district: "மாவட்டம் *",
    address: "முழு விநியோக முகவரி *",
    landmark: "அருகிலுள்ள அடையாளக் குறி",
    customNote: "தனிப்பயன் குறிப்பு (விருப்பம்)",
    deliveryCharges: "விநியோக கட்டணம்",
    placeOrder: "ஆர்டரை உறுதிசெய்",
    orderSuccess: "உங்கள் ஆர்டர் வெற்றிகரமாக சமர்ப்பிக்கப்பட்டது!",
    orderCode: "ஆர்டர் குறியீடு",
    downloadInvoice: "இன்வாய்ஸ் (PDF) பதிவிறக்கம்",
    mandatoryFields: "* குறிப்பிடப்பட்ட புலங்கள் கட்டாயமானவை",

    // Admin
    adminTitle: "நிர்வாகி கட்டுப்பாட்டு அறை",
    adminGate: "நிர்வாகி நுழைவு",
    passwordPrompt: "கடவுச்சொல்லை உள்ளிடவும்",
    enterPassword: "கடவுச்சொல்",
    login: "உள்நுழைய",
    invalidPassword: "தவறான கடவுச்சொல்! மீண்டும் முயற்சிக்கவும்.",
    manageProducts: "தயாரிப்புகளை நிர்வகி",
    manageOrders: "ஆர்டர்களை நிர்வகி",
    manageReviews: "மதிப்புரைகளைக் கையாளுங்கள்",
    editSiteDetails: "தள விவரங்களை மாற்று",
    addProduct: "புதிய தயாரிப்பு சேர்",
    editProduct: "தயாரிப்பு திருத்து",
    productNameEn: "தயாரிப்பு பெயர் (ஆங்கிலம்) *",
    productNameTa: "தயாரிப்பு பெயர் (தமிழ்) *",
    descEn: "விளக்கம் (ஆங்கிலம்) *",
    descTa: "விளக்கம் (தமிழ்) *",
    priceRs: "விலை (ரூ.) *",
    colorVariants: "வண்ண மாறுபாடுகள் மற்றும் படங்களை பதிவேற்றவும்",
    colorNameEn: "வண்ண பெயர் (ஆங்கிலம் - எ.கா: Red) *",
    colorNameTa: "வண்ண பெயர் (தமிழ் - எ.கா: சிகப்பு) *",
    colorHex: "வண்ண குறிமுறை (Hex - எ.கா: #FF0000) *",
    uploadImage: "படத்தை பதிவேற்று (Image File) *",
    saveProduct: "தயாரிப்பைச் சேமி",
    deleteProductConfirm: "இந்த தயாரிப்பை நிச்சயமாக நீக்க வேண்டுமா?",
    orderStatus: "ஆர்டர் நிலை",
    pending: "நிலுவையில் உள்ளது",
    shipped: "அனுப்பப்பட்டது",
    delivered: "விநியோகிக்கப்பட்டது",
    cancelled: "ரத்து செய்யப்பட்டது",
    statusUpdated: "ஆர்டர் நிலை மாற்றப்பட்டது!",
    contactInfo: "தொடர்புத் தகவல்",
    aboutUsTextTa: "எங்களைப் பற்றி (தமிழ்)",
    aboutUsTextEn: "எங்களைப் பற்றி (ஆங்கிலம்)",
    whatsappNumber: "வாட்ஸ்அப் எண்",
    saveSettings: "அமைப்புகளைச் சேமி",

    // Chat / WhatsApp
    chatTitle: "உதவி அரட்டை",
    chatWelcome: "வணக்கம்! நாங்கள் உங்களுக்கு எவ்வாறு உதவ முடியும்?",
    chatPlaceholder: "உங்கள் கேள்வியை டைப் செய்யவும்...",
    whatsappHelp: "வாட்ஸ்அப் மூலம் தொடர்பு கொள்ள",
    send: "அனுப்பு",
  },
  en: {
    appName: "ZYLO",
    tagline: "Ultra-Advanced Bilingual E-Commerce Platform",
    toggleLanguage: "தமிழ் பதிப்பிற்கு மாறுக",
    home: "Home",
    shop: "Shop",
    comboGiftBox: "Combo Gift Box (3D Canvas)",
    adminPanel: "Admin Panel",
    cart: "Cart",
    aboutUs: "About Us",
    contactUs: "Contact Us",
    currency: "Rs.",
    allCategories: "All Categories",
    categories: {
      dresses: "Dresses (ஆடைகள்)",
      beauty: "Beauty Products (அழகு சாதனங்கள்)",
      organic: "Organic Foods (இயற்கை உணவுகள்)"
    },
    subcategories: {
      male: "Men",
      female: "Women",
      baby: "Baby / Toddler"
    },
    size: "Size",
    color: "Color",
    quantity: "Qty",
    addToCart: "Add To Cart",
    buyNow: "Buy Now",
    featuredProducts: "Featured Products",
    noProducts: "No products available. Admin must upload products.",
    price: "Price",
    reviews: "Reviews",
    addReview: "Add Review",
    writeReview: "Write your review here...",
    rating: "Rating",
    submitReview: "Submit Review",
    loading: "Loading...",
    success: "Success!",
    error: "Error!",

    // Combo Box
    comboCustomizer: "3D Combo Box Customizer",
    comboDesc: "Create your own tailored gift set by selecting items from our 3 premium categories below! Engrave your name on the box and write a dynamic wish card.",
    boxNamePlaceholder: "Name to engrave on the box (Full Name)",
    wishCardPlaceholder: "Wish Card Note (e.g. Happy Birthday, Anna!)",
    addItemsToBox: "Select items to add to box",
    selectedItems: "Items inside your box",
    preview3D: "3D Card & Box Interactive Preview",
    boxEngraving: "Engraved Name",
    ribbonColor: "Ribbon Color",
    wishCardNoteText: "Wish Card Message",
    proceedToCheckoutBox: "Proceed to Checkout with Box",
    totalSum: "Total Price",
    emptyBox: "Your gift box is empty! Add items below.",

    // Checkout
    checkoutTitle: "Checkout Details",
    customerName: "Customer Name *",
    phoneNumber: "Phone Number *",
    altPhone: "Alternate Phone Number",
    emailAddress: "Email Address",
    district: "District *",
    address: "Full Parcel Delivery Address *",
    landmark: "Nearest Landmark / Spot",
    customNote: "Custom Note (Optional)",
    deliveryCharges: "Delivery Charges",
    placeOrder: "Confirm & Place Order",
    orderSuccess: "Your Order has been Placed Successfully!",
    orderCode: "Order Code",
    downloadInvoice: "Download Invoice (PDF)",
    mandatoryFields: "* Fields marked with asterisks are mandatory",

    // Admin
    adminTitle: "Admin Control Dash",
    adminGate: "Admin Portal Gateway",
    passwordPrompt: "Enter Administrator Access Password",
    enterPassword: "Password",
    login: "Log In",
    invalidPassword: "Incorrect password! Please try again.",
    manageProducts: "Manage Products",
    manageOrders: "Manage Orders",
    manageReviews: "Moderate Reviews",
    editSiteDetails: "Edit Site Details & Banner",
    addProduct: "Add New Product Record",
    editProduct: "Edit Product Record",
    productNameEn: "Product Name (English) *",
    productNameTa: "Product Name (Tamil) *",
    descEn: "Description (English) *",
    descTa: "Description (Tamil) *",
    priceRs: "Price (Rs.) *",
    colorVariants: "Color Variants & Image Upload Cascade",
    colorNameEn: "Color Name (English - e.g. Red) *",
    colorNameTa: "Color Name (Tamil - e.g. சிகப்பு) *",
    colorHex: "Color Hex Value (e.g. #FF0000) *",
    uploadImage: "Upload Variant Image (Base64) *",
    saveProduct: "Save Product",
    deleteProductConfirm: "Are you sure you want to delete this product?",
    orderStatus: "Order Delivery Status",
    pending: "Pending Approval",
    shipped: "Shipped out",
    delivered: "Delivered",
    cancelled: "Cancelled",
    statusUpdated: "Order Status Updated!",
    contactInfo: "Support Contact Numbers",
    aboutUsTextTa: "About Us Narrative (Tamil)",
    aboutUsTextEn: "About Us Narrative (English)",
    whatsappNumber: "WhatsApp Hot Line",
    saveSettings: "Save Web Configuration",

    // Chat / WhatsApp
    chatTitle: "Assisted Store Chat",
    chatWelcome: "Hello! Welcome to ZYLO. How can we help you today?",
    chatPlaceholder: "Type your query here...",
    whatsappHelp: "Get live help on WhatsApp",
    send: "Send",
  }
};

export interface SriLankanDistrict {
  id: string;
  nameEn: string;
  nameTa: string;
  deliveryCharge: number;
}

export const SRI_LANKA_DISTRICTS: SriLankanDistrict[] = [
  { id: 'colombo', nameEn: 'Colombo', nameTa: 'கொழும்பு', deliveryCharge: 350 },
  { id: 'gampaha', nameEn: 'Gampaha', nameTa: 'கம்பஹா', deliveryCharge: 350 },
  { id: 'kalutara', nameEn: 'Kalutara', nameTa: 'களுத்துறை', deliveryCharge: 350 },
  { id: 'kandy', nameEn: 'Kandy', nameTa: 'கண்டி', deliveryCharge: 400 },
  { id: 'matale', nameEn: 'Matale', nameTa: 'மாத்தளை', deliveryCharge: 400 },
  { id: 'nuwara-eliya', nameEn: 'Nuwara Eliya', nameTa: 'நுவரெலியா', deliveryCharge: 400 },
  { id: 'galle', nameEn: 'Galle', nameTa: 'காலி', deliveryCharge: 450 },
  { id: 'matara', nameEn: 'Matara', nameTa: 'மாத்தறை', deliveryCharge: 450 },
  { id: 'hambantota', nameEn: 'Hambantota', nameTa: 'ஹம்பாந்தோட்டை', deliveryCharge: 450 },
  { id: 'jaffna', nameEn: 'Jaffna', nameTa: 'யாழ்ப்பாணம்', deliveryCharge: 550 },
  { id: 'kilinochchi', nameEn: 'Kilinochchi', nameTa: 'கிளிநொச்சி', deliveryCharge: 550 },
  { id: 'mannar', nameEn: 'Mannar', nameTa: 'மன்னார்', deliveryCharge: 550 },
  { id: 'vavuniya', nameEn: 'Vavuniya', nameTa: 'வவுனியா', deliveryCharge: 500 },
  { id: 'mullaitivu', nameEn: 'Mullaitivu', nameTa: 'முல்லைத்தீவு', deliveryCharge: 550 },
  { id: 'batticaloa', nameEn: 'Batticaloa', nameTa: 'மட்டக்களப்பு', deliveryCharge: 500 },
  { id: 'ampara', nameEn: 'Ampara', nameTa: 'அம்பாறை', deliveryCharge: 500 },
  { id: 'trincomalee', nameEn: 'Trincomalee', nameTa: 'திருகோணமலை', deliveryCharge: 500 },
  { id: 'kurunegala', nameEn: 'Kurunegala', nameTa: 'குருநாகல்', deliveryCharge: 400 },
  { id: 'puttalam', nameEn: 'Puttalam', nameTa: 'புத்தளம்', deliveryCharge: 400 },
  { id: 'anuradhapura', nameEn: 'Anuradhapura', nameTa: 'அனுராதபுரம்', deliveryCharge: 450 },
  { id: 'polonnaruwa', nameEn: 'Polonnaruwa', nameTa: 'பொலன்னறுவை', deliveryCharge: 450 },
  { id: 'badulla', nameEn: 'Badulla', nameTa: 'பதுளை', deliveryCharge: 450 },
  { id: 'moneragala', nameEn: 'Moneragala', nameTa: 'மொனராகலை', deliveryCharge: 450 },
  { id: 'ratnapura', nameEn: 'Ratnapura', nameTa: 'இரத்தினபுரி', deliveryCharge: 450 },
  { id: 'kegalle', nameEn: 'Kegalle', nameTa: 'கேகாலை', deliveryCharge: 400 }
];

export function formatWhatsAppPhone(phone: string): string {
  if (!phone) return '';
  // Remove all non-digits:
  let clean = phone.replace(/\D/g, '');
  
  // If starts with 0094, replace with 94
  if (clean.startsWith('0094')) {
    clean = '94' + clean.slice(4);
  }
  
  // If starts with 940 (mixed country code and leading local zero)
  // e.g. 94076542761 -> 9476542761
  if (clean.startsWith('940')) {
    clean = '94' + clean.slice(3);
  }
  
  // If it's a standard Sri Lankan local number starting with 0 (e.g. 0765427361)
  if (clean.startsWith('0') && clean.length === 10) {
    clean = '94' + clean.slice(1);
  }
  
  // If it's 9 digits starting with 7, prepend country code
  if (clean.length === 9 && clean.startsWith('7')) {
    clean = '94' + clean;
  }
  
  return clean;
}

