import React from 'react';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { settings, navigateTo, openCategoryInCatalog, categories } = useStore();

  return (
    <footer className="bg-zinc-950 text-zinc-300 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="font-display text-2xl font-semibold text-white">
              Bella <span className="text-rose-400">Cosmetics</span>
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Tienda virtual especializada en maquillaje, cuidado facial, fragancias y rituales capilares con fórmulas seleccionadas.
            </p>
            <p className="text-xs text-zinc-400 border border-zinc-800 bg-zinc-900/70 rounded-lg p-3 leading-relaxed">
              Modo demostración activo con almacenamiento local en tu navegador (<code className="text-rose-300">LocalStorage</code>). No procesa pagos reales ni conecta con una base de datos remota.
            </p>
          </div>

          {/* Navegación */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Navegación</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="hover:text-rose-300 transition-colors"
                >
                  Inicio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('catalog')}
                  className="hover:text-rose-300 transition-colors"
                >
                  Catálogo de productos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('cart')}
                  className="hover:text-rose-300 transition-colors"
                >
                  Carrito de compras
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('my-orders')}
                  className="hover:text-rose-300 transition-colors"
                >
                  Seguimiento de pedidos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigateTo('contact')}
                  className="hover:text-rose-300 transition-colors"
                >
                  Contacto
                </button>
              </li>
            </ul>
          </div>

          {/* Categorías */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Categorías</h4>
            <ul className="space-y-2.5 text-sm">
              {categories
                .filter((c) => c.active)
                .slice(0, 6)
                .map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => openCategoryInCatalog(cat.name)}
                      className="hover:text-rose-300 transition-colors text-left"
                    >
                      {cat.name}
                    </button>
                  </li>
                ))}
            </ul>
          </div>

          {/* Contacto y Pagos */}
          <div className="space-y-3 text-sm">
            <h4 className="text-sm font-semibold text-white mb-4">Atención al Cliente</h4>
            <div className="flex items-start gap-2.5 text-zinc-400">
              <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-400">
              <Phone className="w-4 h-4 text-rose-400 shrink-0" />
              <span className="font-mono tabular-nums">+{settings.whatsappNumber}</span>
            </div>
            <div className="flex items-center gap-2.5 text-zinc-400">
              <Mail className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{settings.contactEmail}</span>
            </div>
            <div className="flex items-start gap-2.5 text-zinc-400">
              <Clock className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{settings.businessHours}</span>
            </div>
            <div className="pt-2 text-xs text-zinc-400">
              Métodos aceptados: Yape · Plin · Contra entrega · Transferencia
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} {settings.storeName}. Todos los derechos reservados.</p>
          <button
            type="button"
            onClick={() => navigateTo('admin-login')}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            Acceso Administrativo
          </button>
        </div>
      </div>
    </footer>
  );
};
