import React, { useEffect } from 'react';
import { formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

export function CartDrawer() {
  const {
    cart,
    products,
    cartCount,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    promoCode,
    applyPromoCode,
    navigate,
  } = useStore();

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cartDrawerOpen, setCartDrawerOpen]);

  if (!cartDrawerOpen) return null;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter(Boolean) as {
    productId: string;
    variant: string;
    quantity: number;
    product: (typeof products)[number];
  }[];

  const subtotalPkr = detailedItems.reduce(
    (sum, item) => sum + item.product.pricePkr * item.quantity,
    0
  );

  let discountPkr = 0;
  if (promoCode === 'CAMPUS20' && subtotalPkr >= 3000) {
    discountPkr = Math.round(subtotalPkr * 0.2);
  } else if (promoCode === 'FRESH10') {
    discountPkr = Math.round(subtotalPkr * 0.1);
  }

  const afterDiscount = Math.max(0, subtotalPkr - discountPkr);
  const freeShippingThreshold = 1500;
  const shippingPkr =
    afterDiscount === 0 || afterDiscount >= freeShippingThreshold ? 0 : 200;
  const totalPkr = afterDiscount + shippingPkr;
  const progressPct = Math.min(100, Math.round((afterDiscount / freeShippingThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close cart drawer"
        onClick={() => setCartDrawerOpen(false)}
        className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px] cursor-pointer"
      />

      {/* Drawer Panel */}
      <aside
        aria-label="Shopping Bag"
        className="relative z-10 w-full max-w-md bg-surface-container-lowest border-s border-outline-variant h-full flex flex-col shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary" aria-hidden="true">
              shopping_bag
            </span>
            <h2 className="font-headline text-title-lg text-on-surface">
              Your Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close bag"
            className="w-9 h-9 rounded-full bg-surface-container-low border border-outline-variant inline-flex items-center justify-center text-on-surface hover:border-primary cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-5 py-3 bg-surface-container-low border-b border-outline-variant flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 font-label text-label-md">
            <span className="text-on-surface">
              {afterDiscount >= freeShippingThreshold
                ? 'Unlocked Free Courier Shipping (PKR 0)'
                : `Add ${formatPkr(freeShippingThreshold - afterDiscount)} for Free Shipping`}
            </span>
            <span className="text-primary tabular-nums">{progressPct}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-4">
          {detailedItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-12">
              <span className="material-symbols-outlined text-4xl text-outline" aria-hidden="true">
                shopping_cart
              </span>
              <p className="font-headline text-title-md text-on-surface">
                Your campus bag is empty
              </p>
              <p className="font-body text-body-md text-on-surface-variant max-w-xs">
                Add backpacks, earbuds, lamps, or notebooks and pay Cash on Delivery at your hostel gate.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('shop');
                }}
                className="mt-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
              >
                Browse Campus Gear
              </button>
            </div>
          ) : (
            detailedItems.map(({ product, variant, quantity }) => (
              <div
                key={`${product.id}-${variant}`}
                className="flex gap-3.5 pb-4 border-b border-outline-variant last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => {
                    setCartDrawerOpen(false);
                    navigate('product', { productId: product.id });
                  }}
                  className="w-20 h-20 rounded-lg bg-white p-1 overflow-hidden shrink-0 cursor-pointer border border-outline-variant"
                >
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    fallbackLabel={product.name}
                    className="w-full h-full object-contain"
                  />
                </button>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCartDrawerOpen(false);
                        navigate('product', { productId: product.id });
                      }}
                      className="font-title text-label-lg text-on-surface text-start line-clamp-2 hover:text-primary cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeFromCart(product.id, variant)}
                      aria-label={`Remove ${product.name}`}
                      className="text-on-surface-variant hover:text-error cursor-pointer shrink-0"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        delete_outline
                      </span>
                    </button>
                  </div>

                  <p className="font-body text-label-md text-on-surface-variant">
                    {variant}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-1.5">
                    <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container-low">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateCartQuantity(product.id, variant, -1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          remove
                        </span>
                      </button>
                      <span className="w-6 text-center font-label text-label-md tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateCartQuantity(product.id, variant, 1)}
                        className="w-7 h-7 inline-flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          add
                        </span>
                      </button>
                    </div>

                    <span className="font-headline text-label-lg text-primary tabular-nums">
                      {formatPkr(product.pricePkr * quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Checkout CTA */}
        {detailedItems.length > 0 && (
          <div className="p-5 border-t border-outline-variant bg-surface-container-low flex flex-col gap-3">
            {subtotalPkr >= 3000 && promoCode !== 'CAMPUS20' && (
              <button
                type="button"
                onClick={() => applyPromoCode('CAMPUS20')}
                className="w-full py-2 px-3 rounded-lg bg-secondary-container text-on-secondary-container font-label text-label-md flex items-center justify-between gap-2 hover:opacity-90 cursor-pointer"
              >
                <span>Apply code CAMPUS20 (Save 20%)</span>
                <span className="font-mono text-primary">Tap to Apply</span>
              </button>
            )}

            <div className="flex flex-col gap-1 text-body-md">
              <div className="flex justify-between text-on-surface-variant">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPkr(subtotalPkr)}</span>
              </div>
              {discountPkr > 0 && (
                <div className="flex justify-between font-label text-success">
                  <span>Promo ({promoCode})</span>
                  <span className="tabular-nums">-{formatPkr(discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between font-headline text-title-md text-on-surface pt-1">
                <span>Total (Cash on Delivery)</span>
                <span className="text-primary tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCartDrawerOpen(false);
                navigate('cart');
              }}
              className="w-full py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Proceed to COD Checkout</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
