import { CategorySlug, Order, Product, StudentProfile } from '../types/store';
import { STITCH_IMAGES } from './images';
import { TECH_CATALOG } from './catalog/techCatalog';
import { FASHION_LIVING_CATALOG } from './catalog/fashionLivingCatalog';
import { CAMPUS_CATALOG } from './catalog/campusCatalog';

export { STITCH_IMAGES };

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  nameUr: string;
  icon: string;
  description: string;
  leadProductImage: string;
  subCategories: string[];
}

export const CATEGORIES: CategoryMeta[] = [
  {
    slug: 'all',
    name: 'All Categories',
    nameUr: 'تمام اقسام',
    icon: 'bolt',
    description: 'Verified Pakistani & international products with Cash on Delivery nationwide.',
    leadProductImage: STITCH_IMAGES.heroCampus,
    subCategories: [],
  },
  {
    slug: 'electronics',
    name: 'Electronics',
    nameUr: 'الیکٹرانکس',
    icon: 'memory',
    description: 'GaN chargers, router UPS backups, NVMe SSDs, USB-C hubs, and smart projectors.',
    leadProductImage: STITCH_IMAGES.prodPowerbank,
    subCategories: [
      'Power & Charging',
      'Storage & Drives',
      'Hubs & Adapters',
      'Networking',
      'Cameras & Lighting',
      'Smart Home Tech',
    ],
  },
  {
    slug: 'mobile-phones',
    name: 'Mobile Phones',
    nameUr: 'موبائل فونز',
    icon: 'smartphone',
    description: 'Official PTA-approved 5G & student smartphones from Samsung, Xiaomi, Apple, and Infinix.',
    leadProductImage: STITCH_IMAGES.catSmartphone,
    subCategories: ['5G Smartphones', 'Mid-Range Phones', 'Budget Phones', 'Flagship Phones'],
  },
  {
    slug: 'laptops',
    name: 'Laptops & Computers',
    nameUr: 'لیپ ٹاپ اور کمپیوٹر',
    icon: 'laptop_mac',
    description: 'MacBooks, engineering RTX laptops, ultrabooks, and IPS monitors.',
    leadProductImage: STITCH_IMAGES.catLaptop,
    subCategories: ['Ultrabooks', 'Student Laptops', 'Gaming & Engineering', 'Monitors & Desktops'],
  },
  {
    slug: 'headphones',
    name: 'Headphones & Earbuds',
    nameUr: 'ہیڈ فون اور ایئربڈز',
    icon: 'headphones',
    description: 'Active noise-cancelling TWS earbuds and over-ear headsets from Audionic, Ronin, Sony & Anker.',
    leadProductImage: STITCH_IMAGES.prodEarbuds,
    subCategories: [
      'ANC Earbuds',
      'True Wireless',
      'Over-Ear Headphones',
      'Gaming Headsets',
      'Neckbands',
      'Wired Audio',
    ],
  },
  {
    slug: 'smart-watches',
    name: 'Smart Watches',
    nameUr: 'اسمارٹ واچز',
    icon: 'watch',
    description: 'AMOLED calling watches & GPS fitness trackers from Zero Lifestyle, Amazfit, Samsung & Apple.',
    leadProductImage: STITCH_IMAGES.catSmartwatch,
    subCategories: ['AMOLED Smart Watches', 'Fitness & GPS Watches', 'Luxury Smart Watches', 'WearOS & Apple Watch', 'Rugged Smart Watches'],
  },
  {
    slug: 'gaming',
    name: 'Gaming Accessories',
    nameUr: 'گیمنگ ایکسیسریز',
    icon: 'sports_esports',
    description: 'Mechanical keyboards, esports mice, controllers, cooling pads, and XXL desk mats.',
    leadProductImage: STITCH_IMAGES.prodKeyboard,
    subCategories: ['Gaming Keyboards', 'Gaming Mice', 'Gaming Headsets', 'Controllers & Pads', 'Cooling & Desk Gear'],
  },
  {
    slug: 'bags',
    name: 'Backpacks & School Bags',
    nameUr: 'بیک پیک اور بیگز',
    icon: 'backpack',
    description: 'Laptop backpacks, school bags, travel packs, anti-theft, and waterproof rolltop bags.',
    leadProductImage: STITCH_IMAGES.prodBackpack,
    subCategories: ['Laptop Backpack', 'School Bag', 'Travel Backpack', 'Anti-Theft Bag', 'Waterproof Bag'],
  },
  {
    slug: 'clothing',
    name: 'Clothing & Fashion',
    nameUr: 'ملبوسات اور فیشن',
    icon: 'checkroom',
    description: 'Faisalabad cotton hoodies, kurtas, cargos, denim, and outerwear from local favorites.',
    leadProductImage: STITCH_IMAGES.prodHoodie,
    subCategories: ['Hoodies & Sweatshirts', 'T-Shirts & Polos', 'Jeans & Trousers', 'Eastern & Kurtas', 'Jackets & Outerwear'],
  },
  {
    slug: 'shoes',
    name: 'Shoes & Sneakers',
    nameUr: 'جوتے اور اسنیکرز',
    icon: 'footprint',
    description: 'Campus runners, court sneakers, loafers, and slides from Ndure, Servis, Bata, Nike & Adidas.',
    leadProductImage: STITCH_IMAGES.catSneakers,
    subCategories: ['Running & Walking', 'Casual Sneakers', 'Formal & Loafers', 'Slides & Sandals'],
  },
  {
    slug: 'beauty',
    name: 'Beauty & Skincare',
    nameUr: 'بیوٹی اور اسکن کیئر',
    icon: 'spa',
    description: 'Dermatologist-loved cleansers, SPF sunscreens, and serums from Jenpharm, Conatural & CeraVe.',
    leadProductImage: STITCH_IMAGES.catBeauty,
    subCategories: ['Moisturizers & Serums', 'Sunscreens', 'Cleansers & Wash', 'Hair & Body Care'],
  },
  {
    slug: 'stationery',
    name: 'Stationery & Books',
    nameUr: 'اسٹیشنری اور کتب',
    icon: 'edit_note',
    description: 'Registers, Casio calculators, Dollar pointers, drafting kits, and bestselling books.',
    leadProductImage: STITCH_IMAGES.prodNotebook,
    subCategories: ['Notebooks & Planners', 'Pens & Fineliners', 'Calculators & Drafting', 'Books & Guides'],
  },
  {
    slug: 'home-living',
    name: 'Home & Living',
    nameUr: 'ہوم اینڈ لیونگ',
    icon: 'chair',
    description: '300TC bedsheets, comforters, stoneware mugs, blackout curtains, and room organizers.',
    leadProductImage: STITCH_IMAGES.catHomeLiving,
    subCategories: ['Bedding & Cushions', 'Decor & Lighting', 'Kitchen & Dining', 'Storage & Organization', 'Home Appliances'],
  },
  {
    slug: 'hostel',
    name: 'Hostel Essentials',
    nameUr: 'ہاسٹل کا سامان',
    icon: 'light',
    description: 'Rechargeable lamps, electric kettles, folding bed tables, surge boards, and dorm care.',
    leadProductImage: STITCH_IMAGES.hostelKettle,
    subCategories: ['Study Lamps', 'Drinkware & Kettles', 'Power & Surge', 'Dorm Furniture & Care'],
  },
  {
    slug: 'sports',
    name: 'Sports & Fitness',
    nameUr: 'کھیل اور فٹنس',
    icon: 'fitness_center',
    description: 'Sialkot cricket bats, footballs, Yonex badminton sets, dumbbells, and gym shakers.',
    leadProductImage: STITCH_IMAGES.bagWeekender,
    subCategories: ['Cricket & Team Sports', 'Racket Sports', 'Gym & Home Workout', 'Hydration & Gear'],
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    nameUr: 'ایکسیسریز',
    icon: 'devices_other',
    description: 'RFID leather wallets, UV400 sunglasses, laptop stands, 100W cables, and everyday carry.',
    leadProductImage: STITCH_IMAGES.techLaptopStand,
    subCategories: ['Tech & Desk Accessories', 'Wallets & Belts', 'Eyewear', 'Cables & Cases', 'Everyday Carry'],
  },
];

export interface BrandShowcase {
  name: string;
  origin: string;
  specialty: string;
}

export const POPULAR_BRANDS: BrandShowcase[] = [
  { name: 'Samsung', origin: 'Global · PTA Official', specialty: 'Phones & Monitors' },
  { name: 'Apple', origin: 'Global · Mercantile PK', specialty: 'MacBooks & iPhones' },
  { name: 'Audionic', origin: 'Pakistan #1 Audio', specialty: 'ANC Earbuds' },
  { name: 'Zero Lifestyle', origin: 'Karachi · Wearables', specialty: 'AMOLED Watches' },
  { name: 'Ronin', origin: 'Pakistan Tech', specialty: 'Audio & Smartwatches' },
  { name: 'Outfitters', origin: 'Lahore Fashion', specialty: 'Hoodies & Streetwear' },
  { name: 'Khaadi', origin: 'Karachi · Apparel', specialty: 'Kurtas & Shawls' },
  { name: 'Ndure', origin: 'Pakistan Footwear', specialty: 'Campus Sneakers' },
  { name: 'Jenpharm', origin: 'Pakistani Derma', specialty: 'Skincare & SPF' },
  { name: 'Lenovo', origin: 'Global Computing', specialty: 'IdeaPad & LOQ Laptops' },
  { name: 'Casio', origin: 'Japan · Exam Approved', specialty: 'Calculators & G-Shock' },
  { name: 'CA Sports', origin: 'Sialkot Heritage', specialty: 'Cricket & Fitness' },
];

export const PAKISTANI_UNIVERSITIES = [
  'NUST — Islamabad (H-12)',
  'LUMS — Lahore (DHA)',
  'FAST-NUCES — Lahore',
  'FAST-NUCES — Islamabad',
  'UET — Lahore',
  'IBA — Karachi (Main Campus)',
  'GIKI — Topi, Swabi',
  'COMSATS — Islamabad',
  'Punjab University — Lahore',
  'Karachi University — Karachi',
  'Bahria University — Islamabad',
  'Air University — Islamabad',
];

export const PAKISTANI_CITIES = [
  { name: 'Lahore', courierEta: '1–2 Days (Same-Day Dispatch)' },
  { name: 'Islamabad', courierEta: '1–2 Days (TCS Express)' },
  { name: 'Rawalpindi', courierEta: '1–2 Days (TCS Express)' },
  { name: 'Karachi', courierEta: '2–3 Days (TCS / Leopards Air)' },
  { name: 'Peshawar', courierEta: '2–3 Days (Leopards / Trax)' },
  { name: 'Faisalabad', courierEta: '2 Days (TCS / Leopards)' },
  { name: 'Multan', courierEta: '2–3 Days (Trax / TCS)' },
  { name: 'Swabi / Topi', courierEta: '2–3 Days (TCS Campus Drop)' },
];

export const INITIAL_PRODUCTS: Product[] = [
  ...TECH_CATALOG,
  ...FASHION_LIVING_CATALOG,
  ...CAMPUS_CATALOG,
];

export function getFrequentlyBoughtTogether(product: Product, catalog: Product[]): Product[] {
  const pairMap: Record<Exclude<CategorySlug, 'all'>, Exclude<CategorySlug, 'all'>[]> = {
    'mobile-phones': ['headphones', 'accessories'],
    laptops: ['bags', 'accessories'],
    electronics: ['accessories', 'hostel'],
    headphones: ['electronics', 'accessories'],
    'smart-watches': ['accessories', 'headphones'],
    gaming: ['laptops', 'headphones'],
    bags: ['hostel', 'stationery'],
    clothing: ['shoes', 'accessories'],
    shoes: ['clothing', 'sports'],
    beauty: ['home-living', 'accessories'],
    stationery: ['bags', 'hostel'],
    'home-living': ['hostel', 'beauty'],
    hostel: ['stationery', 'home-living'],
    sports: ['shoes', 'hostel'],
    accessories: ['electronics', 'bags'],
  };
  const targetCategories = pairMap[product.category] || ['accessories', 'hostel'];
  const picks: Product[] = [];
  for (const cat of targetCategories) {
    const match = catalog.find(
      (p) => p.category === cat && p.id !== product.id && p.stock > 0 && p.pricePkr <= 15000
    );
    if (match) picks.push(match);
  }
  return picks;
}

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1',
    trackingCode: 'PK-2026-8419',
    createdAt: '2026-11-30 14:20',
    customerName: 'Ayesha Khan',
    phone: '0301-5548921',
    university: 'NUST — Islamabad (H-12)',
    city: 'Islamabad',
    address: 'Fatima Jinnah Hostel, Room 214, NUST Sector H-12',
    courier: 'TCS',
    paymentMethod: 'COD',
    status: 'Out for Delivery',
    subtotalPkr: 5400,
    discountPkr: 1080,
    shippingPkr: 0,
    totalPkr: 4320,
    codCollected: false,
    riderName: 'Kamran Bhatti',
    riderPhone: '0333-9124408',
    estimatedDelivery: 'Today by 6:00 PM',
    items: [
      {
        productId: 'prod-backpack-15',
        name: 'Campus Laptop Backpack 15.6"',
        variant: 'Forest Olive',
        pricePkr: 3250,
        quantity: 1,
        image: STITCH_IMAGES.prodBackpack,
      },
      {
        productId: 'prod-study-lamp',
        name: 'Foldable LED Study Desk Lamp (4000mAh Backup)',
        variant: 'Pearl White',
        pricePkr: 2150,
        quantity: 1,
        image: STITCH_IMAGES.prodLamp,
      },
    ],
  },
  {
    id: 'ord-2',
    trackingCode: 'PK-2026-8392',
    createdAt: '2026-11-28 10:05',
    customerName: 'Hamza Tariq',
    phone: '0321-4490123',
    university: 'LUMS — Lahore (DHA)',
    city: 'Lahore',
    address: 'M-2 Hostel, Room 108, LUMS DHA Phase 5',
    courier: 'Leopards',
    paymentMethod: 'COD',
    status: 'Delivered',
    subtotalPkr: 4490,
    discountPkr: 898,
    shippingPkr: 0,
    totalPkr: 3592,
    codCollected: true,
    riderName: 'Sajid Mehmood',
    riderPhone: '0345-7782210',
    estimatedDelivery: 'Delivered 29 Nov',
    items: [
      {
        productId: 'prod-earbuds-anc',
        name: 'Pro Buds ANC Wireless Earbuds',
        variant: 'Matte Sage',
        pricePkr: 4490,
        quantity: 1,
        image: STITCH_IMAGES.prodEarbuds,
      },
    ],
  },
  {
    id: 'ord-3',
    trackingCode: 'PK-2026-8450',
    createdAt: '2026-12-01 18:45',
    customerName: 'Zainab Tariq',
    phone: '0312-8831044',
    university: 'IBA — Karachi (Main Campus)',
    city: 'Karachi',
    address: 'Staff Town Gate 2, University Road, Karachi',
    courier: 'Trax',
    paymentMethod: 'COD',
    status: 'Dispatched',
    subtotalPkr: 7850,
    discountPkr: 1570,
    shippingPkr: 0,
    totalPkr: 6280,
    codCollected: false,
    riderName: 'Fahad Qazi',
    riderPhone: '0300-2918842',
    estimatedDelivery: 'Tomorrow, 1:00 PM – 5:00 PM',
    items: [
      {
        productId: 'prod-mech-keyboard',
        name: 'Mechanical Keyboard 75% Tri-Mode Wireless',
        variant: 'Tactile Brown',
        pricePkr: 7850,
        quantity: 1,
        image: STITCH_IMAGES.prodKeyboard,
      },
    ],
  },
];

export const DEFAULT_USER: StudentProfile = {
  name: 'Ayesha Khan',
  email: 'ayesha.khan@seecs.nust.edu.pk',
  phone: '0301-5548921',
  university: 'NUST — Islamabad (H-12)',
  department: 'BS Computer Science — Fall 2024',
  city: 'Islamabad',
  hostelAddress: 'Fatima Jinnah Hostel, Room 214, NUST H-12',
  verifiedStudent: true,
  role: 'student',
  avatar: STITCH_IMAGES.avatarStudent,
};

export const I18N_DICT = {
  en: {
    promo_bar: 'Cash on Delivery across 45+ Pakistan Universities • Use code CAMPUS20 for 20% off',
    brand: 'Smart Shopping',
    tagline: 'Campus Store PK',
    nav_home: 'Home',
    nav_categories: 'Categories',
    nav_shop: 'Shop',
    nav_track: 'Track Order',
    hero_badge: 'Semester Mega Sale • Up to 35% Off',
    hero_title: 'Pakistan’s premier online campus & lifestyle store.',
    hero_sub:
      'Shop 225+ verified essentials across 15 categories in PKR with Cash on Delivery via TCS, Leopards, and Trax.',
    shop_now: 'Shop Student Deals',
    browse_cats: 'Explore 15 Categories',
    sign_in: 'Sign In',
    trending_title: 'Trending Across Pakistan',
    trending_sub: 'Top-rated picks priced transparently in Pakistani Rupees (PKR)',
    view_all: 'View all products',
    add_to_cart: 'Add to Cart',
    search_placeholder: 'Search phones, laptops, shoes, watches, bags, skincare...',
    coupon_title: 'Winter Semester Offer — Flat 20% Off Orders Above PKR 3,000',
    coupon_sub: 'Valid for LUMS, NUST, FAST, UET, IBA, and all nationwide COD orders.',
    apply_in_cart: 'Apply in Cart',
  },
  ur: {
    promo_bar: 'پاکستان کی 45+ یونیورسٹیوں میں کیش آن ڈیلیوری • 20% رعایت کے لیے کوڈ CAMPUS20 استعمال کریں',
    brand: 'سمارٹ شاپنگ',
    tagline: 'پاکستانی طلبہ اسٹور',
    nav_home: 'ہوم',
    nav_categories: 'اقسام',
    nav_shop: 'خریداری',
    nav_track: 'آرڈر ٹریک کریں',
    hero_badge: 'سیمسٹر میگا سیل • 35% تک رعایت',
    hero_title: 'پاکستان کا جدید آن لائن کیمپس اور لائف اسٹائل اسٹور۔',
    hero_sub:
      'پاکستانی روپے میں 15 اقسام کی 225+ مستند اشیاء کیش آن ڈیلیوری کے ساتھ اپنے گھر یا ہاسٹل پر منگوائیں۔',
    shop_now: 'طلبہ ڈیلز دیکھیں',
    browse_cats: '15 اقسام دیکھیں',
    sign_in: 'سائن ان',
    trending_title: 'پاکستان بھر میں مقبول اشیاء',
    trending_sub: 'پاکستانی روپے (PKR) میں طلبہ کی پسندیدہ اشیاء',
    view_all: 'تمام مصنوعات دیکھیں',
    add_to_cart: 'کارٹ میں شامل کریں',
    search_placeholder: 'موبائل، لیپ ٹاپ، جوتے، گھڑیاں، بیگز تلاش کریں...',
    coupon_title: 'سردیوں کے سیمسٹر کی پیشکش — PKR 3,000 سے زائد آرڈر پر 20% رعایت',
    coupon_sub: 'LUMS، NUST، FAST، UET، IBA اور پورے پاکستان میں کیش آن ڈیلیوری پر لاگو۔',
    apply_in_cart: 'کارٹ میں لاگو کریں',
  },
} as const;

export function formatPkr(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}
