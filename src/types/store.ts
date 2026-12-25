export type Language = 'en' | 'ur';

export type RouteKey =
  | 'home'
  | 'categories'
  | 'shop'
  | 'product'
  | 'wishlist'
  | 'cart'
  | 'track'
  | 'profile'
  | 'auth'
  | 'admin'
  | 'delivery';

export type CategorySlug =
  | 'all'
  | 'electronics'
  | 'mobile-phones'
  | 'laptops'
  | 'headphones'
  | 'smart-watches'
  | 'gaming'
  | 'bags'
  | 'clothing'
  | 'shoes'
  | 'beauty'
  | 'stationery'
  | 'home-living'
  | 'hostel'
  | 'sports'
  | 'accessories';

export type DealFilterKey = 'all' | 'flash' | 'bestsellers' | 'trending' | 'new' | 'student';

export type CourierName = 'TCS' | 'Leopards' | 'Trax';

export type OrderStatus =
  | 'Order Placed'
  | 'Packed at Hub'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered';

export type UserRole = 'student' | 'admin' | 'delivery';

export interface ProductReview {
  id: string;
  author: string;
  university: string;
  rating: number;
  date: string;
  comment: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: Exclude<CategorySlug, 'all'>;
  categoryLabel: string;
  subCategory: string;
  tags: string[];
  pricePkr: number;
  originalPricePkr?: number;
  badge?: string;
  badgeTone?: 'tertiary' | 'secondary';
  rating: number;
  reviewCount: number;
  stock: number;
  image: string;
  galleryImages?: string[];
  description: string;
  colors?: string[];
  sizes?: string[];
  variants: string[];
  specs: { label: string; value: string }[];
  featured?: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  isNewArrival?: boolean;
  isFlashSale?: boolean;
  studentDiscountExtra?: number;
  createdAtIndex: number;
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  variant: string;
  pricePkr: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  trackingCode: string;
  createdAt: string;
  customerName: string;
  phone: string;
  university: string;
  city: string;
  address: string;
  courier: CourierName;
  paymentMethod: 'COD' | 'JazzCash_COD' | 'Easypaisa_COD';
  status: OrderStatus;
  subtotalPkr: number;
  discountPkr: number;
  shippingPkr: number;
  totalPkr: number;
  codCollected: boolean;
  riderName: string;
  riderPhone: string;
  estimatedDelivery: string;
  items: OrderItemSnapshot[];
}

export interface StudentProfile {
  name: string;
  email: string;
  phone: string;
  university: string;
  department: string;
  city: string;
  hostelAddress: string;
  verifiedStudent: boolean;
  role: UserRole;
  avatar: string;
}
