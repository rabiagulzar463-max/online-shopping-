import React, { useEffect, useState } from 'react';
import { formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types/store';
import { SafeImage } from '../components/SafeImage';

const TIMELINE_STEPS: OrderStatus[] = [
  'Order Placed',
  'Packed at Hub',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
];

export function OrderTrackingPage() {
  const { orders, products, navParams, navigate } = useStore();
  const [searchCode, setSearchCode] = useState(
    navParams.trackingCode || orders[0]?.trackingCode || ''
  );

  useEffect(() => {
    if (navParams.trackingCode) {
      setSearchCode(navParams.trackingCode);
    }
  }, [navParams.trackingCode]);

  const matchedOrder =
    orders.find(
      (o) => o.trackingCode.toLowerCase() === searchCode.trim().toLowerCase()
    ) || orders[0];

  const activeStepIndex = matchedOrder
    ? TIMELINE_STEPS.indexOf(matchedOrder.status)
    : 0;

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-5">
        <div>
          <p className="font-label text-label-md text-primary">
            TCS • Leopards • Trax Live Sync
          </p>
          <h1 className="font-headline text-headline-lg text-on-surface mt-0.5">
            Track Your Campus Order
          </h1>
        </div>

        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center gap-2 w-full sm:w-auto"
        >
          <input
            type="text"
            value={searchCode}
            onChange={(e) => setSearchCode(e.target.value)}
            placeholder="e.g. PK-2026-8419"
            aria-label="Order tracking code"
            className="flex-1 sm:w-64 rounded-full bg-surface-container-lowest border border-outline-variant px-4 py-2 font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary"
          />
        </form>
      </div>

      {/* Quick Select Recent Orders */}
      <section className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="font-label text-label-md text-on-surface-variant shrink-0">
          Recent Orders:
        </span>
        {orders.map((ord) => (
          <button
            key={ord.id}
            type="button"
            onClick={() => setSearchCode(ord.trackingCode)}
            className={`shrink-0 px-3.5 py-1.5 rounded-full font-mono text-mono-md border transition-colors cursor-pointer ${
              matchedOrder?.id === ord.id
                ? 'bg-secondary-container border-primary text-on-secondary-container'
                : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:border-primary'
            }`}
          >
            {ord.trackingCode}
          </button>
        ))}
      </section>

      {matchedOrder && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Timeline & Courier */}
          <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
              <div>
                <p className="font-mono text-mono-md text-primary">
                  {matchedOrder.trackingCode}
                </p>
                <h2 className="font-headline text-headline-md text-on-surface">
                  {matchedOrder.status}
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  ETA: {matchedOrder.estimatedDelivery} · Courier: {matchedOrder.courier}
                </p>
              </div>
              <div className="text-start sm:text-end">
                <p className="font-label text-label-md text-on-surface-variant">
                  COD Payable
                </p>
                <p className="font-headline text-title-lg text-primary tabular-nums">
                  {formatPkr(matchedOrder.totalPkr)}
                </p>
                <p className="font-label text-label-md text-on-surface">
                  {matchedOrder.codCollected ? 'Paid & Collected' : 'Pay Rider on Delivery'}
                </p>
              </div>
            </div>

            {/* 5-step progress */}
            <ol className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {TIMELINE_STEPS.map((step, index) => {
                const completed = index <= activeStepIndex;
                const current = index === activeStepIndex;
                return (
                  <li
                    key={step}
                    className={`p-3.5 rounded-lg border flex flex-col gap-1.5 ${
                      current
                        ? 'bg-secondary-container border-primary text-on-secondary-container'
                        : completed
                        ? 'bg-surface-container-low border-primary/40 text-on-surface'
                        : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-label-md tabular-nums">
                        0{index + 1}
                      </span>
                      <span
                        className={`material-symbols-outlined text-title-md ${
                          completed ? 'text-primary material-symbols-filled' : 'text-outline'
                        }`}
                        aria-hidden="true"
                      >
                        {completed ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                    </div>
                    <span className="font-label text-label-md">{step}</span>
                  </li>
                );
              })}
            </ol>

            {/* Rider & Destination */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant">
                <p className="font-label text-label-md text-primary mb-1">
                  Assigned Campus Rider
                </p>
                <p className="font-title text-title-md text-on-surface">
                  {matchedOrder.riderName} ({matchedOrder.courier})
                </p>
                <p className="font-mono text-mono-md text-on-surface-variant mt-1">
                  {matchedOrder.riderPhone}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-surface-container-low border border-outline-variant">
                <p className="font-label text-label-md text-primary mb-1">
                  Hostel / Drop Location
                </p>
                <p className="font-title text-title-md text-on-surface">
                  {matchedOrder.customerName}
                </p>
                <p className="font-body text-body-md text-on-surface-variant">
                  {matchedOrder.address}, {matchedOrder.city}
                </p>
              </div>
            </div>
          </section>

          {/* Itemized Receipt */}
          <aside className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
            <h2 className="font-headline text-title-lg text-on-surface border-b border-outline-variant pb-3">
              Itemized Receipt
            </h2>
            <div className="flex flex-col gap-3">
              {matchedOrder.items.map((item, idx) => {
                const liveImg = products.find((p) => p.id === item.productId)?.image;
                return (
                <div key={`${item.productId}-${idx}`} className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-lg bg-white border border-outline-variant/50 p-1 overflow-hidden shrink-0">
                    <SafeImage
                      src={liveImg || item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-title text-label-lg text-on-surface truncate">
                      {item.name}
                    </p>
                    <p className="font-body text-label-md text-on-surface-variant">
                      {item.variant} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-label text-label-md text-primary tabular-nums shrink-0">
                    {formatPkr(item.pricePkr * item.quantity)}
                  </span>
                </div>
                );
              })}
            </div>

            <div className="border-t border-outline-variant pt-3 flex flex-col gap-1.5 text-body-md">
              <div className="flex justify-between text-on-surface-variant">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatPkr(matchedOrder.subtotalPkr)}</span>
              </div>
              {matchedOrder.discountPkr > 0 && (
                <div className="flex justify-between text-success">
                  <span>Student Discount</span>
                  <span className="tabular-nums">-{formatPkr(matchedOrder.discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between text-on-surface-variant">
                <span>Delivery</span>
                <span className="tabular-nums">
                  {matchedOrder.shippingPkr === 0
                    ? 'Free'
                    : formatPkr(matchedOrder.shippingPkr)}
                </span>
              </div>
              <div className="flex justify-between font-headline text-title-md text-on-surface pt-2 border-t border-outline-variant">
                <span>Total</span>
                <span className="text-primary tabular-nums">
                  {formatPkr(matchedOrder.totalPkr)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('delivery')}
              className="mt-2 w-full py-2.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md hover:border-primary cursor-pointer"
            >
              Open Delivery Staff View
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}
