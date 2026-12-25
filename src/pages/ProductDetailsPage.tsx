import React, { useEffect, useState } from 'react';
import {
  PAKISTANI_CITIES,
  PAKISTANI_UNIVERSITIES,
  formatPkr,
  getFrequentlyBoughtTogether,
} from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SafeImage } from '../components/SafeImage';

export function ProductDetailsPage() {
  const {
    products,
    navParams,
    navigate,
    addToCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    recentlyViewed,
    recordRecentlyViewed,
    addProductReview,
    user,
    showToast,
  } = useStore();

  const product =
    products.find((p) => p.id === navParams.productId) || products[0];

  const gallery =
    product.galleryImages && product.galleryImages.length > 0
      ? product.galleryImages
      : [product.image];

  const colors = product.colors && product.colors.length > 0 ? product.colors : [];
  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : [];

  const [activeImage, setActiveImage] = useState(gallery[0]);
  const [selectedColor, setSelectedColor] = useState<string>(colors[0] || '');
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0] || '');
  const [selectedVariant, setSelectedVariant] = useState<string>(
    product.variants[0] || 'Standard'
  );
  const [quantity, setQuantity] = useState(1);
  const [selectedCity, setSelectedCity] = useState(PAKISTANI_CITIES[0].name);

  // Frequently Bought Together checked IDs
  const fbtProducts = getFrequentlyBoughtTogether(product, products);
  const [bundleChecked, setBundleChecked] = useState<Record<string, boolean>>({});

  // Review submission state
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewAuthor, setReviewAuthor] = useState(user?.name || '');
  const [reviewUni, setReviewUni] = useState(
    user?.university || PAKISTANI_UNIVERSITIES[0]
  );
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    recordRecentlyViewed(product.id);
    const nextGallery =
      product.galleryImages && product.galleryImages.length > 0
        ? product.galleryImages
        : [product.image];
    setActiveImage(nextGallery[0]);
    setSelectedColor(product.colors?.[0] || '');
    setSelectedSize(product.sizes?.[0] || '');
    setSelectedVariant(product.variants[0] || 'Standard');
    setQuantity(1);

    const fbt = getFrequentlyBoughtTogether(product, products);
    const initBundle: Record<string, boolean> = {};
    fbt.forEach((p) => {
      initBundle[p.id] = true;
    });
    setBundleChecked(initBundle);
  }, [product.id]);

  const effectiveVariant =
    colors.length > 0 && sizes.length > 0
      ? `${selectedColor} · ${selectedSize}`
      : colors.length > 0
      ? selectedColor
      : sizes.length > 0
      ? selectedSize
      : selectedVariant;

  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const cityInfo =
    PAKISTANI_CITIES.find((c) => c.name === selectedCity) || PAKISTANI_CITIES[0];

  const discountPercent =
    product.originalPricePkr && product.originalPricePkr > product.pricePkr
      ? Math.round(
          ((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) * 100
        )
      : null;

  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const recentItems = recentlyViewed
    .filter((id) => id !== product.id)
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 4);

  const handleBuyNowCod = () => {
    addToCart(product.id, effectiveVariant, quantity);
    navigate('cart');
  };

  const handleAddBundle = () => {
    addToCart(product.id, effectiveVariant, 1);
    let addedExtras = 0;
    fbtProducts.forEach((item) => {
      if (bundleChecked[item.id]) {
        addToCart(item.id, item.variants[0], 1);
        addedExtras += 1;
      }
    });
    showToast(`Added bundle (${1 + addedExtras} items) to your cart`, 'success');
  };

  const bundleTotal =
    product.pricePkr +
    fbtProducts
      .filter((item) => bundleChecked[item.id])
      .reduce((sum, item) => sum + item.pricePkr, 0);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Product link copied for classmates', 'info');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor.trim() || !reviewComment.trim()) return;
    addProductReview(product.id, {
      author: reviewAuthor.trim(),
      university: reviewUni.split('—')[0].trim(),
      rating: reviewRating,
      comment: reviewComment.trim(),
    });
    setReviewComment('');
    setReviewOpen(false);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-label text-label-md text-on-surface-variant">
        <button
          type="button"
          onClick={() => navigate('home')}
          className="hover:text-primary cursor-pointer"
        >
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate('shop', { category: product.category })}
          className="hover:text-primary cursor-pointer"
        >
          {product.categoryLabel}
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate('shop', { brand: product.brand })}
          className="hover:text-primary cursor-pointer"
        >
          {product.brand}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-on-surface truncate">{product.name}</span>
      </nav>

      {/* Main Purchase Module */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 flex flex-col gap-3 lg:sticky lg:top-24">
          <div className="bg-white border border-outline-variant rounded-xl overflow-hidden">
            <div className="aspect-square bg-white p-4 relative">
              <SafeImage
                src={activeImage}
                alt={product.name}
                fallbackLabel={product.name}
                className="w-full h-full object-contain"
              />
              {product.badge && (
                <span className="absolute top-4 start-4 px-3 py-1 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-md">
                  {product.badge}
                </span>
              )}
            </div>
          </div>

          {gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  aria-label={`View angle ${idx + 1}`}
                  className={`w-20 h-20 rounded-lg overflow-hidden bg-white p-1 border-2 shrink-0 cursor-pointer transition-all ${
                    activeImage === imgUrl
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-outline-variant opacity-80 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    className="w-full h-full object-contain"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-surface-container-lowest border border-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => navigate('shop', { brand: product.brand })}
              className="font-label text-label-md text-primary uppercase tracking-wider hover:underline cursor-pointer"
            >
              {product.brand} · {product.subCategory}
            </button>
            <div className="flex items-center gap-1 text-tertiary font-label text-label-md tabular-nums">
              <span
                className="material-symbols-outlined material-symbols-filled text-title-md"
                aria-hidden="true"
              >
                star
              </span>
              <span>
                {product.rating.toFixed(1)} · {product.reviewCount} verified reviews
              </span>
            </div>
          </div>

          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            {product.name}
          </h1>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-headline text-headline-md text-primary tabular-nums">
              {formatPkr(product.pricePkr)}
            </span>
            {product.originalPricePkr && (
              <span className="font-body text-body-lg text-on-surface-variant line-through tabular-nums">
                {formatPkr(product.originalPricePkr)}
              </span>
            )}
            {discountPercent && (
              <span className="px-2.5 py-0.5 rounded-full bg-tertiary-container text-on-tertiary-container font-label text-label-md tabular-nums">
                Save {discountPercent}%
              </span>
            )}
            <span className="ms-auto font-label text-label-md text-success">
              {product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}
            </span>
          </div>

          <p className="font-body text-body-md text-on-surface-variant leading-relaxed">
            {product.description}
          </p>

          {/* Color Selector */}
          {colors.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <span className="font-label text-label-md text-on-surface">
                Color / Finish: <strong className="text-primary">{selectedColor}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-full font-label text-label-md border transition-colors cursor-pointer ${
                      selectedColor === color
                        ? 'bg-secondary-container border-primary text-on-secondary-container'
                        : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-primary'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Size / Storage / Capacity Selector */}
          {sizes.length > 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <span className="font-label text-label-md text-on-surface">
                Size / Edition: <strong className="text-primary">{selectedSize}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 rounded-full font-label text-label-md border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-secondary-container border-primary text-on-secondary-container'
                        : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-primary'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Fallback Variant Selector when no separate colors/sizes */}
          {colors.length === 0 && sizes.length === 0 && (
            <div className="flex flex-col gap-2 pt-1">
              <span className="font-label text-label-md text-on-surface">
                Option: <strong className="text-primary">{selectedVariant}</strong>
              </span>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-4 py-2 rounded-full font-label text-label-md border transition-colors cursor-pointer ${
                      selectedVariant === variant
                        ? 'bg-secondary-container border-primary text-on-secondary-container'
                        : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-primary'
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity & Buy Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-full border border-outline-variant bg-surface-container-low">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-10 h-10 inline-flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  remove
                </span>
              </button>
              <span className="w-8 text-center font-label text-label-lg tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="w-10 h-10 inline-flex items-center justify-center text-on-surface hover:text-primary cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product.id, effectiveVariant, quantity)}
              disabled={product.stock === 0}
              className="flex-1 min-w-[150px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_shopping_cart
              </span>
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              onClick={handleBuyNowCod}
              disabled={product.stock === 0}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-lg hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <span>Buy Now (COD)</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`w-11 h-11 rounded-full border inline-flex items-center justify-center cursor-pointer ${
                isWishlisted
                  ? 'border-primary bg-secondary-container text-primary'
                  : 'border-outline-variant text-on-surface-variant hover:border-primary'
              }`}
            >
              <span
                className={`material-symbols-outlined text-title-md ${
                  isWishlisted ? 'material-symbols-filled' : ''
                }`}
                aria-hidden="true"
              >
                favorite
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              aria-label="Compare product"
              className={`w-11 h-11 rounded-full border inline-flex items-center justify-center cursor-pointer ${
                isCompared
                  ? 'border-primary bg-secondary-container text-primary'
                  : 'border-outline-variant text-on-surface-variant hover:border-primary'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                compare_arrows
              </span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label="Copy link"
              className="w-11 h-11 rounded-full border border-outline-variant text-on-surface-variant hover:border-primary inline-flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                share
              </span>
            </button>
          </div>

          {/* Courier & Open-Parcel Inspection Estimator */}
          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-4 flex flex-col gap-3 mt-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-label text-label-lg text-on-surface">
                <span className="material-symbols-outlined text-primary" aria-hidden="true">
                  local_shipping
                </span>
                <span>Hostel &amp; Home COD Estimator</span>
              </div>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Select city for delivery estimate"
                className="rounded-full bg-surface-container-lowest border border-outline-variant px-3 py-1 font-label text-label-md text-on-surface"
              >
                {PAKISTANI_CITIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="font-body text-body-md text-on-surface-variant">
              Estimated arrival in <strong className="text-on-surface">{selectedCity}</strong>:{' '}
              <span className="text-primary font-label">{cityInfo.courierEta}</span> · Free shipping on orders PKR 1,500+.
            </p>
            <div className="flex items-center gap-2 pt-2 border-t border-outline-variant font-label text-label-md text-on-surface">
              <span className="material-symbols-outlined text-primary text-title-md" aria-hidden="true">
                verified_user
              </span>
              <span>7-Day Campus Replacement &amp; Open-Parcel Check on TCS / Leopards</span>
            </div>
          </div>

          {/* Specifications */}
          <div className="pt-2">
            <h2 className="font-headline text-title-md text-on-surface mb-3">
              Specifications
            </h2>
            <dl className="divide-y divide-outline-variant border border-outline-variant rounded-lg overflow-hidden">
              <div className="px-4 py-2.5 flex items-center justify-between gap-4 bg-surface-container-lowest">
                <dt className="font-label text-label-md text-on-surface-variant">Brand</dt>
                <dd className="font-body text-body-md text-on-surface text-end">{product.brand}</dd>
              </div>
              {product.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="px-4 py-2.5 flex items-center justify-between gap-4 bg-surface-container-lowest"
                >
                  <dt className="font-label text-label-md text-on-surface-variant">
                    {spec.label}
                  </dt>
                  <dd className="font-body text-body-md text-on-surface text-end">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Frequently Bought Together Bundle */}
      {fbtProducts.length > 0 && (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-headline text-title-lg text-on-surface">
                Frequently Bought Together
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Combine essential companions in one Cash on Delivery shipment
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddBundle}
              className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container cursor-pointer whitespace-nowrap tabular-nums"
            >
              Add Bundle to Cart · {formatPkr(bundleTotal)}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-surface-container-low border border-primary/40 flex items-center gap-3">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-white p-1 border border-outline-variant/50 shrink-0">
                <SafeImage src={product.image} alt={product.name} className="w-full h-full object-contain" />
              </div>
              <div className="min-w-0 flex-1">
                <span className="font-label text-label-md text-primary">This Item</span>
                <p className="font-title text-label-lg text-on-surface truncate">{product.name}</p>
                <p className="font-headline text-label-lg text-primary tabular-nums">
                  {formatPkr(product.pricePkr)}
                </p>
              </div>
            </div>

            {fbtProducts.map((item) => (
              <label
                key={item.id}
                className="p-4 rounded-xl bg-surface-container-low border border-outline-variant hover:border-primary flex items-center gap-3 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(bundleChecked[item.id])}
                  onChange={(e) =>
                    setBundleChecked((prev) => ({
                      ...prev,
                      [item.id]: e.target.checked,
                    }))
                  }
                  className="rounded border-outline-variant text-primary focus:ring-primary shrink-0"
                />
                <div className="w-16 h-16 rounded-lg overflow-hidden bg-white p-1 border border-outline-variant/50 shrink-0">
                  <SafeImage src={item.image} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="font-label text-label-md text-on-surface-variant">{item.brand}</span>
                  <p className="font-title text-label-lg text-on-surface truncate">{item.name}</p>
                  <p className="font-headline text-label-lg text-primary tabular-nums">
                    {formatPkr(item.pricePkr)}
                  </p>
                </div>
              </label>
            ))}
          </div>
        </section>
      )}

      {/* Verified Customer Reviews + Submission Form */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-on-surface">
              Customer Reviews &amp; Ratings ({product.reviews.length})
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Feedback from customers who ordered with Cash on Delivery
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReviewOpen((prev) => !prev)}
            className="px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md hover:opacity-90 cursor-pointer"
          >
            {reviewOpen ? 'Cancel Review' : 'Write a Customer Review'}
          </button>
        </div>

        {reviewOpen && (
          <form
            onSubmit={handleReviewSubmit}
            className="p-4 rounded-xl bg-surface-container-low border border-outline-variant grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            <div>
              <label className="block font-label text-label-md text-on-surface mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                placeholder="e.g. Bilal Ahmed"
                className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div>
              <label className="block font-label text-label-md text-on-surface mb-1">
                University / City
              </label>
              <select
                value={reviewUni}
                onChange={(e) => setReviewUni(e.target.value)}
                className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body text-body-md"
              >
                {PAKISTANI_UNIVERSITIES.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-label text-label-md text-on-surface mb-1">
                Star Rating
              </label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body text-body-md"
              >
                <option value={5}>5 Stars — Excellent</option>
                <option value={4}>4 Stars — Very Good</option>
                <option value={3}>3 Stars — Solid</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="block font-label text-label-md text-on-surface mb-1">
                Your Experience
              </label>
              <textarea
                rows={2}
                required
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was the build quality and courier delivery?"
                className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body text-body-md"
              />
            </div>
            <div className="md:col-span-3 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
              >
                Post Review
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {product.reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-md text-on-surface">
                  {rev.author}
                </span>
                <span className="font-label text-label-md text-primary">
                  {rev.university}
                </span>
              </div>
              <div className="flex items-center gap-1 text-tertiary text-label-md">
                {Array.from({ length: rev.rating }).map((_, idx) => (
                  <span
                    key={idx}
                    className="material-symbols-outlined material-symbols-filled text-sm"
                    aria-hidden="true"
                  >
                    star
                  </span>
                ))}
                <span className="text-on-surface-variant ms-2">{rev.date}</span>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">{rev.comment}</p>
            </div>
          ))}
        </div>
      </section>

      {related.length > 0 && (
        <section className="flex flex-col gap-5">
          <h2 className="font-headline text-headline-md text-on-surface">
            Related Products in {product.categoryLabel}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {recentItems.length > 0 && (
        <section className="flex flex-col gap-5">
          <h2 className="font-headline text-headline-md text-on-surface">
            Recently Viewed Products
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {recentItems.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
