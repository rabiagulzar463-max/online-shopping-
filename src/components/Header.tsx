import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES, POPULAR_BRANDS, STITCH_IMAGES, formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { RouteKey } from '../types/store';
import { matchesProductSearch } from '../utils/searchFilter';
import { SafeImage } from './SafeImage';

export function Header() {
  const {
    route,
    navigate,
    lang,
    toggleLanguage,
    t,
    products,
    cartCount,
    setCartDrawerOpen,
    wishlistCount,
    compareIds,
    setCompareModalOpen,
    user,
  } = useStore();

  const [searchInput, setSearchInput] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(e.target as Node)
      ) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const suggestions = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (q.length < 2) return null;

    const matchingCats = CATEGORIES.filter(
      (c) =>
        c.slug !== 'all' &&
        (c.name.toLowerCase().includes(q) ||
          c.subCategories.some((s) => s.toLowerCase().includes(q)))
    ).slice(0, 3);

    const matchingBrands = POPULAR_BRANDS.filter((b) =>
      b.name.toLowerCase().includes(q)
    ).slice(0, 3);

    const matchingProducts = products
      .filter((p) => matchesProductSearch(p, q))
      .slice(0, 6);

    return {
      matchingCats,
      matchingBrands,
      matchingProducts,
      totalProductHits: products.filter((p) => matchesProductSearch(p, q)).length,
    };
  }, [searchInput, products]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    navigate('shop', { query: searchInput.trim() || undefined });
    setMobileMenuOpen(false);
  };

  const navItems: { key: RouteKey; label: string }[] = [
    { key: 'home', label: t('nav_home') },
    { key: 'categories', label: t('nav_categories') },
    { key: 'shop', label: t('nav_shop') },
    { key: 'track', label: t('nav_track') },
  ];

  const isActive = (key: RouteKey) =>
    route === key || (key === 'shop' && route === 'product');

  return (
    <>
      {/* Top Utility Bar */}
      <div className="bg-primary text-on-primary py-2 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <p className="font-label text-label-md">
            {lang === 'en' ? (
              <>
                Cash on Delivery across 45+ Pakistan Universities • Use code{' '}
                <button
                  type="button"
                  onClick={() => navigate('cart')}
                  className="font-mono underline hover:opacity-90 cursor-pointer"
                >
                  CAMPUS20
                </button>{' '}
                for 20% off
              </>
            ) : (
              t('promo_bar')
            )}
          </p>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              id="lang-toggle"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-md hover:opacity-90 transition-opacity duration-150 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-sm" aria-hidden="true">
                translate
              </span>
              <span>{lang === 'en' ? 'EN / اردو' : 'اردو / EN'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate(user ? 'profile' : 'auth')}
              className="font-label text-label-md hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              {user ? user.name.split(' ')[0] : t('sign_in')}
            </button>
          </div>
        </div>
      </div>

      {/* Shared Sticky Header */}
      <header className="sticky top-0 z-40 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-2.5 shrink-0 text-start cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-primary text-on-primary inline-flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                shopping_bag
              </span>
            </span>
            <span className="flex flex-col">
              <span className="font-headline text-title-lg text-on-surface leading-none whitespace-nowrap">
                {t('brand')}
              </span>
              <span className="font-label text-label-md text-primary whitespace-nowrap">
                {t('tagline')}
              </span>
            </span>
          </button>

          {/* Search with Live Autocomplete */}
          <div ref={searchWrapperRef} className="flex-1 max-w-md hidden md:block relative">
            <form onSubmit={handleSearch} className="flex items-center relative">
              <span
                className="material-symbols-outlined text-outline absolute start-3.5 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchInput}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder={t('search_placeholder')}
                aria-label="Search campus products"
                className="w-full rounded-full bg-surface-container-low border border-outline-variant ps-10 pe-4 py-2 font-body text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
              />
            </form>

            {searchFocused && suggestions && (
              <div className="absolute top-full start-0 end-0 mt-2 bg-surface-container-lowest border border-outline-variant rounded-xl shadow-lg overflow-hidden z-50">
                {suggestions.matchingCats.length > 0 && (
                  <div className="p-2.5 border-b border-outline-variant flex flex-wrap gap-1.5">
                    {suggestions.matchingCats.map((cat) => (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          navigate('shop', { category: cat.slug });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md hover:opacity-90 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm" aria-hidden="true">
                          {cat.icon}
                        </span>
                        <span>{cat.name}</span>
                      </button>
                    ))}
                    {suggestions.matchingBrands.map((b) => (
                      <button
                        key={b.name}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          navigate('shop', { brand: b.name });
                        }}
                        className="px-2.5 py-1 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface hover:border-primary cursor-pointer"
                      >
                        Brand: {b.name}
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.matchingProducts.length === 0 ? (
                  <div className="p-4 text-center font-body text-body-md text-on-surface-variant">
                    No matching products for “{searchInput}”
                  </div>
                ) : (
                  <div className="divide-y divide-outline-variant max-h-80 overflow-y-auto">
                    {suggestions.matchingProducts.map((prod) => (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          navigate('product', { productId: prod.id });
                        }}
                        className="w-full px-3.5 py-2.5 flex items-center gap-3 hover:bg-surface-container-low text-start transition-colors cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded bg-white border border-outline-variant/40 p-0.5 overflow-hidden shrink-0">
                          <SafeImage
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full object-contain"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-title text-label-lg text-on-surface truncate">
                            {prod.name}
                          </p>
                          <p className="font-label text-label-md text-on-surface-variant truncate">
                            {prod.brand} · {prod.categoryLabel}
                          </p>
                        </div>
                        <span className="font-headline text-label-lg text-primary tabular-nums shrink-0">
                          {formatPkr(prod.pricePkr)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {suggestions.totalProductHits > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchFocused(false);
                      navigate('shop', { query: searchInput.trim() });
                    }}
                    className="w-full px-4 py-2.5 bg-surface-container-low border-t border-outline-variant font-label text-label-md text-primary hover:bg-secondary-container/40 text-center cursor-pointer"
                  >
                    View all {suggestions.totalProductHits} results for “{searchInput.trim()}”
                  </button>
                )}
              </div>
            )}
          </div>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-2">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => navigate(item.key)}
                className={`px-3.5 py-1.5 rounded-full font-label text-label-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive(item.key)
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'text-on-surface-variant hover:bg-surface-container-low'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {compareIds.length > 0 && (
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                aria-label="Compare selected products"
                className="relative w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant inline-flex items-center justify-center text-on-surface hover:border-primary transition-colors duration-150 cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  compare_arrows
                </span>
                <span className="absolute -top-1 -end-1 min-w-5 h-5 px-1 rounded-full bg-tertiary text-on-tertiary font-label text-label-md inline-flex items-center justify-center tabular-nums">
                  {compareIds.length}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('wishlist')}
              aria-label="Wishlist"
              className="relative w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant inline-flex items-center justify-center text-on-surface hover:border-primary transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                favorite
              </span>
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -end-1 min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center tabular-nums">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Shopping Cart"
              className="relative w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant inline-flex items-center justify-center text-on-surface hover:border-primary transition-colors duration-150 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                shopping_cart
              </span>
              <span
                id="header-cart-count"
                className="absolute -top-1 -end-1 min-w-5 h-5 px-1 rounded-full bg-primary text-on-primary font-label text-label-md inline-flex items-center justify-center tabular-nums"
              >
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate(user ? 'profile' : 'auth')}
              aria-label="Customer Profile"
              className="w-10 h-10 rounded-full border border-outline-variant overflow-hidden hover:border-primary transition-colors duration-150 cursor-pointer shrink-0"
            >
              <SafeImage
                src={user?.avatar || STITCH_IMAGES.avatarStudent}
                alt="Student Profile"
                fallbackIcon="person"
                className="w-full h-full object-cover"
              />
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="lg:hidden w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant inline-flex items-center justify-center text-on-surface hover:border-primary cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-outline-variant bg-surface-container-lowest px-4 py-4 flex flex-col gap-3">
            <form onSubmit={handleSearch} className="flex items-center relative md:hidden">
              <span
                className="material-symbols-outlined text-outline absolute start-3.5 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t('search_placeholder')}
                className="w-full rounded-full bg-surface-container-low border border-outline-variant ps-10 pe-4 py-2 font-body text-body-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary"
              />
            </form>
            <div className="flex flex-wrap gap-2">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    navigate(item.key);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3.5 py-2 rounded-full font-label text-label-lg cursor-pointer ${
                    isActive(item.key)
                      ? 'bg-secondary-container text-on-secondary-container'
                      : 'bg-surface-container-low text-on-surface-variant'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  navigate('admin');
                  setMobileMenuOpen(false);
                }}
                className="px-3.5 py-2 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-lg cursor-pointer"
              >
                Admin Portal
              </button>
              <button
                type="button"
                onClick={() => {
                  navigate('delivery');
                  setMobileMenuOpen(false);
                }}
                className="px-3.5 py-2 rounded-full bg-surface-container-low text-on-surface-variant font-label text-label-lg cursor-pointer"
              >
                Delivery Portal
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
