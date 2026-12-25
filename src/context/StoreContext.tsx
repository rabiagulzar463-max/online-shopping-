import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_USER,
  I18N_DICT,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../data/storeData';
import {
  CartItem,
  CategorySlug,
  CourierName,
  DealFilterKey,
  Language,
  Order,
  OrderStatus,
  Product,
  ProductReview,
  RouteKey,
  StudentProfile,
  UserRole,
} from '../types/store';

export interface NavigationParams {
  category?: CategorySlug;
  subCategory?: string;
  brand?: string;
  deal?: DealFilterKey;
  query?: string;
  productId?: string;
  trackingCode?: string;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface CheckoutInput {
  customerName: string;
  phone: string;
  university: string;
  city: string;
  address: string;
  courier: CourierName;
  paymentMethod: 'COD' | 'JazzCash_COD' | 'Easypaisa_COD';
}

interface ProductOverlay {
  pricePkr?: number;
  stock?: number;
  addedReviews?: ProductReview[];
}

interface StoreContextValue {
  route: RouteKey;
  navParams: NavigationParams;
  navigate: (route: RouteKey, params?: NavigationParams) => void;
  lang: Language;
  toggleLanguage: () => void;
  t: (key: keyof typeof I18N_DICT.en) => string;
  products: Product[];
  updateProductStockAndPrice: (id: string, pricePkr: number, stock: number) => void;
  addNewProduct: (product: Product) => void;
  addProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;
  cart: CartItem[];
  cartCount: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (productId: string, variant?: string, quantity?: number) => void;
  updateCartQuantity: (productId: string, variant: string, delta: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  promoCode: string;
  setPromoCode: (code: string) => void;
  applyPromoCode: (code: string) => boolean;
  wishlist: string[];
  wishlistCount: number;
  toggleWishlist: (productId: string) => void;
  moveAllWishlistToCart: () => void;
  recentlyViewed: string[];
  recordRecentlyViewed: (productId: string) => void;
  compareIds: string[];
  toggleCompare: (productId: string) => void;
  clearCompare: () => void;
  compareModalOpen: boolean;
  setCompareModalOpen: (open: boolean) => void;
  orders: Order[];
  placeOrder: (input: CheckoutInput) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  assignOrderCourier: (orderId: string, courier: CourierName) => void;
  markOrderCodCollected: (orderId: string, collected: boolean) => void;
  user: StudentProfile | null;
  signInDemo: (role: UserRole, custom?: Partial<StudentProfile>) => void;
  signOut: () => void;
  updateUserProfile: (patch: Partial<StudentProfile>) => void;
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const STORAGE_KEY = 'smart_shopping_pk_v5';

interface PersistedState {
  customProducts: Product[];
  productOverlays: Record<string, ProductOverlay>;
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  compareIds: string[];
  orders: Order[];
  promoCode: string;
  user: StudentProfile | null;
  lang: Language;
}

const isStaleExternalImage = (url?: string) =>
  !url || url.includes('lh3.googleusercontent.com') || url.startsWith('/src/assets/');

function sanitizeImageUrl(url: string | undefined, fallback: string): string {
  return isStaleExternalImage(url) ? fallback : (url as string);
}

function loadInitialState(): PersistedState {
  const defaults: PersistedState = {
    customProducts: [],
    productOverlays: {},
    cart: [
      { productId: 'prod-backpack-15', variant: 'Forest Olive', quantity: 1 },
      { productId: 'prod-study-lamp', variant: 'Pearl White', quantity: 1 },
    ],
    wishlist: ['prod-earbuds-anc', 'prod-mech-keyboard', 'prod-campus-hoodie', 'watch-zero-revolve'],
    recentlyViewed: ['mob-samsung-a55', 'lap-lenovo-ideapad-slim3', 'shoe-ndure-runner'],
    compareIds: [],
    orders: INITIAL_ORDERS,
    promoCode: '',
    user: DEFAULT_USER,
    lang: 'en',
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const sanitizedOrders = (parsed.orders?.length ? parsed.orders : INITIAL_ORDERS).map(
        (ord) => ({
          ...ord,
          items: ord.items.map((item) => {
            const liveProd = INITIAL_PRODUCTS.find((p) => p.id === item.productId);
            return {
              ...item,
              image: sanitizeImageUrl(item.image, liveProd?.image || DEFAULT_USER.avatar),
            };
          }),
        })
      );
      const sanitizedUser =
        parsed.user === null
          ? null
          : parsed.user
          ? {
              ...parsed.user,
              avatar: sanitizeImageUrl(parsed.user.avatar, DEFAULT_USER.avatar),
            }
          : DEFAULT_USER;

      return {
        customProducts: (parsed.customProducts ?? []).map((p) => ({
          ...p,
          image: sanitizeImageUrl(p.image, INITIAL_PRODUCTS[0].image),
        })),
        productOverlays: parsed.productOverlays ?? {},
        cart: parsed.cart ?? defaults.cart,
        wishlist: parsed.wishlist ?? defaults.wishlist,
        recentlyViewed: parsed.recentlyViewed ?? defaults.recentlyViewed,
        compareIds: parsed.compareIds ?? [],
        orders: sanitizedOrders,
        promoCode: parsed.promoCode ?? '',
        user: sanitizedUser,
        lang: parsed.lang === 'ur' ? 'ur' : 'en',
      };
    }
  } catch {
    // ignore storage errors
  }

  return defaults;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initial = loadInitialState();

  const [route, setRoute] = useState<RouteKey>('home');
  const [navParams, setNavParams] = useState<NavigationParams>({});
  const [lang, setLang] = useState<Language>(initial.lang);
  const [customProducts, setCustomProducts] = useState<Product[]>(initial.customProducts);
  const [productOverlays, setProductOverlays] = useState<Record<string, ProductOverlay>>(
    initial.productOverlays
  );
  const [cart, setCart] = useState<CartItem[]>(initial.cart);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>(initial.wishlist);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(initial.recentlyViewed);
  const [compareIds, setCompareIds] = useState<string[]>(initial.compareIds);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [promoCode, setPromoCode] = useState<string>(initial.promoCode);
  const [user, setUser] = useState<StudentProfile | null>(initial.user);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const products = useMemo<Product[]>(() => {
    const merged = [...customProducts, ...INITIAL_PRODUCTS];
    return merged.map((prod) => {
      const ov = productOverlays[prod.id];
      if (!ov) return prod;
      const extraReviews = ov.addedReviews ?? [];
      const nextCount = prod.reviewCount + extraReviews.length;
      let nextRating = prod.rating;
      if (extraReviews.length > 0 && nextCount > 0) {
        const extraSum = extraReviews.reduce((acc, r) => acc + r.rating, 0);
        nextRating =
          Math.round(((prod.rating * prod.reviewCount + extraSum) / nextCount) * 10) / 10;
      }
      return {
        ...prod,
        pricePkr: ov.pricePkr ?? prod.pricePkr,
        stock: ov.stock ?? prod.stock,
        reviews: [...extraReviews, ...prod.reviews],
        reviewCount: nextCount,
        rating: nextRating,
      };
    });
  }, [customProducts, productOverlays]);

  useEffect(() => {
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        customProducts,
        productOverlays,
        cart,
        wishlist,
        recentlyViewed,
        compareIds,
        orders,
        promoCode,
        user,
        lang,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage quota errors
    }
  }, [customProducts, productOverlays, cart, wishlist, recentlyViewed, compareIds, orders, promoCode, user, lang]);

  useEffect(() => {
    const parseHash = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (!hash) {
        setRoute('home');
        return;
      }
      const [pathPart, queryPart] = hash.split('?');
      const segments = pathPart.split('/').filter(Boolean);
      const query = new URLSearchParams(queryPart || '');
      const main = (segments[0] || 'home') as RouteKey;

      const validRoutes: RouteKey[] = [
        'home',
        'categories',
        'shop',
        'product',
        'wishlist',
        'cart',
        'track',
        'profile',
        'auth',
        'admin',
        'delivery',
      ];
      if (validRoutes.includes(main)) {
        setRoute(main);
        setNavParams({
          category: (query.get('cat') as CategorySlug) || undefined,
          subCategory: query.get('sub') || undefined,
          brand: query.get('brand') || undefined,
          deal: (query.get('deal') as DealFilterKey) || undefined,
          query: query.get('q') || undefined,
          productId: segments[1] || query.get('id') || undefined,
          trackingCode: query.get('code') || undefined,
        });
      }
    };

    parseHash();
    window.addEventListener('hashchange', parseHash);
    return () => window.removeEventListener('hashchange', parseHash);
  }, []);

  const showToast = (text: string, tone: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  };

  const navigate = (nextRoute: RouteKey, params: NavigationParams = {}) => {
    setRoute(nextRoute);
    setNavParams(params);
    const search = new URLSearchParams();
    if (params.category && params.category !== 'all') search.set('cat', params.category);
    if (params.subCategory) search.set('sub', params.subCategory);
    if (params.brand) search.set('brand', params.brand);
    if (params.deal && params.deal !== 'all') search.set('deal', params.deal);
    if (params.query) search.set('q', params.query);
    if (params.trackingCode) search.set('code', params.trackingCode);

    const path =
      nextRoute === 'home'
        ? ''
        : nextRoute === 'product' && params.productId
        ? `product/${params.productId}`
        : nextRoute;
    const qs = search.toString();
    window.location.hash = `#/${path}${qs ? `?${qs}` : ''}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLanguage = () => {
    setLang((prev) => {
      const next = prev === 'en' ? 'ur' : 'en';
      showToast(
        next === 'ur' ? 'اردو انٹرفیس فعال ہو گیا' : 'Switched to English interface',
        'info'
      );
      return next;
    });
  };

  const t = (key: keyof typeof I18N_DICT.en) => I18N_DICT[lang][key];

  const addToCart = (productId: string, variant?: string, quantity = 1) => {
    const prod = products.find((p) => p.id === productId);
    if (!prod) return;
    const chosenVariant = variant || prod.variants[0] || 'Standard';

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === productId && item.variant === chosenVariant
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: updated[idx].quantity + quantity,
        };
        return updated;
      }
      return [...prev, { productId, variant: chosenVariant, quantity }];
    });

    showToast(`${prod.name} added to cart`, 'success');
    if (route !== 'cart') {
      setCartDrawerOpen(true);
    }
  };

  const updateCartQuantity = (productId: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.variant === variant) {
            return { ...item, quantity: item.quantity + delta };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variant === variant))
    );
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => setCart([]);

  const applyPromoCode = (rawCode: string): boolean => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setPromoCode('');
      return true;
    }
    if (normalized === 'CAMPUS20' || normalized === 'FRESH10') {
      setPromoCode(normalized);
      showToast(`Promo code ${normalized} applied!`, 'success');
      return true;
    }
    showToast('Invalid promo code. Try CAMPUS20 or FRESH10.', 'error');
    return false;
  };

  const toggleWishlist = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      if (prod) {
        showToast(
          exists ? `Removed ${prod.name} from wishlist` : `Saved ${prod.name} to wishlist`,
          'info'
        );
      }
      return next;
    });
  };

  const moveAllWishlistToCart = () => {
    if (wishlist.length === 0) return;
    wishlist.forEach((id) => {
      const prod = products.find((p) => p.id === id);
      if (prod) {
        addToCart(prod.id, prod.variants[0], 1);
      }
    });
    setWishlist([]);
    showToast('Moved all saved items to your cart', 'success');
  };

  const recordRecentlyViewed = (productId: string) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 8);
    });
  };

  const toggleCompare = (productId: string) => {
    const prod = products.find((p) => p.id === productId);
    setCompareIds((prev) => {
      if (prev.includes(productId)) {
        if (prod) showToast(`Removed ${prod.name} from comparison`, 'info');
        return prev.filter((id) => id !== productId);
      }
      if (prev.length >= 4) {
        showToast('You can compare up to 4 products at a time', 'error');
        return prev;
      }
      if (prod) showToast(`Added ${prod.name} to compare`, 'info');
      return [...prev, productId];
    });
  };

  const clearCompare = () => {
    setCompareIds([]);
    setCompareModalOpen(false);
  };

  const placeOrder = (input: CheckoutInput): Order => {
    const itemsSnapshot = cart
      .map((item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          variant: item.variant,
          pricePkr: prod.pricePkr,
          quantity: item.quantity,
          image: prod.image,
        };
      })
      .filter(Boolean) as Order['items'];

    const subtotalPkr = itemsSnapshot.reduce(
      (sum, item) => sum + item.pricePkr * item.quantity,
      0
    );

    let discountPkr = 0;
    if (promoCode === 'CAMPUS20' && subtotalPkr >= 3000) {
      discountPkr = Math.round(subtotalPkr * 0.2);
    } else if (promoCode === 'FRESH10') {
      discountPkr = Math.round(subtotalPkr * 0.1);
    }

    const afterDiscount = Math.max(0, subtotalPkr - discountPkr);
    const shippingPkr = afterDiscount >= 1500 ? 0 : 200;
    const totalPkr = afterDiscount + shippingPkr;

    const codeNum = Math.floor(1000 + Math.random() * 9000);
    const trackingCode = `PK-2026-${codeNum}`;

    const riders: Record<CourierName, { name: string; phone: string }> = {
      TCS: { name: 'Kamran Bhatti', phone: '0333-9124408' },
      Leopards: { name: 'Sajid Mehmood', phone: '0345-7782210' },
      Trax: { name: 'Fahad Qazi', phone: '0300-2918842' },
    };

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      trackingCode,
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
      customerName: input.customerName,
      phone: input.phone,
      university: input.university,
      city: input.city,
      address: input.address,
      courier: input.courier,
      paymentMethod: input.paymentMethod,
      status: 'Order Placed',
      subtotalPkr,
      discountPkr,
      shippingPkr,
      totalPkr,
      codCollected: false,
      riderName: riders[input.courier].name,
      riderPhone: riders[input.courier].phone,
      estimatedDelivery:
        input.city === 'Lahore' || input.city === 'Islamabad'
          ? '1–2 Working Days'
          : '2–3 Working Days',
      items: itemsSnapshot,
    };

    setOrders((prev) => [newOrder, ...prev]);

    // Decrement product stock cleanly in overlay
    setProductOverlays((prev) => {
      const next = { ...prev };
      for (const item of itemsSnapshot) {
        const currentProd = products.find((p) => p.id === item.productId);
        if (currentProd) {
          next[item.productId] = {
            ...next[item.productId],
            stock: Math.max(0, currentProd.stock - item.quantity),
          };
        }
      }
      return next;
    });

    setCart([]);
    setPromoCode('');
    showToast(`Order ${trackingCode} confirmed with Cash on Delivery!`, 'success');
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status,
              codCollected: status === 'Delivered' ? true : o.codCollected,
            }
          : o
      )
    );
    showToast(`Order updated to "${status}"`, 'success');
  };

  const assignOrderCourier = (orderId: string, courier: CourierName) => {
    const riders: Record<CourierName, { name: string; phone: string }> = {
      TCS: { name: 'Kamran Bhatti', phone: '0333-9124408' },
      Leopards: { name: 'Sajid Mehmood', phone: '0345-7782210' },
      Trax: { name: 'Fahad Qazi', phone: '0300-2918842' },
    };
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              courier,
              riderName: riders[courier].name,
              riderPhone: riders[courier].phone,
            }
          : o
      )
    );
    showToast(`Assigned ${courier} courier`, 'info');
  };

  const markOrderCodCollected = (orderId: string, collected: boolean) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, codCollected: collected } : o))
    );
  };

  const updateProductStockAndPrice = (id: string, pricePkr: number, stock: number) => {
    setProductOverlays((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        pricePkr,
        stock,
      },
    }));
    showToast('Product inventory updated', 'success');
  };

  const addNewProduct = (product: Product) => {
    setCustomProducts((prev) => [product, ...prev]);
    showToast(`Added "${product.name}" to catalog`, 'success');
  };

  const addProductReview = (
    productId: string,
    review: Omit<ProductReview, 'id' | 'date'>
  ) => {
    const formattedDate = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const newRev: ProductReview = {
      id: `rev-${Date.now()}`,
      date: formattedDate,
      ...review,
    };
    setProductOverlays((prev) => {
      const existing = prev[productId]?.addedReviews ?? [];
      return {
        ...prev,
        [productId]: {
          ...prev[productId],
          addedReviews: [newRev, ...existing],
        },
      };
    });
    showToast('Thank you! Your student review is now live.', 'success');
  };

  const signInDemo = (role: UserRole, custom?: Partial<StudentProfile>) => {
    const presets: Record<UserRole, StudentProfile> = {
      student: DEFAULT_USER,
      admin: {
        ...DEFAULT_USER,
        name: 'Saad Humayun',
        email: 'ops@smartshopping.pk',
        department: 'Store Operations Lead — Lahore Hub',
        role: 'admin',
      },
      delivery: {
        ...DEFAULT_USER,
        name: 'Kamran Bhatti',
        email: 'rider.isb@tcs-campus.pk',
        phone: '0333-9124408',
        department: 'TCS Campus Rider — H-12 & F-11 Route',
        role: 'delivery',
      },
    };
    const nextUser = { ...presets[role], ...custom, role };
    setUser(nextUser);
    showToast(`Signed in as ${nextUser.name}`, 'success');
  };

  const signOut = () => {
    setUser(null);
    showToast('Signed out', 'info');
  };

  const updateUserProfile = (patch: Partial<StudentProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...patch } : prev));
    showToast('Profile saved', 'success');
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  return (
    <StoreContext.Provider
      value={{
        route,
        navParams,
        navigate,
        lang,
        toggleLanguage,
        t,
        products,
        updateProductStockAndPrice,
        addNewProduct,
        addProductReview,
        cart,
        cartCount,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        promoCode,
        setPromoCode,
        applyPromoCode,
        wishlist,
        wishlistCount,
        toggleWishlist,
        moveAllWishlistToCart,
        recentlyViewed,
        recordRecentlyViewed,
        compareIds,
        toggleCompare,
        clearCompare,
        compareModalOpen,
        setCompareModalOpen,
        orders,
        placeOrder,
        updateOrderStatus,
        assignOrderCourier,
        markOrderCodCollected,
        user,
        signInDemo,
        signOut,
        updateUserProfile,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
