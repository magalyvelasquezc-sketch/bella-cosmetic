import React, { useState } from 'react';
import {
  BarChart3,
  FileSpreadsheet,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Users,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { AdminSection } from '../types/store';
import { AdminOverview } from './admin/AdminOverview';
import { AdminProducts } from './admin/AdminProducts';
import { AdminCategories } from './admin/AdminCategories';
import { AdminOrders } from './admin/AdminOrders';
import { AdminCustomers } from './admin/AdminCustomers';
import { AdminSales } from './admin/AdminSales';
import { AdminReports } from './admin/AdminReports';
import { AdminSettings } from './admin/AdminSettings';

const SIDEBAR_ITEMS: {
  id: AdminSection;
  label: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'resumen', label: 'Resumen', Icon: LayoutDashboard },
  { id: 'productos', label: 'Productos', Icon: Package },
  { id: 'categorias', label: 'Categorías', Icon: FolderTree },
  { id: 'pedidos', label: 'Pedidos', Icon: ShoppingBag },
  { id: 'clientes', label: 'Clientes', Icon: Users },
  { id: 'ventas', label: 'Ventas', Icon: BarChart3 },
  { id: 'reportes', label: 'Reportes', Icon: FileSpreadsheet },
  { id: 'configuracion', label: 'Configuración', Icon: Settings },
];

export const AdminDashboard: React.FC = () => {
  const {
    adminSession,
    adminSection,
    setAdminSection,
    logoutAdmin,
    navigateTo,
    orders,
  } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!adminSession) {
    return null;
  }

  const pendingCount = orders.filter((o) => o.orderStatus === 'Pendiente').length;
  const activeTitle =
    SIDEBAR_ITEMS.find((i) => i.id === adminSection)?.label || 'Resumen';

  const selectSection = (id: AdminSection) => {
    setAdminSection(id);
    setSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-zinc-950 text-zinc-300 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-zinc-800 flex items-center justify-between">
          <div>
            <span className="font-display text-lg font-semibold text-white">
              Bella <span className="text-rose-400">Admin</span>
            </span>
            <span className="block text-[11px] text-zinc-400">Modo Demostración</span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-zinc-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Menú administrativo">
          {SIDEBAR_ITEMS.map(({ id, label, Icon }) => {
            const active = adminSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectSection(id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                  active
                    ? 'bg-rose-600 text-white'
                    : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  {label}
                </span>
                {id === 'pedidos' && pendingCount > 0 && (
                  <span
                    className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                      active ? 'bg-white text-rose-700' : 'bg-zinc-800 text-rose-300'
                    }`}
                  >
                    {pendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-zinc-800 space-y-1">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-900 hover:text-white rounded-lg transition-colors"
          >
            <Store className="w-4 h-4" />
            Ver tienda
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-rose-300 hover:bg-rose-950/50 hover:text-rose-200 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-zinc-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Abrir menú lateral"
              className="lg:hidden p-2 rounded-lg border border-zinc-200 text-zinc-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-zinc-900">
                {activeTitle}
              </h1>
              <p className="text-xs text-zinc-500 hidden sm:block">
                Panel Administrativo · {adminSession.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-lg whitespace-nowrap"
            >
              <Store className="w-3.5 h-3.5" />
              Ir a la tienda
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {adminSection === 'resumen' && <AdminOverview />}
          {adminSection === 'productos' && <AdminProducts />}
          {adminSection === 'categorias' && <AdminCategories />}
          {adminSection === 'pedidos' && <AdminOrders />}
          {adminSection === 'clientes' && <AdminCustomers />}
          {adminSection === 'ventas' && <AdminSales />}
          {adminSection === 'reportes' && <AdminReports />}
          {adminSection === 'configuracion' && <AdminSettings />}
        </main>
      </div>
    </div>
  );
};
