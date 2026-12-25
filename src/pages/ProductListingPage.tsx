import React, { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { CategorySlug, DealFilterKey } from '../types/store';
import { ProductCard } from '../components/ProductCard';
import { matchesProductSearch } from '../utils/searchFilter';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'rating';

const PAGE_SIZE = 24;

export function ProductListingPage() {
  const { products, navParams, lang } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<CategorySlug>(
    navParams.category || 'all'
  );
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>(
    navParams.subCategory || 'all'
  );
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    navParams.brand ? [navParams.brand] : []
  );
  const [dealFilter, setDealFilter] = useState<DealFilterKey>(navParams.deal || 'all');
  const [searchQuery, setSearchQuery] = useState(navParams.query || '');
  const [minPriceInput, setMinPriceInput] = useState<string>('');
  const [maxPriceInput, setMaxPriceInput] = useState<string>('');
  const [minRating, setMinRating] = useState<number>(0);
  const [discountMode, setDiscountMode] = useState<'all' | 'onsale' | '15plus'>('all');
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [page, setPage] = useState<number>(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);

  useEffect(() => {
    if (navParams.category) {
      setSelectedCategory(navParams.category);
    } else if (navParams.query || navParams.brand || navParams.deal) {
      setSelectedCategory('all');
    }
    setSelectedSubCategory(navParams.subCategory || 'all');
    setSelectedBrands(navParams.brand ? [navParams.brand] : []);
    setDealFilter(navParams.deal || 'all');
    if (navParams.query !== undefined) {
      setSearchQuery(navParams.query);
    }
    setSelectedColor('all');
    setSelectedSize('all');
    setPage(1);
  }, [
    navParams.category,
    navParams.subCategory,
    navParams.brand,
    navParams.deal,
    navParams.query,
  ]);

  const activeCategoryMeta = CATEGORIES.find((c) => c.slug === selectedCategory);
  const availableSubCategories = activeCategoryMeta?.subCategories || [];

  // Pool within current category/search to derive dynamic brand, color, and size facets
  const facetPool = useMemo(() => {
    return products
      .filter((p) => (selectedCategory === 'all' ? true : p.category === selectedCategory))
      .filter((p) =>
        selectedSubCategory === 'all' ? true : p.subCategory === selectedSubCategory
      );
  }, [products, selectedCategory, selectedSubCategory]);

  const availableBrands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of facetPool) {
      counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [facetPool]);

  const availableColors = useMemo(() => {
    const set = new Set<string>();
    for (const p of facetPool) {
      (p.colors || []).forEach((c) => set.add(c));
    }
    return Array.from(set).slice(0, 18);
  }, [facetPool]);

  const availableSizes = useMemo(() => {
    const set = new Set<string>();
    for (const p of facetPool) {
      (p.sizes || []).forEach((s) => set.add(s));
    }
    return Array.from(set).slice(0, 18);
  }, [facetPool]);

  const handleSelectCategory = (slug: CategorySlug) => {
    setSelectedCategory(slug);
    setSelectedSubCategory('all');
    setSelectedColor('all');
    setSelectedSize('all');
    setPage(1);
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
    setPage(1);
  };

  const filtered = useMemo(() => {
    const minVal = minPriceInput.trim() ? Number(minPriceInput) : 0;
    const maxVal = maxPriceInput.trim() ? Number(maxPriceInput) : Infinity;

    return products
      .filter((p) => (selectedCategory === 'all' ? true : p.category === selectedCategory))
      .filter((p) =>
        selectedSubCategory === 'all' ? true : p.subCategory === selectedSubCategory
      )
      .filter((p) => matchesProductSearch(p, searchQuery))
      .filter((p) =>
        selectedBrands.length === 0 ? true : selectedBrands.includes(p.brand)
      )
      .filter((p) => {
        if (dealFilter === 'flash') return Boolean(p.isFlashSale);
        if (dealFilter === 'bestsellers') return Boolean(p.isBestSeller);
        if (dealFilter === 'trending') return Boolean(p.isTrending);
        if (dealFilter === 'new') return Boolean(p.isNewArrival);
        if (dealFilter === 'student') return Boolean(p.studentDiscountExtra);
        return true;
      })
      .filter((p) => p.pricePkr >= minVal && p.pricePkr <= maxVal)
      .filter((p) => p.rating >= minRating)
      .filter((p) => {
        if (discountMode === 'onsale') {
          return Boolean(p.originalPricePkr && p.originalPricePkr > p.pricePkr);
        }
        if (discountMode === '15plus') {
          if (!p.originalPricePkr || p.originalPricePkr <= p.pricePkr) return false;
          const pct = ((p.originalPricePkr - p.pricePkr) / p.originalPricePkr) * 100;
          return pct >= 15;
        }
        return true;
      })
      .filter((p) => (inStockOnly ? p.stock > 0 : true))
      .filter((p) =>
        selectedColor === 'all'
          ? true
          : (p.colors || []).includes(selectedColor)
      )
      .filter((p) =>
        selectedSize === 'all' ? true : (p.sizes || []).includes(selectedSize)
      )
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.pricePkr - b.pricePkr;
        if (sortBy === 'price-desc') return b.pricePkr - a.pricePkr;
        if (sortBy === 'rating') return b.rating - a.rating || b.reviewCount - a.reviewCount;
        if (sortBy === 'newest') return b.createdAtIndex - a.createdAtIndex;
        return (
          (b.featured ? 2 : 0) +
          (b.isBestSeller ? 1 : 0) -
          ((a.featured ? 2 : 0) + (a.isBestSeller ? 1 : 0)) ||
          b.reviewCount - a.reviewCount
        );
      });
  }, [
    products,
    selectedCategory,
    selectedSubCategory,
    searchQuery,
    selectedBrands,
    dealFilter,
    minPriceInput,
    maxPriceInput,
    minRating,
    discountMode,
    inStockOnly,
    selectedColor,
    selectedSize,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedSubCategory('all');
    setSelectedBrands([]);
    setDealFilter('all');
    setSearchQuery('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setMinRating(0);
    setDiscountMode('all');
    setInStockOnly(false);
    setSelectedColor('all');
    setSelectedSize('all');
    setSortBy('featured');
    setPage(1);
  };

  const applyBudgetPreset = (min: string, max: string) => {
    setMinPriceInput(min);
    setMaxPriceInput(max);
    setPage(1);
  };

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedSubCategory !== 'all' ? 1 : 0) +
    selectedBrands.length +
    (dealFilter !== 'all' ? 1 : 0) +
    (minPriceInput || maxPriceInput ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (discountMode !== 'all' ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (selectedColor !== 'all' ? 1 : 0) +
    (selectedSize !== 'all' ? 1 : 0);

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      {/* Page Heading & Sort Bar */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-5">
        <div>
          <p className="font-label text-label-md text-primary">
            Verified Catalog · Cash on Delivery Pakistan
          </p>
          <h1 className="font-headline text-headline-lg text-on-surface mt-0.5">
            {searchQuery
              ? `Search: “${searchQuery}”`
              : selectedBrands.length === 1
              ? `${selectedBrands[0]} Storefront`
              : activeCategoryMeta && selectedCategory !== 'all'
              ? lang === 'ur'
                ? activeCategoryMeta.nameUr
                : activeCategoryMeta.name
              : 'All Campus & Lifestyle Products'}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant tabular-nums">
            Showing {filtered.length} of {products.length} products
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-md text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              tune
            </span>
            <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
          </button>

          <label htmlFor="sort-select" className="font-label text-label-md text-on-surface-variant">
            Sort by
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortKey);
              setPage(1);
            }}
            className="rounded-full bg-surface-container-lowest border border-outline-variant px-4 py-2 font-label text-label-md text-on-surface focus:outline-none focus:border-primary"
          >
            <option value="featured">Featured &amp; Popularity</option>
            <option value="price-asc">Price: Low to High (PKR)</option>
            <option value="price-desc">Price: High to Low (PKR)</option>
            <option value="newest">Newest Arrivals</option>
            <option value="rating">Customer Rating (Highest)</option>
          </select>
        </div>
      </div>

      {/* Horizontal 15-Category Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.slug;
          const count =
            cat.slug === 'all'
              ? products.length
              : products.filter((p) => p.category === cat.slug).length;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleSelectCategory(cat.slug)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {cat.icon}
              </span>
              <span>{lang === 'ur' ? cat.nameUr : cat.name}</span>
              <span className="opacity-75 tabular-nums">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Sub-Category Chips when a Category is Active */}
      {availableSubCategories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <span className="font-label text-label-md text-on-surface-variant shrink-0">
            Sub-category:
          </span>
          <button
            type="button"
            onClick={() => {
              setSelectedSubCategory('all');
              setPage(1);
            }}
            className={`shrink-0 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
              selectedSubCategory === 'all'
                ? 'bg-secondary-container text-on-secondary-container'
                : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:border-primary'
            }`}
          >
            All {activeCategoryMeta?.name}
          </button>
          {availableSubCategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => {
                setSelectedSubCategory(sub);
                setPage(1);
              }}
              className={`shrink-0 px-3.5 py-1.5 rounded-full font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                selectedSubCategory === sub
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:border-primary'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Main Layout: Sidebar Filters + Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Multi-Faceted Filter Sidebar */}
        <aside
          className={`lg:col-span-3 bg-surface-container-lowest border border-outline-variant rounded-xl p-5 flex-col gap-5 ${
            mobileFiltersOpen ? 'flex' : 'hidden lg:flex'
          }`}
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <h2 className="font-headline text-title-md text-on-surface">
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="font-label text-label-md text-primary hover:underline cursor-pointer"
            >
              Reset All
            </button>
          </div>

          {/* Search Within Catalog */}
          <div>
            <label htmlFor="shop-search" className="block font-label text-label-md text-on-surface mb-1.5">
              Keyword Search
            </label>
            <div className="relative">
              <span
                className="material-symbols-outlined text-outline absolute start-3 top-1/2 -translate-y-1/2 text-title-md pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                id="shop-search"
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="e.g. Nike, Samsung, bag, earbuds..."
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant ps-9 pe-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Price Range (PKR) */}
          <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
            <span className="font-label text-label-md text-on-surface">Price Range (PKR)</span>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={minPriceInput}
                onChange={(e) => {
                  setMinPriceInput(e.target.value);
                  setPage(1);
                }}
                placeholder="Min PKR"
                aria-label="Minimum price PKR"
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-2.5 py-1.5 font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary"
              />
              <input
                type="number"
                min={0}
                value={maxPriceInput}
                onChange={(e) => {
                  setMaxPriceInput(e.target.value);
                  setPage(1);
                }}
                placeholder="Max PKR"
                aria-label="Maximum price PKR"
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-2.5 py-1.5 font-mono text-mono-md text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { label: '< 2,500', min: '', max: '2500' },
                { label: '2.5k–10k', min: '2500', max: '10000' },
                { label: '10k–50k', min: '10000', max: '50000' },
                { label: '50k+', min: '50000', max: '' },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => applyBudgetPreset(preset.min, preset.max)}
                  className={`px-2.5 py-1 rounded-full font-label text-label-md border cursor-pointer ${
                    minPriceInput === preset.min && maxPriceInput === preset.max
                      ? 'bg-secondary-container border-primary text-on-secondary-container'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Collection / Deals */}
          <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
            <span className="font-label text-label-md text-on-surface">Deals &amp; Collections</span>
            <select
              aria-label="Filter by collection"
              value={dealFilter}
              onChange={(e) => {
                setDealFilter(e.target.value as DealFilterKey);
                setPage(1);
              }}
              className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="all">All Collections</option>
              <option value="flash">Flash Sales</option>
              <option value="bestsellers">Best Sellers</option>
              <option value="trending">Trending Now</option>
              <option value="new">New Arrivals</option>
              <option value="student">Student Extra Discounts</option>
            </select>
          </div>

          {/* Brands */}
          <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
            <span className="font-label text-label-md text-on-surface">Brand</span>
            <div className="max-h-48 overflow-y-auto flex flex-col gap-1.5 pe-1">
              {availableBrands.map(([brand, count]) => (
                <label
                  key={brand}
                  className="flex items-center justify-between gap-2 font-body text-body-md text-on-surface cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2 truncate">
                    <input
                      type="checkbox"
                      checked={selectedBrands.includes(brand)}
                      onChange={() => toggleBrand(brand)}
                      className="rounded border-outline-variant text-primary focus:ring-primary"
                    />
                    <span className="truncate">{brand}</span>
                  </span>
                  <span className="font-label text-label-md text-on-surface-variant tabular-nums">
                    {count}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Customer Rating */}
          <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
            <span className="font-label text-label-md text-on-surface">Customer Rating</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'All', val: 0 },
                { label: '4.5★ & up', val: 4.5 },
                { label: '4.8★ & up', val: 4.8 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => {
                    setMinRating(opt.val);
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-full font-label text-label-md border cursor-pointer ${
                    minRating === opt.val
                      ? 'bg-secondary-container border-primary text-on-secondary-container'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Discount & Availability */}
          <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
            <span className="font-label text-label-md text-on-surface">
              Discount &amp; Availability
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'Any Price' },
                { id: 'onsale', label: 'On Sale' },
                { id: '15plus', label: '15%+ Off' },
              ].map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setDiscountMode(d.id as 'all' | 'onsale' | '15plus');
                    setPage(1);
                  }}
                  className={`px-3 py-1 rounded-full font-label text-label-md border cursor-pointer ${
                    discountMode === d.id
                      ? 'bg-secondary-container border-primary text-on-secondary-container'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-primary'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 font-label text-label-md text-on-surface pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-outline-variant text-primary focus:ring-primary"
              />
              <span>In Stock Only</span>
            </label>
          </div>

          {/* Dynamic Size Filter */}
          {availableSizes.length > 0 && (
            <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
              <span className="font-label text-label-md text-on-surface">Size / Capacity</span>
              <select
                aria-label="Filter by size"
                value={selectedSize}
                onChange={(e) => {
                  setSelectedSize(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="all">All Sizes</option>
                {availableSizes.map((sz) => (
                  <option key={sz} value={sz}>
                    {sz}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Dynamic Color Filter */}
          {availableColors.length > 0 && (
            <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant">
              <span className="font-label text-label-md text-on-surface">Color / Finish</span>
              <select
                aria-label="Filter by color"
                value={selectedColor}
                onChange={(e) => {
                  setSelectedColor(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface focus:outline-none focus:border-primary"
              >
                <option value="all">All Colors</option>
                {availableColors.map((col) => (
                  <option key={col} value={col}>
                    {col}
                  </option>
                ))}
              </select>
            </div>
          )}
        </aside>

        {/* Right Column: Active Filter Summary + Grid + Pagination */}
        <div className="lg:col-span-9 flex flex-col gap-6">
          {activeFilterCount > 0 && (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl px-4 py-3 flex flex-wrap items-center gap-2">
              <span className="font-label text-label-md text-on-surface-variant">Active:</span>
              {selectedBrands.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => toggleBrand(b)}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md cursor-pointer"
                >
                  <span>{b}</span>
                  <span>×</span>
                </button>
              ))}
              {(minPriceInput || maxPriceInput) && (
                <button
                  type="button"
                  onClick={() => applyBudgetPreset('', '')}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md cursor-pointer"
                >
                  <span>
                    {minPriceInput ? formatPkr(Number(minPriceInput)) : 'PKR 0'} –{' '}
                    {maxPriceInput ? formatPkr(Number(maxPriceInput)) : 'Any'}
                  </span>
                  <span>×</span>
                </button>
              )}
              {dealFilter !== 'all' && (
                <button
                  type="button"
                  onClick={() => setDealFilter('all')}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md cursor-pointer"
                >
                  <span>Deal: {dealFilter}</span>
                  <span>×</span>
                </button>
              )}
              <button
                type="button"
                onClick={resetFilters}
                className="ms-auto font-label text-label-md text-primary hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          {paginated.length === 0 ? (
            <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-12 text-center flex flex-col items-center gap-3">
              <span className="material-symbols-outlined text-4xl text-outline" aria-hidden="true">
                search_off
              </span>
              <h2 className="font-headline text-title-lg text-on-surface">
                No Products Found
              </h2>
              <p className="font-body text-body-md text-on-surface-variant max-w-md">
                We couldn’t find products matching all selected filters. Try clearing a brand, widening your PKR budget, or resetting filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch">
                {paginated.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </section>

              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-outline-variant"
                >
                  <p className="font-label text-label-md text-on-surface-variant tabular-nums">
                    Page {currentPage} of {totalPages} ({filtered.length} products)
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => {
                        setPage((p) => Math.max(1, p - 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-md disabled:opacity-40 hover:border-primary cursor-pointer"
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const pageNum = idx + 1;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => {
                            setPage(pageNum);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`w-9 h-9 rounded-full font-label text-label-md tabular-nums cursor-pointer ${
                            currentPage === pageNum
                              ? 'bg-primary text-on-primary'
                              : 'bg-surface-container-lowest border border-outline-variant text-on-surface hover:border-primary'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => {
                        setPage((p) => Math.min(totalPages, p + 1));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="px-4 py-2 rounded-full bg-surface-container-lowest border border-outline-variant font-label text-label-md disabled:opacity-40 hover:border-primary cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
