/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CartDrawer } from './components/CartDrawer';
import { CompareBarModal } from './components/CompareBarModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { CartCheckoutPage } from './pages/CartCheckoutPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { DeliveryDashboardPage } from './pages/DeliveryDashboardPage';
import { HomePage } from './pages/HomePage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { ProductListingPage } from './pages/ProductListingPage';
import { ProfilePage } from './pages/ProfilePage';
import { WishlistPage } from './pages/WishlistPage';

function AppShell() {
  const { route, toast } = useStore();

  const renderPage = () => {
    switch (route) {
      case 'categories':
        return <CategoriesPage />;
      case 'shop':
        return <ProductListingPage />;
      case 'product':
        return <ProductDetailsPage />;
      case 'wishlist':
        return <WishlistPage />;
      case 'cart':
        return <CartCheckoutPage />;
      case 'track':
        return <OrderTrackingPage />;
      case 'profile':
        return <ProfilePage />;
      case 'auth':
        return <AuthPage />;
      case 'admin':
        return <AdminDashboardPage />;
      case 'delivery':
        return <DeliveryDashboardPage />;
      case 'home':
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <Header />
      {renderPage()}
      <Footer />
      <CartDrawer />
      <CompareBarModal />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 end-5 z-50 px-5 py-3 rounded-full shadow-lg border font-label text-label-lg flex items-center gap-2 ${
            toast.tone === 'error'
              ? 'bg-error-container text-on-error-container border-error/30'
              : 'bg-inverse-surface text-inverse-on-surface border-outline/30'
          }`}
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {toast.tone === 'error' ? 'error' : 'check_circle'}
          </span>
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
