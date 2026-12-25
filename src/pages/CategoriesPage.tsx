import React from 'react';
import { CATEGORIES, PAKISTANI_UNIVERSITIES, formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/SafeImage';

export function CategoriesPage() {
  const { products, navigate, lang } = useStore();

  const categoryList = CATEGORIES.filter((c) => c.slug !== 'all');

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-6">
        <div>
          <p className="font-label text-label-md text-primary">Complete Store Directory</p>
          <h1 className="font-headline text-headline-lg text-on-surface mt-1">
            Shop by Category (15 Departments)
          </h1>
          <p className="font-body text-body-md text-on-surface-variant mt-1">
            Explore {products.length} curated items across electronics, fashion, footwear, skincare, dorm gear, and study tech.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('shop')}
          className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
        >
          View All {products.length} Products
        </button>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categoryList.map((cat) => {
          const catProducts = products.filter((p) => p.category === cat.slug);
          const minPrice = catProducts.length
            ? Math.min(...catProducts.map((p) => p.pricePkr))
            : 0;

          return (
            <article
              key={cat.slug}
              className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col justify-between hover:border-primary transition-colors"
            >
              <button
                type="button"
                onClick={() => navigate('shop', { category: cat.slug })}
                className="text-start flex flex-col flex-1 cursor-pointer"
              >
                <div className="aspect-[4/3] w-full bg-white border-b border-outline-variant/40 p-3 overflow-hidden relative">
                  <SafeImage
                    src={cat.leadProductImage}
                    alt={cat.name}
                    fallbackIcon={cat.icon}
                    fallbackLabel={cat.name}
                    className="w-full h-full object-contain"
                  />
                  <span className="absolute top-3 start-3 w-10 h-10 rounded-full bg-surface-container-lowest/95 border border-outline-variant text-primary inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      {cat.icon}
                    </span>
                  </span>
                </div>

                <div className="p-5 flex flex-col gap-2 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-headline text-title-lg text-on-surface">
                      {lang === 'ur' ? cat.nameUr : cat.name}
                    </h2>
                    <span className="font-label text-label-md text-primary tabular-nums">
                      {catProducts.length} items
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {cat.description}
                  </p>
                  {minPrice > 0 && (
                    <p className="font-label text-label-md text-on-surface mt-auto pt-2 tabular-nums">
                      Starting from <span className="text-primary">{formatPkr(minPrice)}</span>
                    </p>
                  )}
                </div>
              </button>

              {cat.subCategories.length > 0 && (
                <div className="px-5 pb-3 flex flex-wrap gap-1.5">
                  {cat.subCategories.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() =>
                        navigate('shop', { category: cat.slug, subCategory: sub })
                      }
                      className="px-2.5 py-1 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface-variant hover:border-primary hover:text-primary transition-colors cursor-pointer"
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              )}

              <footer className="px-5 pb-5">
                <button
                  type="button"
                  onClick={() => navigate('shop', { category: cat.slug })}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary hover:bg-secondary-container hover:text-on-secondary-container transition-colors cursor-pointer"
                >
                  <span>Explore {cat.name}</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </footer>
            </article>
          );
        })}
      </section>

      {/* Supported Campuses Banner */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">
              Direct Hostel &amp; Campus Gate Cash on Delivery
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Daily courier dispatches via TCS, Leopards, and Trax across Pakistan.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('track')}
            className="px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:opacity-90 cursor-pointer"
          >
            Track Active Order
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 pt-2">
          {PAKISTANI_UNIVERSITIES.slice(0, 8).map((uni) => (
            <div
              key={uni}
              className="px-3.5 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                school
              </span>
              <span className="truncate">{uni}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
