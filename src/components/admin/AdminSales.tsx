import React, { useMemo } from 'react';
import { CreditCard, TrendingUp, Clock, CheckCircle2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PaymentMethod } from '../../types/store';
import { formatDateTime, formatPEN } from '../../utils/format';

const PAYMENT_METHODS: PaymentMethod[] = [
  'Yape',
  'Plin',
  'Pago contra entrega',
  'Transferencia bancaria',
];

export const AdminSales: React.FC = () => {
  const { orders } = useStore();

  const salesSummary = useMemo(() => {
    const activeOrders = orders.filter((o) => o.orderStatus !== 'Cancelado');
    const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
    const paidRevenue = activeOrders
      .filter((o) => o.paymentStatus === 'Pagado')
      .reduce((s, o) => s + o.total, 0);
    const pendingRevenue = activeOrders
      .filter((o) => o.paymentStatus === 'Pendiente de pago')
      .reduce((s, o) => s + o.total, 0);
    const avgTicket = activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0;

    const byMethod = PAYMENT_METHODS.map((method) => {
      const list = activeOrders.filter((o) => o.paymentMethod === method);
      return {
        method,
        count: list.length,
        amount: list.reduce((s, o) => s + o.total, 0),
      };
    });

    return {
      activeOrders,
      totalRevenue,
      paidRevenue,
      pendingRevenue,
      avgTicket,
      byMethod,
    };
  }, [orders]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Ventas activas totales</span>
            <TrendingUp className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums mt-2">
            {formatPEN(salesSummary.totalRevenue)}
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Pagos confirmados</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-semibold text-emerald-700 font-mono tabular-nums mt-2">
            {formatPEN(salesSummary.paidRevenue)}
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Pendiente de pago</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-semibold text-amber-700 font-mono tabular-nums mt-2">
            {formatPEN(salesSummary.pendingRevenue)}
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span>Ticket promedio</span>
            <CreditCard className="w-4 h-4 text-zinc-600" />
          </div>
          <p className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums mt-2">
            {formatPEN(salesSummary.avgTicket)}
          </p>
        </div>
      </div>

      {/* Breakdown by payment method */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6">
        <h3 className="text-base font-semibold text-zinc-900 mb-4">
          Ingresos por método de pago
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {salesSummary.byMethod.map((m) => (
            <div
              key={m.method}
              className="p-4 rounded-xl bg-[#FAF6F7] border border-rose-100 space-y-1"
            >
              <p className="text-xs font-medium text-zinc-600">{m.method}</p>
              <p className="text-lg font-semibold text-zinc-900 font-mono tabular-nums">
                {formatPEN(m.amount)}
              </p>
              <p className="text-xs text-zinc-500 tabular-nums">{m.count} pedidos</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sales Ledger */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200">
          <h3 className="text-base font-semibold text-zinc-900">Registro de ventas</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3 font-medium">Pedido</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Cliente</th>
                <th className="px-4 py-3 font-medium">Método</th>
                <th className="px-4 py-3 font-medium">Estado pago</th>
                <th className="px-4 py-3 font-medium text-right">Subtotal</th>
                <th className="px-4 py-3 font-medium text-right">Envío</th>
                <th className="px-4 py-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {salesSummary.activeOrders.map((order) => (
                <tr key={order.id} className="hover:bg-zinc-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-zinc-900">
                    {order.orderCode}
                  </td>
                  <td className="px-4 py-3 text-xs text-zinc-500 whitespace-nowrap">
                    {formatDateTime(order.createdAt)}
                  </td>
                  <td className="px-4 py-3 text-zinc-800">{order.customerName}</td>
                  <td className="px-4 py-3 text-xs text-zinc-700">{order.paymentMethod}</td>
                  <td className="px-4 py-3 text-xs font-medium text-zinc-800">
                    {order.paymentStatus}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-zinc-600">
                    {formatPEN(order.subtotal)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-zinc-600">
                    {formatPEN(order.shippingFee)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-zinc-900">
                    {formatPEN(order.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
