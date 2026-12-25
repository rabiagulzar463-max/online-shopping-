import React, { useState } from 'react';
import { formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { CourierName } from '../types/store';

export function DeliveryDashboardPage() {
  const { orders, updateOrderStatus, markOrderCodCollected, navigate } = useStore();
  const [courierFilter, setCourierFilter] = useState<'All' | CourierName>('All');

  const visibleOrders = orders.filter((o) =>
    courierFilter === 'All' ? true : o.courier === courierFilter
  );

  const codPendingAmount = visibleOrders
    .filter((o) => !o.codCollected)
    .reduce((sum, o) => sum + o.totalPkr, 0);

  const codCollectedAmount = visibleOrders
    .filter((o) => o.codCollected)
    .reduce((sum, o) => sum + o.totalPkr, 0);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-5">
        <div>
          <p className="font-label text-label-md text-primary">
            Campus Courier Operations
          </p>
          <h1 className="font-headline text-headline-lg text-on-surface mt-0.5">
            Delivery Staff Dashboard
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            Confirm campus drop-offs and log Cash on Delivery collections across TCS, Leopards, and Trax.
          </p>
        </div>

        <div className="flex items-center gap-2 p-1 bg-surface-container-low rounded-full border border-outline-variant">
          {(['All', 'TCS', 'Leopards', 'Trax'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCourierFilter(c)}
              className={`px-4 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer ${
                courierFilter === c
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* COD Collection Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
          <p className="font-label text-label-md text-on-surface-variant">
            Assigned Campus Stops
          </p>
          <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
            {visibleOrders.length} deliveries
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
          <p className="font-label text-label-md text-on-surface-variant">
            COD Pending Collection
          </p>
          <p className="font-headline text-headline-md text-tertiary mt-1 tabular-nums">
            {formatPkr(codPendingAmount)}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
          <p className="font-label text-label-md text-on-surface-variant">
            COD Cash Collected
          </p>
          <p className="font-headline text-headline-md text-primary mt-1 tabular-nums">
            {formatPkr(codCollectedAmount)}
          </p>
        </div>
      </section>

      {/* Delivery Route Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleOrders.map((ord) => {
          const isDelivered = ord.status === 'Delivered';
          return (
            <article
              key={ord.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('track', { trackingCode: ord.trackingCode })
                    }
                    className="font-mono text-mono-md text-primary hover:underline cursor-pointer"
                  >
                    {ord.trackingCode}
                  </button>
                  <h2 className="font-headline text-title-lg text-on-surface mt-0.5">
                    {ord.customerName}
                  </h2>
                  <p className="font-label text-label-md text-on-surface-variant">
                    {ord.university} · {ord.city}
                  </p>
                </div>
                <div className="text-end">
                  <span className="font-headline text-title-lg text-primary tabular-nums">
                    {formatPkr(ord.totalPkr)}
                  </span>
                  <p className="font-label text-label-md text-on-surface-variant">
                    {ord.courier} · {ord.codCollected ? 'Collected' : 'Collect COD'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-1">
                <p className="font-body text-body-md text-on-surface">{ord.address}</p>
                <p className="font-mono text-label-md text-primary">
                  Student Phone: {ord.phone}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-outline-variant">
                <span className="font-label text-label-md text-on-surface">
                  Status: <strong className="text-primary">{ord.status}</strong>
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {ord.status !== 'Out for Delivery' && !isDelivered && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(ord.id, 'Out for Delivery')}
                      className="px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md cursor-pointer"
                    >
                      Mark Out for Delivery
                    </button>
                  )}
                  {!isDelivered ? (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(ord.id, 'Delivered')}
                      className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:bg-primary-container cursor-pointer"
                    >
                      Delivered &amp; COD Collected
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        markOrderCodCollected(ord.id, !ord.codCollected)
                      }
                      className="px-4 py-2 rounded-full bg-success-container text-on-success-container font-label text-label-md cursor-pointer"
                    >
                      {ord.codCollected ? 'COD Settled' : 'Confirm COD Settlement'}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
