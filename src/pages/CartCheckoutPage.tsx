import React, { useState } from 'react';
import {
  PAKISTANI_CITIES,
  PAKISTANI_UNIVERSITIES,
  formatPkr,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { CourierName, Order } from '../types/store';
import { SafeImage } from '../components/SafeImage';

export function CartCheckoutPage() {
  const {
    products,
    cart,
    updateCartQuantity,
    removeFromCart,
    promoCode,
    applyPromoCode,
    placeOrder,
    user,
    navigate,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [university, setUniversity] = useState(
    user?.university || PAKISTANI_UNIVERSITIES[0]
  );
  const [city, setCity] = useState(user?.city || PAKISTANI_CITIES[0].name);
  const [address, setAddress] = useState(user?.hostelAddress || '');
  const [courier, setCourier] = useState<CourierName>('TCS');
  const [paymentMethod, setPaymentMethod] = useState<
    'COD' | 'JazzCash_COD' | 'Easypaisa_COD'
  >('COD');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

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

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    applyPromoCode(promoInput);
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedPhone = phone.replace(/[\s-]/g, '');
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      showToast('Please fill in your name, phone number, and hostel/home address.', 'error');
      return;
    }
    if (!/^(\+92|0)?3\d{9}$/.test(cleanedPhone)) {
      showToast('Enter a valid Pakistani mobile number (e.g. 0301-5548921).', 'error');
      return;
    }
    const created = placeOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      university,
      city,
      address: address.trim(),
      courier,
      paymentMethod,
    });
    setConfirmedOrder(created);
  };

  if (confirmedOrder) {
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 sm:p-10 flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <span className="w-14 h-14 rounded-full bg-success-container text-on-success-container inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-3xl" aria-hidden="true">
                check_circle
              </span>
            </span>
            <div>
              <p className="font-label text-label-md text-primary">
                Order Confirmed — Preparing Shipment
              </p>
              <h1 className="font-headline text-headline-md text-on-surface">
                Order {confirmedOrder.trackingCode}
              </h1>
            </div>
          </div>

          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="font-label text-label-md text-on-surface-variant">Delivering To</p>
              <p className="font-title text-title-md text-on-surface mt-0.5">
                {confirmedOrder.customerName}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                {confirmedOrder.address}, {confirmedOrder.city}
              </p>
              <p className="font-body text-label-md text-primary mt-1">
                {confirmedOrder.university}
              </p>
            </div>
            <div>
              <p className="font-label text-label-md text-on-surface-variant">
                Courier &amp; COD Amount
              </p>
              <p className="font-title text-title-md text-primary mt-0.5 tabular-nums">
                {formatPkr(confirmedOrder.totalPkr)}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Courier: {confirmedOrder.courier} · ETA: {confirmedOrder.estimatedDelivery}
              </p>
              <p className="font-label text-label-md text-on-surface mt-1">
                Payment: {confirmedOrder.paymentMethod.replace('_', ' ')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                navigate('track', { trackingCode: confirmedOrder.trackingCode })
              }
              className="px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
            >
              Track Shipment Live
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmedOrder(null);
                navigate('shop');
              }}
              className="px-6 py-3 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary transition-colors cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-5">
        <div>
          <p className="font-label text-label-md text-primary">Cash on Delivery Checkout</p>
          <h1 className="font-headline text-headline-lg text-on-surface mt-0.5">
            Shopping Cart &amp; Campus Delivery
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="font-label text-label-lg text-primary hover:underline cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      {detailedItems.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-12 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-outline" aria-hidden="true">
            shopping_cart
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            Your shopping cart is empty
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Add campus gear like backpacks, ANC earbuds, or study lamps to unlock free shipping over PKR 1,500.
          </p>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="mt-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
          >
            Browse Products
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Cart Items & Promo */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            {/* Free Shipping Progress */}
            <div className="bg-secondary-container text-on-secondary-container rounded-lg p-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary" aria-hidden="true">
                  local_shipping
                </span>
                <p className="font-label text-label-md">
                  {afterDiscount >= freeShippingThreshold
                    ? 'Unlocked Free Campus Courier Delivery (PKR 0 shipping fee)'
                    : `Add ${formatPkr(freeShippingThreshold - afterDiscount)} more for Free Courier Delivery`}
                </p>
              </div>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                {afterDiscount >= freeShippingThreshold ? 'FREE' : 'PKR 200'}
              </span>
            </div>

            {detailedItems.map(({ product, variant, quantity }) => (
              <article
                key={`${product.id}-${variant}`}
                className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4"
              >
                <button
                  type="button"
                  onClick={() => navigate('product', { productId: product.id })}
                  className="w-24 h-24 rounded-lg bg-white border border-outline-variant/50 p-1.5 overflow-hidden shrink-0 cursor-pointer"
                >
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    fallbackLabel={product.name}
                    className="w-full h-full object-contain"
                  />
                </button>

                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: product.id })}
                    className="font-title text-title-md text-on-surface hover:text-primary text-start cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <p className="font-body text-body-md text-on-surface-variant">
                    Option: {variant}
                  </p>
                  <p className="font-headline text-title-md text-primary mt-1 tabular-nums">
                    {formatPkr(product.pricePkr)}
                  </p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container-low">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateCartQuantity(product.id, variant, -1)}
                      className="w-9 h-9 inline-flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        remove
                      </span>
                    </button>
                    <span className="w-7 text-center font-label text-label-md tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateCartQuantity(product.id, variant, 1)}
                      className="w-9 h-9 inline-flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        add
                      </span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id, variant)}
                    aria-label="Remove item"
                    className="w-9 h-9 rounded-full border border-outline-variant text-on-surface-variant hover:text-error hover:border-error inline-flex items-center justify-center cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      delete_outline
                    </span>
                  </button>
                </div>
              </article>
            ))}

            {/* Promo Code Form */}
            <form
              onSubmit={handleApplyPromo}
              className="bg-surface-container-lowest border border-outline-variant rounded-xl p-4 flex flex-wrap items-center gap-3"
            >
              <span className="material-symbols-outlined text-primary" aria-hidden="true">
                confirmation_number
              </span>
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Enter promo code (CAMPUS20 or FRESH10)"
                className="flex-1 min-w-[200px] rounded-full bg-surface-container-low border border-outline-variant px-4 py-2 font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:opacity-90 cursor-pointer"
              >
                Apply Code
              </button>
            </form>
            {promoCode === 'CAMPUS20' && subtotalPkr < 3000 && (
              <p className="font-label text-label-md text-tertiary">
                CAMPUS20 requires orders above PKR 3,000. Add {formatPkr(3000 - subtotalPkr)} more to activate 20% off.
              </p>
            )}
          </div>

          {/* Right: COD Verification & Order Summary */}
          <form
            onSubmit={handleCheckoutSubmit}
            className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-5"
          >
            <h2 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-3">
              Student COD Delivery Details
            </h2>

            <div className="flex flex-col gap-3">
              <div>
                <label
                  htmlFor="co-name"
                  className="block font-label text-label-md text-on-surface mb-1"
                >
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Ayesha Khan"
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label
                  htmlFor="co-phone"
                  className="block font-label text-label-md text-on-surface mb-1"
                >
                  Mobile Number (WhatsApp / Rider Call)
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2 font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="co-city"
                    className="block font-label text-label-md text-on-surface mb-1"
                  >
                    City
                  </label>
                  <select
                    id="co-city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                  >
                    {PAKISTANI_CITIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="co-courier"
                    className="block font-label text-label-md text-on-surface mb-1"
                  >
                    Preferred Courier
                  </label>
                  <select
                    id="co-courier"
                    value={courier}
                    onChange={(e) => setCourier(e.target.value as CourierName)}
                    className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                  >
                    <option value="TCS">TCS Express</option>
                    <option value="Leopards">Leopards Courier</option>
                    <option value="Trax">Trax Logistics</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="co-uni"
                  className="block font-label text-label-md text-on-surface mb-1"
                >
                  University / Campus
                </label>
                <select
                  id="co-uni"
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                >
                  {PAKISTANI_UNIVERSITIES.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="co-address"
                  className="block font-label text-label-md text-on-surface mb-1"
                >
                  Hostel Room / Home Delivery Address
                </label>
                <textarea
                  id="co-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Hostel block, room number, or street address"
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3.5 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <span className="block font-label text-label-md text-on-surface mb-1.5">
                  Payment Method
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'COD', label: 'Cash (COD)' },
                    { id: 'JazzCash_COD', label: 'JazzCash' },
                    { id: 'Easypaisa_COD', label: 'Easypaisa' },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() =>
                        setPaymentMethod(
                          pm.id as 'COD' | 'JazzCash_COD' | 'Easypaisa_COD'
                        )
                      }
                      className={`py-2 px-2 rounded-lg border font-label text-label-md text-center transition-colors cursor-pointer ${
                        paymentMethod === pm.id
                          ? 'bg-secondary-container border-primary text-on-secondary-container'
                          : 'bg-surface-container-low border-outline-variant text-on-surface'
                      }`}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Totals Breakdown */}
            <div className="border-t border-outline-variant pt-4 flex flex-col gap-2">
              <div className="flex justify-between font-body text-body-md text-on-surface-variant">
                <span>Subtotal ({detailedItems.length} items)</span>
                <span className="tabular-nums">{formatPkr(subtotalPkr)}</span>
              </div>
              {discountPkr > 0 && (
                <div className="flex justify-between font-label text-label-md text-success">
                  <span>Promo ({promoCode})</span>
                  <span className="tabular-nums">-{formatPkr(discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between font-body text-body-md text-on-surface-variant">
                <span>Courier Delivery ({courier})</span>
                <span className="tabular-nums">
                  {shippingPkr === 0 ? 'Free' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="flex justify-between font-headline text-title-lg text-on-surface pt-2 border-t border-outline-variant">
                <span>Total Payable on Delivery</span>
                <span className="text-primary tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
            >
              Confirm COD Order · {formatPkr(totalPkr)}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
