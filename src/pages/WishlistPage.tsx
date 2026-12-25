import React from 'react';
import { formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { SafeImage } from '../components/SafeImage';

export function WishlistPage() {
  const {
    products,
    wishlist,
    toggleWishlist,
    addToCart,
    moveAllWishlistToCart,
    navigate,
  } = useStore();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-5">
        <div>
          <p className="font-label text-label-md text-primary">Saved Items</p>
          <h1 className="font-headline text-headline-lg text-on-surface mt-0.5">
            Your Campus Wishlist
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {savedProducts.length} saved {savedProducts.length === 1 ? 'item' : 'items'} ready for semester checkout
          </p>
        </div>

        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={moveAllWishlistToCart}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-container transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shopping_cart
            </span>
            <span>Move All to Cart</span>
          </button>
        )}
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-12 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-outline" aria-hidden="true">
            favorite_border
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            Your wishlist is empty
          </h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Save laptops bags, study lamps, earbuds, or hoodies to compare prices before placing a Cash on Delivery order.
          </p>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="mt-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg cursor-pointer"
          >
            Explore Campus Deals
          </button>
        </div>
      ) : (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedProducts.map((product) => (
            <article
              key={product.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden flex flex-col justify-between"
            >
              <button
                type="button"
                onClick={() => navigate('product', { productId: product.id })}
                className="p-4 flex gap-4 text-start cursor-pointer"
              >
                <div className="w-24 h-24 rounded-lg bg-white border border-outline-variant/50 p-1.5 overflow-hidden shrink-0">
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    fallbackLabel={product.name}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex flex-col gap-1 flex-1 min-w-0">
                  <span className="font-label text-label-md text-primary">
                    {product.categoryLabel}
                  </span>
                  <h2 className="font-title text-title-md text-on-surface line-clamp-2">
                    {product.name}
                  </h2>
                  <div className="flex items-baseline gap-2 mt-auto">
                    <span className="font-headline text-title-md text-primary tabular-nums">
                      {formatPkr(product.pricePkr)}
                    </span>
                    {product.originalPricePkr && (
                      <span className="font-body text-label-md text-on-surface-variant line-through tabular-nums">
                        {formatPkr(product.originalPricePkr)}
                      </span>
                    )}
                  </div>
                </div>
              </button>

              <footer className="px-4 pb-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(product.id, product.variants[0], 1);
                    toggleWishlist(product.id);
                  }}
                  className="flex-1 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:bg-primary-container transition-colors cursor-pointer"
                >
                  Move to Cart
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label="Remove from wishlist"
                  className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-error hover:border-error font-label text-label-md transition-colors cursor-pointer"
                >
                  Remove
                </button>
              </footer>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
