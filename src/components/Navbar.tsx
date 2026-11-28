import React, { useState } from 'react';
import { Menu, ShoppingBag, ShieldCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { StorefrontView } from '../types/store';

export const Navbar: React.FC = () => {
  const {
    currentView,
    cartCount,
    adminSession,
    navigateTo,
    setIsCartOpen,
    setCatalogCategoryFilter,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const go = (view: StorefrontView) => {
    setMobileOpen(false);
    navigateTo(view);
  };

  const goCategories = () => {
    setMobileOpen(false);
    setCatalogCategoryFilter('Todas');
    if (currentView === 'home') {
      const el = document.getElementById('categorias-destacadas');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigateTo('catalog');
  };

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
      active
        ? 'text-zinc-900 border-rose-500'
        : 'text-zinc-600 border-transparent hover:text-zinc-900 hover:border-rose-300'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => go('home')}
          className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 rounded-md whitespace-nowrap shrink-0"
        >
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900">
            Bella <span className="text-rose-600">Cosmetics</span>
          </span>
        </button>

        {/* Zone 2: Clean Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Navegación principal">
          <button
            type="button"
            onClick={() => go('home')}
            className={navLinkClass(currentView === 'home')}
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => {
              setCatalogCategoryFilter('Todas');
              go('catalog');
            }}
            className={navLinkClass(currentView === 'catalog' || currentView === 'product-detail')}
          >
            Productos
          </button>
          <button
            type="button"
            onClick={goCategories}
            className={navLinkClass(false)}
          >
            Categorías
          </button>
          <button
            type="button"
            onClick={() => go('cart')}
            className={navLinkClass(currentView === 'cart' || currentView === 'checkout')}
          >
            Carrito
          </button>
          <button
            type="button"
            onClick={() => go('my-orders')}
            className={navLinkClass(
              currentView === 'my-orders' || currentView === 'order-confirmation'
            )}
          >
            Mis pedidos
          </button>
          <button
            type="button"
            onClick={() => go('contact')}
            className={navLinkClass(currentView === 'contact')}
          >
            Contacto
          </button>
        </nav>

        {/* Zone 3: Cart Trigger + Administrador Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label={`Abrir carrito con ${cartCount} productos`}
            className="relative inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-zinc-800 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ShoppingBag className="w-4 h-4 text-rose-700" />
            <span className="hidden sm:inline">Carrito</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-semibold bg-zinc-900 text-white rounded-md tabular-nums">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => go(adminSession ? 'admin-dashboard' : 'admin-login')}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <ShieldCheck className="w-4 h-4" />
            Administrador
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-zinc-200 bg-white px-4 py-4 space-y-1.5 shadow-lg">
          <button
            type="button"
            onClick={() => go('home')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-rose-50 rounded-lg min-h-[44px]"
          >
            Inicio
          </button>
          <button
            type="button"
            onClick={() => {
              setCatalogCategoryFilter('Todas');
              go('catalog');
            }}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-rose-50 rounded-lg min-h-[44px]"
          >
            Productos
          </button>
          <button
            type="button"
            onClick={goCategories}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-rose-50 rounded-lg min-h-[44px]"
          >
            Categorías
          </button>
          <button
            type="button"
            onClick={() => go('cart')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-rose-50 rounded-lg min-h-[44px]"
          >
            Carrito ({cartCount})
          </button>
          <button
            type="button"
            onClick={() => go('my-orders')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-rose-50 rounded-lg min-h-[44px]"
          >
            Mis pedidos
          </button>
          <button
            type="button"
            onClick={() => go('contact')}
            className="w-full text-left px-3 py-2.5 text-sm font-medium text-zinc-800 hover:bg-rose-50 rounded-lg min-h-[44px]"
          >
            Contacto
          </button>
          <div className="pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={() => go(adminSession ? 'admin-dashboard' : 'admin-login')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg min-h-[44px]"
            >
              <ShieldCheck className="w-4 h-4" />
              Administrador
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
