import React from 'react';
import { useStore } from '../context/StoreContext';

export function Footer() {
  const { navigate } = useStore();

  return (
    <footer className="bg-surface-container-lowest border-t border-outline-variant mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="flex flex-col gap-2">
          <span className="font-headline text-title-lg text-primary">Smart Shopping</span>
          <p className="font-body text-body-md text-on-surface-variant">
            Built for university students across Pakistan with Cash on Delivery and trusted courier tracking.
          </p>
        </div>

        <div className="flex flex-col gap-1.5 items-start">
          <h3 className="font-label text-label-lg text-on-surface mb-1">Shop</h3>
          <button
            type="button"
            onClick={() => navigate('home')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => navigate('categories')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Categories
          </button>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            All Products
          </button>
          <button
            type="button"
            onClick={() => navigate('wishlist')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Wishlist
          </button>
        </div>

        <div className="flex flex-col gap-1.5 items-start">
          <h3 className="font-label text-label-lg text-on-surface mb-1">Account &amp; Orders</h3>
          <button
            type="button"
            onClick={() => navigate('profile')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Customer Profile
          </button>
          <button
            type="button"
            onClick={() => navigate('track')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={() => navigate('cart')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Shopping Cart
          </button>
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Login / Sign Up
          </button>
        </div>

        <div className="flex flex-col gap-1.5 items-start">
          <h3 className="font-label text-label-lg text-on-surface mb-1">Portals &amp; Delivery</h3>
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Admin Dashboard
          </button>
          <button
            type="button"
            onClick={() => navigate('delivery')}
            className="font-body text-body-md text-on-surface-variant hover:text-primary cursor-pointer"
          >
            Delivery Staff Dashboard
          </button>
          <p className="font-label text-label-md text-primary pt-2">
            Couriers: TCS • Leopards • Trax
          </p>
        </div>
      </div>
    </footer>
  );
}
