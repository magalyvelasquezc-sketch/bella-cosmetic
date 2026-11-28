import React, { useMemo, useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Order, OrderStatus, PaymentStatus } from '../../types/store';
import { formatDateTime, formatPEN } from '../../utils/format';

const ALL_STATUSES: OrderStatus[] = [
  'Pendiente',
  'Confirmado',
  'Preparando',
  'Enviado',
  'Entregado',
  'Cancelado',
];

const PAYMENT_STATUSES: PaymentStatus[] = ['Pendiente de pago', 'Pagado', 'Reembolsado'];

export const AdminOrders: React.FC = () => {
  const { orders, updateOrderStatus, updatePaymentStatus } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | OrderStatus>('Todos');
  const [originFilter, setOriginFilter] = useState<'todos' | 'reales' | 'demo'>('todos');
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'Todos' && o.orderStatus !== statusFilter) return false;
      if (originFilter === 'reales' && o.isDemo) return false;
      if (originFilter === 'demo' && !o.isDemo) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [orders, originFilter, search, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código, cliente o celular..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'Todos' | OrderStatus)}
            aria-label="Filtrar por estado"
            className="px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white"
          >
            <option value="Todos">Todos los estados</option>
            {ALL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
            <button
              type="button"
              onClick={() => setOriginFilter('todos')}
              className={`px-3 py-1 text-xs font-medium rounded-md ${
                originFilter === 'todos' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setOriginFilter('reales')}
              className={`px-3 py-1 text-xs font-medium rounded-md ${
                originFilter === 'reales' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
              }`}
            >
              Reales
            </button>
            <button
              type="button"
              onClick={() => setOriginFilter('demo')}
              className={`px-3 py-1 text-xs font-medium rounded-md ${
                originFilter === 'demo' ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-600'
              }`}
            >
              Demo
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3 font-medium">Código</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Productos</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
                <th className="px-4 py-3 font-medium">Pago</th>
                <th className="px-4 py-3 font-medium">Estado pago</th>
                <th className="px-4 py-3 font-medium">Estado pedido</th>
                <th className="px-4 py-3 font-medium text-right">Detalle</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-zinc-500">
                    No hay pedidos con los filtros actuales.
                  </td>
                </tr>
              ) : (
                filtered.map((order) => {
                  const totalItems = order.items.reduce((s, i) => s + i.quantity, 0);
                  return (
                    <tr key={order.id} className="hover:bg-zinc-50/70">
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs font-semibold text-zinc-900">
                          {order.orderCode}
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          {order.isDemo ? 'Demo' : 'Compra real'}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-zinc-900">{order.customerName}</div>
                        <div className="text-xs font-mono text-zinc-500">{order.customerPhone}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600 whitespace-nowrap">
                        {formatDateTime(order.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-700">
                        <span className="tabular-nums font-medium">{totalItems} uds</span>
                        <div className="text-zinc-500 max-w-[180px] truncate">
                          {order.items.map((i) => i.name).join(', ')}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-zinc-900">
                        {formatPEN(order.total)}
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-700">{order.paymentMethod}</td>
                      <td className="px-4 py-3">
                        <select
                          value={order.paymentStatus}
                          onChange={(e) =>
                            updatePaymentStatus(order.id, e.target.value as PaymentStatus)
                          }
                          aria-label={`Estado de pago ${order.orderCode}`}
                          className="px-2 py-1 text-xs border border-zinc-200 rounded-md bg-white"
                        >
                          {PAYMENT_STATUSES.map((ps) => (
                            <option key={ps} value={ps}>
                              {ps}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={order.orderStatus}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderStatus)
                          }
                          aria-label={`Estado de pedido ${order.orderCode}`}
                          className="px-2 py-1 text-xs font-medium border border-zinc-200 rounded-md bg-white"
                        >
                          {ALL_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setDetailOrder(order)}
                          aria-label={`Ver detalle ${order.orderCode}`}
                          className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between">
              <div>
                <h3 className="font-mono text-base font-semibold text-zinc-900">
                  {detailOrder.orderCode}
                </h3>
                <p className="text-xs text-zinc-500">
                  {formatDateTime(detailOrder.createdAt)} ·{' '}
                  {detailOrder.isDemo ? 'Pedido de demostración' : 'Pedido real'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailOrder(null)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              <div className="bg-[#FAF6F7] border border-rose-100 rounded-xl p-4 space-y-1.5 text-xs">
                <p>
                  <strong>Cliente:</strong> {detailOrder.customerName}
                </p>
                <p>
                  <strong>Celular:</strong>{' '}
                  <span className="font-mono">{detailOrder.customerPhone}</span>
                </p>
                <p>
                  <strong>Dirección:</strong> {detailOrder.deliveryAddress}
                </p>
                <p>
                  <strong>Pago:</strong> {detailOrder.paymentMethod} ({detailOrder.paymentStatus})
                </p>
                {detailOrder.notes && (
                  <p>
                    <strong>Observaciones:</strong> {detailOrder.notes}
                  </p>
                )}
                {detailOrder.orderStatus === 'Cancelado' && (
                  <p className="text-rose-700 font-medium pt-1">
                    Stock devuelto al inventario: {detailOrder.stockRestored ? 'Sí' : 'No'}
                  </p>
                )}
              </div>

              <div className="divide-y divide-zinc-100">
                {detailOrder.items.map((item) => (
                  <div key={item.productId} className="py-2.5 flex justify-between gap-3">
                    <div>
                      <p className="font-medium text-zinc-900">{item.name}</p>
                      <p className="text-xs text-zinc-500 font-mono">
                        {item.code} · {item.quantity} × {formatPEN(item.unitPrice)}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums font-semibold">
                      {formatPEN(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-zinc-200 space-y-1 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatPEN(detailOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Envío</span>
                  <span className="font-mono tabular-nums">{formatPEN(detailOrder.shippingFee)}</span>
                </div>
                <div className="flex justify-between text-base font-semibold text-zinc-900 pt-1">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">{formatPEN(detailOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
