import React, { useMemo, useState } from 'react';
import { History, Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { Customer } from '../../types/store';
import { formatDateTime, formatPEN } from '../../utils/format';

export const AdminCustomers: React.FC = () => {
  const { customers, orders } = useStore();
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const enrichedCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers
      .map((cust) => {
        const custOrders = orders.filter((o) => o.customerId === cust.id);
        const totalSpent = custOrders
          .filter((o) => o.orderStatus !== 'Cancelado')
          .reduce((s, o) => s + o.total, 0);
        return {
          ...cust,
          orderCount: custOrders.length,
          totalSpent,
          orders: custOrders,
        };
      })
      .filter((c) => {
        if (!q) return true;
        return (
          c.fullName.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.address.toLowerCase().includes(q)
        );
      });
  }, [customers, orders, search]);

  const selectedOrders = useMemo(() => {
    if (!selectedCustomer) return [];
    return orders.filter((o) => o.customerId === selectedCustomer.id);
  }, [orders, selectedCustomer]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar cliente por nombre, celular o dirección..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
          />
        </div>
        <div className="text-xs text-zinc-500 tabular-nums">
          {enrichedCustomers.length} clientes registrados
        </div>
      </div>

      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Celular</th>
                <th className="px-4 py-3 font-medium">Dirección</th>
                <th className="px-4 py-3 font-medium text-center">Pedidos</th>
                <th className="px-4 py-3 font-medium text-right">Total compras</th>
                <th className="px-4 py-3 font-medium text-right">Historial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {enrichedCustomers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-zinc-500">
                    No se encontraron clientes.
                  </td>
                </tr>
              ) : (
                enrichedCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3">
                      <div className="font-medium text-zinc-900">{c.fullName}</div>
                      <div className="text-[11px] text-zinc-500">
                        {c.isDemo ? 'Demo' : 'Cliente real'}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-zinc-700">{c.phone}</td>
                    <td className="px-4 py-3 text-xs text-zinc-600 max-w-xs truncate">
                      {c.address}
                    </td>
                    <td className="px-4 py-3 text-center font-mono tabular-nums font-semibold">
                      {c.orderCount}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-zinc-900">
                      {formatPEN(c.totalSpent)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-800 bg-zinc-100 hover:bg-rose-50 hover:text-rose-800 rounded-lg"
                      >
                        <History className="w-3.5 h-3.5" />
                        Ver pedidos
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Order History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between sticky top-0 bg-white">
              <div>
                <h3 className="font-display text-xl font-semibold text-zinc-900">
                  Historial de {selectedCustomer.fullName}
                </h3>
                <p className="text-xs text-zinc-500 font-mono">{selectedCustomer.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {selectedOrders.length === 0 ? (
                <p className="text-sm text-zinc-500 text-center py-6">
                  Este cliente no tiene pedidos registrados.
                </p>
              ) : (
                selectedOrders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-zinc-200 rounded-xl p-4 space-y-2 text-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono font-semibold text-zinc-900">
                        {order.orderCode}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
                      <span>
                        Estado: <strong>{order.orderStatus}</strong> · Pago:{' '}
                        <strong>{order.paymentStatus}</strong> ({order.paymentMethod})
                      </span>
                      <span className="font-mono tabular-nums text-sm font-semibold text-zinc-900">
                        {formatPEN(order.total)}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-zinc-100 text-xs text-zinc-600">
                      {order.items.map((i) => `${i.quantity}× ${i.name}`).join(' · ')}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
