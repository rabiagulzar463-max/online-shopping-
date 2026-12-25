import React, { useEffect, useState } from 'react';
import {
  CATEGORIES,
  POPULAR_BRANDS,
  STITCH_IMAGES,
  formatPkr,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

export function HomePage() {
  const {
    navigate,
    products,
    recentlyViewed,
    lang,
    t,
    applyPromoCode,
    showToast,
  } = useStore();

  const [showcaseTab, setShowcaseTab] = useState<
    'featured' | 'bestsellers' | 'trending' | 'new'
  >('featured');
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const flashSaleProducts = products.filter((p) => p.isFlashSale).slice(0, 4);
  const studentDealProducts = products
    .filter((p) => p.studentDiscountExtra || p.category === 'stationery' || p.category === 'bags')
    .slice(0, 4);
  const showcaseProducts = (() => {
    if (showcaseTab === 'bestsellers') {
      return products.filter((p) => p.isBestSeller).slice(0, 8);
    }
    if (showcaseTab === 'trending') {
      return products.filter((p) => p.isTrending).slice(0, 8);
    }
    if (showcaseTab === 'new') {
      return products.filter((p) => p.isNewArrival).slice(0, 8);
    }
    return products.filter((p) => p.featured).slice(0, 8);
  })();

  const recentProducts = recentlyViewed
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  const recommendedProducts = products
    .filter((p) => p.rating >= 4.8 && !recentProducts.some((r) => r.id === p.id))
    .slice(0, 4);

  const departmentList = CATEGORIES.filter((c) => c.slug !== 'all');

  const handleCopyCoupon = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText('CAMPUS20').catch(() => {});
    }
    showToast('Copied code CAMPUS20 to clipboard', 'info');
  };

  const handleApplyInCart = () => {
    applyPromoCode('CAMPUS20');
    navigate('cart');
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-12">
      {/* 15-Category Quick Navigation Strip */}
      <section aria-label="Quick Categories" className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat, idx) => {
          const isAll = idx === 0;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => navigate('shop', { category: cat.slug })}
              className={`shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full font-label text-label-lg transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                isAll
                  ? 'bg-primary text-on-primary hover:bg-primary-container'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-md ${
                  isAll ? '' : 'text-primary'
                }`}
                aria-hidden="true"
              >
                {cat.icon}
              </span>
              <span>{lang === 'ur' ? cat.nameUr : cat.name}</span>
            </button>
          );
        })}
      </section>

      {/* Hero Banner */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-12 flex flex-col justify-center gap-4">
          <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-md">
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              local_offer
            </span>
            <span>{t('hero_badge')}</span>
          </div>

          <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            {t('hero_title')}
          </h1>

          <p className="font-body text-body-lg text-on-surface-variant text-pretty max-w-prose">
            {t('hero_sub')}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => navigate('shop')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <span>{t('shop_now')}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('categories')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-lg hover:border-primary transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <span>{t('browse_cats')}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-outline-variant">
            <div>
              <p className="font-headline text-title-lg text-primary tabular-nums">100% COD</p>
              <p className="font-body text-label-md text-on-surface-variant">Pay at doorstep</p>
            </div>
            <div>
              <p className="font-headline text-title-lg text-primary tabular-nums">225+ Items</p>
              <p className="font-body text-label-md text-on-surface-variant">15 categories</p>
            </div>
            <div>
              <p className="font-headline text-title-lg text-primary tabular-nums">PKR 1,500+</p>
              <p className="font-body text-label-md text-on-surface-variant">Free shipping</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 h-full min-h-72 lg:min-h-[420px] bg-surface-container-low">
          <SafeImage
            src={STITCH_IMAGES.heroCampus}
            alt="Pakistani university students on campus with laptops and backpacks"
            fallbackIcon="school"
            fallbackLabel="Campus Store PK"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Flash Sales Bar + Deals Grid */}
      <section className="flex flex-col gap-5 bg-surface-container-lowest border border-outline-variant rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-10 h-10 rounded-full bg-tertiary-container text-on-tertiary-container inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  bolt
                </span>
              </span>
              <div>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Flash Sales Pakistan
                </h2>
                <p className="font-body text-body-md text-on-surface-variant">
                  Limited-time PKR drops across tech, footwear, and bags
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant font-mono text-mono-md text-on-surface tabular-nums">
              <span className="text-on-surface-variant">Ends in</span>
              <span className="text-tertiary font-bold">
                {hours}:{mins}:{secs}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('shop', { deal: 'flash' })}
            className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>View all Flash Deals</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {flashSaleProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Featured / Best Sellers / Trending / New Arrivals Interactive Showcase */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              {t('trending_title')}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {t('trending_sub')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'featured', label: 'Featured' },
                { id: 'bestsellers', label: 'Best Sellers' },
                { id: 'trending', label: 'Trending Now' },
                { id: 'new', label: 'New Arrivals' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setShowcaseTab(tab.id)}
                className={`px-4 py-2 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                  showcaseTab === tab.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                navigate('shop', {
                  deal: showcaseTab === 'featured' ? 'all' : showcaseTab,
                })
              }
              className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline cursor-pointer whitespace-nowrap ms-2"
            >
              <span>{t('view_all')}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {showcaseProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Seasonal Coupon Banner */}
      <section className="bg-secondary-container text-on-secondary-container rounded-lg p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 rounded-full bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              confirmation_number
            </span>
          </span>
          <div>
            <h2 className="font-headline text-title-lg">{t('coupon_title')}</h2>
            <p className="font-body text-body-md">{t('coupon_sub')}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyCoupon}
            title="Click to copy promo code"
            className="px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant font-mono text-mono-md text-primary hover:border-primary transition-colors cursor-pointer"
          >
            CAMPUS20
          </button>
          <button
            type="button"
            onClick={handleApplyInCart}
            className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            {t('apply_in_cart')}
          </button>
        </div>
      </section>

      {/* Shop All 15 Departments Showcase */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Shop Across 15 Categories
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Electronics, Mobiles, Laptops, Audio, Watches, Gaming, Fashion, Shoes, Skincare, Home &amp; Campus Gear
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>Category Directory</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {departmentList.map((dept) => {
            const deptItems = products.filter((p) => p.category === dept.slug);
            const lowestPkr = deptItems.length
              ? Math.min(...deptItems.map((i) => i.pricePkr))
              : 0;
            return (
              <button
                key={dept.slug}
                type="button"
                onClick={() => navigate('shop', { category: dept.slug })}
                className="group bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden text-start flex flex-col hover:border-primary transition-colors cursor-pointer"
              >
                <div className="aspect-[4/3] w-full bg-white border-b border-outline-variant/40 p-2 overflow-hidden">
                  <SafeImage
                    src={dept.leadProductImage}
                    alt={dept.name}
                    fallbackIcon={dept.icon}
                    fallbackLabel={dept.name}
                    className="w-full h-full object-contain group-hover:scale-[1.04] transition-transform duration-300"
                  />
                </div>
                <div className="p-3.5 flex flex-col gap-1 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-headline text-title-md text-on-surface truncate">
                      {lang === 'ur' ? dept.nameUr : dept.name}
                    </h3>
                  </div>
                  <div className="flex items-center justify-between font-label text-label-md pt-1 mt-auto tabular-nums">
                    <span className="text-on-surface-variant">{deptItems.length} items</span>
                    {lowestPkr > 0 && (
                      <span className="text-primary">From {formatPkr(lowestPkr)}</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular Brands in Pakistan */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Popular Brands in Pakistan
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Shop authentic local &amp; international brands with verified COD fulfillment
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="font-label text-label-lg text-primary hover:underline cursor-pointer"
          >
            Browse all brands
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {POPULAR_BRANDS.map((brand) => (
            <button
              key={brand.name}
              type="button"
              onClick={() => navigate('shop', { brand: brand.name })}
              className="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant hover:border-primary text-start flex flex-col gap-1 transition-colors cursor-pointer"
            >
              <span className="font-headline text-title-md text-on-surface">{brand.name}</span>
              <span className="font-label text-label-md text-primary">{brand.specialty}</span>
              <span className="font-body text-label-md text-on-surface-variant truncate">
                {brand.origin}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Special Student Discounts */}
      <section className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Special Student Discounts
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Extra semester markdowns for verified Pakistani university &amp; hostel orders
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('shop', { deal: 'student' })}
            className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:underline cursor-pointer whitespace-nowrap"
          >
            <span>All Student Deals</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {studentDealProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Recommended For You & Recently Viewed */}
      <section className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Recommended For You
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Top student-reviewed picks curated across popular departments
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {recommendedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {recentProducts.length > 0 && (
          <div className="pt-4 border-t border-outline-variant flex flex-col gap-4">
            <h3 className="font-headline text-title-lg text-on-surface">
              Recently Viewed
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {recentProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Authentic Campus Proof & Open-Parcel COD Guarantee */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant pb-5">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Trusted Across 45+ Pakistani Universities
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Open-parcel inspection available on TCS &amp; Leopards COD shipments before paying the rider
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('track')}
            className="px-5 py-2.5 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface hover:border-primary cursor-pointer whitespace-nowrap"
          >
            Track Live Dispatches
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              quote:
                'Ordered the Stealth Anti-Theft Bag and FX-991ES calculator to Fatima Jinnah Hostel. TCS rider arrived in 36 hours and let me check the seal before paying COD.',
              author: 'Ayesha Khan',
              meta: 'BS CS · NUST H-12 Islamabad',
            },
            {
              quote:
                'Our hostel wing split an order with CAMPUS20 for the electric kettle, study lamp, and surge board. Saved PKR 1,560 and zero voltage flicker issues.',
              author: 'Hamza Tariq',
              meta: 'Electrical Engg · LUMS Lahore',
            },
            {
              quote:
                'Ordered Ndure sneakers, Jenpharm sunscreen, and a Samsung A55 with open-parcel inspection. Everything arrived sealed and original.',
              author: 'Maham Siddiqui',
              meta: 'BBA · IBA Karachi',
            },
          ].map((story) => (
            <article
              key={story.author}
              className="p-5 rounded-xl bg-surface-container-low border border-outline-variant flex flex-col justify-between gap-4"
            >
              <p className="font-body text-body-md text-on-surface leading-relaxed">
                “{story.quote}”
              </p>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant">
                <div>
                  <p className="font-title text-label-lg text-on-surface">{story.author}</p>
                  <p className="font-label text-label-md text-primary">{story.meta}</p>
                </div>
                <span className="material-symbols-outlined text-primary" aria-hidden="true">
                  verified
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
