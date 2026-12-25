import React from 'react';
import { formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const {
    navigate,
    addToCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    t,
  } = useStore();
  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const discountPercent =
    product.originalPricePkr && product.originalPricePkr > product.pricePkr
      ? Math.round(
          ((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) * 100
        )
      : null;

  return (
    <article className="group bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden flex flex-col justify-between h-full hover:border-primary hover:-translate-y-0.5 hover:shadow-md transition-all duration-200">
      <button
        type="button"
        onClick={() => navigate('product', { productId: product.id })}
        className="p-4 flex flex-col gap-2 flex-1 text-start cursor-pointer"
      >
        <div className="relative w-full aspect-square rounded bg-white border border-outline-variant/40 p-2 overflow-hidden">
          <SafeImage
            src={product.image}
            alt={product.name}
            fallbackLabel={product.name}
            className="w-full h-full object-contain group-hover:scale-[1.04] transition-transform duration-300"
          />
          {product.badge && (
            <span
              className={`absolute top-2.5 start-2.5 px-2.5 py-0.5 rounded-full font-label text-label-md ${
                product.badgeTone === 'secondary'
                  ? 'bg-secondary-container text-on-secondary-container'
                  : 'bg-tertiary-container text-on-tertiary-container'
              }`}
            >
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-label text-label-md text-primary truncate">
            {product.brand}
          </span>
          <div className="flex items-center gap-1 text-tertiary font-label text-label-md tabular-nums shrink-0">
            <span
              className="material-symbols-outlined material-symbols-filled text-title-md"
              aria-hidden="true"
            >
              star
            </span>
            <span>
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>
        </div>

        <h3 className="font-title text-title-md text-on-surface line-clamp-2">
          {product.name}
        </h3>

        <p className="font-label text-label-md text-on-surface-variant truncate">
          {product.subCategory}
          {product.sizes && product.sizes.length > 0
            ? ` · ${product.sizes.length} sizes`
            : product.colors && product.colors.length > 1
            ? ` · ${product.colors.length} colors`
            : ''}
        </p>

        <div className="flex items-baseline gap-2 mt-auto pt-1 flex-wrap">
          <span className="font-headline text-title-lg text-primary tabular-nums">
            {formatPkr(product.pricePkr)}
          </span>
          {product.originalPricePkr && (
            <span className="font-body text-body-md text-on-surface-variant line-through tabular-nums">
              {formatPkr(product.originalPricePkr)}
            </span>
          )}
          {discountPercent && (
            <span className="ms-auto font-label text-label-md text-success tabular-nums">
              -{discountPercent}%
            </span>
          )}
        </div>
      </button>

      <footer className="p-4 pt-0 flex flex-col gap-2">
        <div className="flex items-center justify-between font-label text-label-md">
          <span className={product.stock > 0 ? 'text-success' : 'text-error'}>
            {product.stock > 8
              ? 'In Stock'
              : product.stock > 0
              ? `Only ${product.stock} left`
              : 'Out of Stock'}
          </span>
          <button
            type="button"
            onClick={() => navigate('product', { productId: product.id })}
            className="text-primary hover:underline cursor-pointer"
          >
            View Details
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => addToCart(product.id, product.variants[0], 1)}
            disabled={product.stock === 0}
            className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container disabled:opacity-50 transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            {product.stock === 0 ? 'Out of Stock' : t('add_to_cart')}
          </button>

          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label={isCompared ? 'Remove from compare' : 'Compare product'}
            title={isCompared ? 'In comparison' : 'Compare'}
            className={`w-9 h-9 inline-flex items-center justify-center rounded-full border transition-colors duration-150 cursor-pointer shrink-0 ${
              isCompared
                ? 'border-primary bg-secondary-container text-primary'
                : 'border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              compare_arrows
            </span>
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-9 h-9 inline-flex items-center justify-center rounded-full border transition-colors duration-150 cursor-pointer shrink-0 ${
              isWishlisted
                ? 'border-primary bg-secondary-container text-primary'
                : 'border-outline-variant text-on-surface-variant hover:text-primary hover:border-primary'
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
        </div>
      </footer>
    </article>
  );
}
