import React, { useMemo, useState } from 'react';
import { Package, Search, CheckCircle2, Clock, Truck, XCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types/store';
import { formatDateTime, formatPEN } from '../utils/format';

const TRACKING_STEPS: OrderStatus[] = [
  'Pendiente',
  'Confirmado',
  'Preparando',
  'Enviado',
  'Entregado',
];

export const OrderTrackingView: React.FC = () => {
  const { orders, navigateTo } = useStore();
  const [query, setQuery] = useState('');
  const [originFilter, setOriginFilter] = useState<'todos' | 'reales' | 'demo'>('todos');

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (originFilter === 'reales' && o.isDemo) return false;
      if (originFilter === 'demo' && !o.isDemo) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q)
      );
    });
  }, [orders, originFilter, query]);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-medium text-rose-700 mb-1.5">Seguimiento en línea</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900">
          Mis Pedidos
        </h1>
        <p className="text-sm text-zinc-600 mt-2">
          Consulta el estado actual de tus pedidos ingresando tu código único (ej. <span className="font-mono">PED-2026-1006</span>) o tu número de celular.
        </p>
      </div>

      {/* Search & Origin Toggle */}
      <div className="bg-[#FAF6F7] border border-zinc-200/80 rounded-2xl p-4 sm:p-5 mb-8 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por código de pedido, celular o nombre..."
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-zinc-200 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setOriginFilter('todos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              originFilter === 'todos' ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Todos
          </button>
          <button
            type="button"
            onClick={() => setOriginFilter('reales')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              originFilter === 'reales' ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Mis compras
          </button>
          <button
            type="button"
            onClick={() => setOriginFilter('demo')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              originFilter === 'demo' ? 'bg-zinc-900 text-white' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Ejemplos Demo
          </button>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-12 text-center">
          <Package className="w-8 h-8 text-rose-500 mx-auto mb-3" />
          <h2 className="text-lg font-semibold text-zinc-900 mb-1">
            No hay pedidos que coincidan
          </h2>
          <p className="text-sm text-zinc-600 mb-6">
            {originFilter === 'reales'
              ? 'Aún no has realizado una compra desde este navegador.'
              : 'Prueba con otro código de pedido o número de celular.'}
          </p>
          <button
            type="button"
            onClick={() => navigateTo('catalog')}
            className="px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg"
          >
            Ir a comprar
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {filteredOrders.map((order) => {
            const currentStepIdx = TRACKING_STEPS.indexOf(order.orderStatus);
            const isCancelled = order.orderStatus === 'Cancelado';

            return (
              <article
                key={order.id}
                className="bg-white border border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-zinc-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                      <span className="font-mono font-semibold text-sm text-zinc-900">
                        {order.orderCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateTime(order.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className={order.isDemo ? 'text-zinc-500' : 'text-rose-700 font-medium'}>
                        {order.isDemo ? 'Datos de demostración' : 'Pedido registrado'}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-700 mt-1">
                      Cliente: <strong>{order.customerName}</strong> ({order.customerPhone}) ·{' '}
                      {order.deliveryAddress}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <span className="text-xs text-zinc-500 block">
                        {order.paymentMethod} · {order.paymentStatus}
                      </span>
                      <span className="text-lg font-semibold text-zinc-900 font-mono tabular-nums">
                        {formatPEN(order.total)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                {isCancelled ? (
                  <div className="flex items-center gap-2.5 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
                    <XCircle className="w-4 h-4 shrink-0" />
                    <span>Este pedido fue cancelado. El stock reservado fue devuelto al catálogo.</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-5 gap-2">
                    {TRACKING_STEPS.map((step, idx) => {
                      const reached = idx <= currentStepIdx;
                      const isCurrent = idx === currentStepIdx;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              reached ? 'bg-rose-600' : 'bg-zinc-200'
                            }`}
                          />
                          <div className="flex items-center gap-1 text-[11px] sm:text-xs">
                            {reached ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-rose-600 shrink-0 hidden sm:inline" />
                            ) : idx === 3 ? (
                              <Truck className="w-3.5 h-3.5 text-zinc-400 shrink-0 hidden sm:inline" />
                            ) : (
                              <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0 hidden sm:inline" />
                            )}
                            <span
                              className={`truncate ${
                                isCurrent
                                  ? 'font-semibold text-zinc-900'
                                  : reached
                                  ? 'text-zinc-700'
                                  : 'text-zinc-400'
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items summary */}
                <div className="bg-zinc-50 rounded-xl p-3.5 text-xs space-y-1.5">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex justify-between gap-2 text-zinc-700">
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span className="font-mono tabular-nums font-medium">
                        {formatPEN(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
