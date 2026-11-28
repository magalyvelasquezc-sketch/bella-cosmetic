import React from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { ProductDetailView } from './components/ProductDetailView';
import { CartPageView } from './components/CartPageView';
import { CheckoutView, OrderConfirmationView } from './components/CheckoutView';
import { OrderTrackingView } from './components/OrderTrackingView';
import { ContactView } from './components/ContactView';
import { AdminLoginView } from './components/AdminLoginView';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { ToastContainer } from './components/ToastContainer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Footer } from './components/Footer';

const AppShell: React.FC = () => {
  const { currentView, adminSession, isLoading } = useStore();

  const isAdminDashboard = currentView === 'admin-dashboard' && adminSession !== null;

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-900">
      {/* Subtle Top Loading Bar */}
      {isLoading && (
        <div
          className="fixed top-0 left-0 right-0 h-0.5 bg-rose-600 z-50 animate-pulse"
          role="progressbar"
          aria-label="Cargando"
        />
      )}

      <ToastContainer />

      {isAdminDashboard ? (
        <AdminDashboard />
      ) : (
        <>
          <Navbar />
          <main className="flex-1">
            {currentView === 'home' && <HomeView />}
            {currentView === 'catalog' && <CatalogView />}
            {currentView === 'product-detail' && <ProductDetailView />}
            {currentView === 'cart' && <CartPageView />}
            {currentView === 'checkout' && <CheckoutView />}
            {currentView === 'order-confirmation' && <OrderConfirmationView />}
            {currentView === 'my-orders' && <OrderTrackingView />}
            {currentView === 'contact' && <ContactView />}
            {(currentView === 'admin-login' ||
              (currentView === 'admin-dashboard' && !adminSession)) && <AdminLoginView />}
          </main>
          <Footer />
          <CartDrawer />
          <WhatsAppButton />
        </>
      )}
    </div>
  );
};

export default function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}
