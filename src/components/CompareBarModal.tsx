import React from 'react';
import { formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from './SafeImage';

export function CompareBarModal() {
  const {
    products,
    compareIds,
    toggleCompare,
    clearCompare,
    compareModalOpen,
    setCompareModalOpen,
    addToCart,
    navigate,
  } = useStore();

  const comparedProducts = compareIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (comparedProducts.length === 0) return null;

  return (
    <>
      {/* Sticky Compact Compare Dock */}
      {!compareModalOpen && (
        <div className="fixed bottom-4 start-4 z-40 max-w-xl bg-surface-container-lowest border border-primary rounded-2xl shadow-lg px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-2 overflow-x-auto">
            {comparedProducts.map((p) => (
              <div key={p.id} className="relative w-10 h-10 rounded-lg overflow-hidden bg-white p-0.5 border border-outline-variant shrink-0">
                <SafeImage src={p.image} alt={p.name} className="w-full h-full object-contain" />
                <button
                  type="button"
                  onClick={() => toggleCompare(p.id)}
                  aria-label={`Remove ${p.name}`}
                  className="absolute -top-0.5 -end-0.5 w-4 h-4 rounded-full bg-on-surface text-surface text-[10px] inline-flex items-center justify-center cursor-pointer"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:bg-primary-container cursor-pointer whitespace-nowrap"
            >
              Compare ({comparedProducts.length})
            </button>
            <button
              type="button"
              onClick={clearCompare}
              className="px-3 py-2 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface-variant hover:text-error cursor-pointer whitespace-nowrap"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product Comparison"
          className="fixed inset-0 z-50 bg-on-surface/50 flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest border border-outline-variant rounded-2xl max-w-5xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between gap-4">
              <div>
                <p className="font-label text-label-md text-primary">Side-by-Side Specs</p>
                <h2 className="font-headline text-title-lg text-on-surface">
                  Compare Products ({comparedProducts.length}/4)
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={clearCompare}
                  className="px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface-variant hover:text-error cursor-pointer"
                >
                  Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setCompareModalOpen(false)}
                  aria-label="Close comparison"
                  className="w-9 h-9 rounded-full bg-surface-container-low border border-outline-variant inline-flex items-center justify-center cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            </div>

            <div className="overflow-auto p-6">
              <table className="w-full text-start border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-outline-variant align-top">
                    <th className="w-36 py-3 pe-4 text-start font-label text-label-md text-on-surface-variant">
                      Product
                    </th>
                    {comparedProducts.map((p) => (
                      <th key={p.id} className="py-3 px-3 text-start min-w-[180px]">
                        <div className="flex flex-col gap-2">
                          <div className="w-full aspect-square max-w-[140px] rounded-lg overflow-hidden bg-white p-1.5 border border-outline-variant">
                            <SafeImage
                              src={p.image}
                              alt={p.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setCompareModalOpen(false);
                              navigate('product', { productId: p.id });
                            }}
                            className="font-title text-label-lg text-on-surface hover:text-primary text-start cursor-pointer line-clamp-2"
                          >
                            {p.name}
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant font-body text-body-md">
                  <tr>
                    <td className="py-3 pe-4 font-label text-label-md text-on-surface-variant">
                      Brand
                    </td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 font-label text-primary">
                        {p.brand}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pe-4 font-label text-label-md text-on-surface-variant">
                      Price (PKR)
                    </td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 font-headline text-title-md text-primary tabular-nums">
                        {formatPkr(p.pricePkr)}
                        {p.originalPricePkr && (
                          <span className="block font-body text-label-md text-on-surface-variant line-through">
                            {formatPkr(p.originalPricePkr)}
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pe-4 font-label text-label-md text-on-surface-variant">
                      Rating
                    </td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 tabular-nums">
                        {p.rating.toFixed(1)} ★ ({p.reviewCount} reviews)
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pe-4 font-label text-label-md text-on-surface-variant">
                      Availability
                    </td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 font-label text-label-md text-success">
                        {p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pe-4 font-label text-label-md text-on-surface-variant">
                      Options
                    </td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-label-md text-on-surface-variant">
                        {p.variants.slice(0, 3).join(', ')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pe-4 font-label text-label-md text-on-surface-variant">
                      Key Specs
                    </td>
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3 text-label-md text-on-surface">
                        <ul className="space-y-1">
                          {p.specs.slice(0, 3).map((s) => (
                            <li key={s.label}>
                              <span className="text-on-surface-variant">{s.label}:</span> {s.value}
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pe-4" />
                    {comparedProducts.map((p) => (
                      <td key={p.id} className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => addToCart(p.id, p.variants[0], 1)}
                          disabled={p.stock === 0}
                          className="w-full px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:bg-primary-container cursor-pointer disabled:opacity-50"
                        >
                          Add to Cart
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
