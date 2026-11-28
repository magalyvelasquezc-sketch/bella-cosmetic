import React, { useMemo } from 'react';
import {
  Package,
  CheckCircle2,
  ShoppingCart,
  Clock,
  TrendingUp,
  Users,
  Info,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { OrderStatus } from '../../types/store';
import { formatPEN, formatShortDate } from '../../utils/format';

const STATUS_COLORS: Record<OrderStatus, string> = {
  Pendiente: '#D97706',
  Confirmado: '#2563EB',
  Preparando: '#9333EA',
  Enviado: '#0891B2',
  Entregado: '#16A34A',
  Cancelado: '#DC2626',
};

export const AdminOverview: React.FC = () => {
  const { products, orders, customers, settings, setAdminSection } = useStore();

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const availableProducts = products.filter((p) => p.active && p.stock > 0).length;
    const totalOrders = orders.length;
    const realOrdersCount = orders.filter((o) => !o.isDemo).length;
    const demoOrdersCount = orders.filter((o) => o.isDemo).length;
    const pendingOrders = orders.filter((o) => o.orderStatus === 'Pendiente').length;
    const totalSales = orders
      .filter((o) => o.orderStatus !== 'Cancelado')
      .reduce((sum, o) => sum + o.total, 0);
    const totalCustomers = customers.length;
    const lowStockCount = products.filter(
      (p) => p.active && p.stock <= settings.lowStockThreshold
    ).length;

    return {
      totalProducts,
      availableProducts,
      totalOrders,
      realOrdersCount,
      demoOrdersCount,
      pendingOrders,
      totalSales,
      totalCustomers,
      lowStockCount,
    };
  }, [products, orders, customers, settings.lowStockThreshold]);

  // 1. Ventas por día (últimos 7 días)
  const dailySales = useMemo(() => {
    const days: { key: string; label: string; total: number; count: number }[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = new Intl.DateTimeFormat('es-PE', {
        day: '2-digit',
        month: 'short',
      }).format(d);
      days.push({ key, label, total: 0, count: 0 });
    }

    for (const order of orders) {
      if (order.orderStatus === 'Cancelado') continue;
      const dayKey = order.createdAt.slice(0, 10);
      const slot = days.find((d) => d.key === dayKey);
      if (slot) {
        slot.total += order.total;
        slot.count += 1;
      }
    }
    return days;
  }, [orders]);

  // 2. Ventas por mes (últimos 6 meses)
  const monthlySales = useMemo(() => {
    const months: { key: string; label: string; total: number; count: number }[] = [];
    const today = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = new Intl.DateTimeFormat('es-PE', { month: 'short' }).format(d);
      months.push({ key, label: label.charAt(0).toUpperCase() + label.slice(1), total: 0, count: 0 });
    }

    for (const order of orders) {
      if (order.orderStatus === 'Cancelado') continue;
      const d = new Date(order.createdAt);
      if (Number.isNaN(d.getTime())) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const slot = months.find((m) => m.key === key);
      if (slot) {
        slot.total += order.total;
        slot.count += 1;
      }
    }
    return months;
  }, [orders]);

  // 3. Productos más vendidos
  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const order of orders) {
      if (order.orderStatus === 'Cancelado') continue;
      for (const item of order.items) {
        const prev = map.get(item.productId) || {
          name: item.name,
          qty: 0,
          revenue: 0,
        };
        prev.qty += item.quantity;
        prev.revenue += item.subtotal;
        map.set(item.productId, prev);
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [orders]);

  // 4. Distribución de pedidos por estado
  const statusDistribution = useMemo(() => {
    const statuses: OrderStatus[] = [
      'Pendiente',
      'Confirmado',
      'Preparando',
      'Enviado',
      'Entregado',
      'Cancelado',
    ];
    const total = orders.length || 1;
    return statuses.map((status) => {
      const count = orders.filter((o) => o.orderStatus === status).length;
      return {
        status,
        count,
        pct: Math.round((count / total) * 100),
        color: STATUS_COLORS[status],
      };
    });
  }, [orders]);

  const maxDaily = Math.max(...dailySales.map((d) => d.total), 100);
  const maxMonthly = Math.max(...monthlySales.map((m) => m.total), 100);
  const maxTopQty = Math.max(...topProducts.map((p) => p.qty), 1);

  // Donut geometry
  const donutSegments = useMemo(() => {
    const total = orders.length;
    if (total === 0) return [];
    const radius = 52;
    const circumference = 2 * Math.PI * radius;
    let offset = 0;
    return statusDistribution
      .filter((s) => s.count > 0)
      .map((s) => {
        const len = (s.count / total) * circumference;
        const seg = { ...s, len, offset, circumference, radius };
        offset += len;
        return seg;
      });
  }, [orders.length, statusDistribution]);

  return (
    <div className="space-y-6">
      {/* Demo vs Real Info Banner */}
      <div className="p-4 rounded-xl bg-rose-50/70 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-700">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="w-4 h-4 text-rose-700 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Resumen sincronizado con <strong>LocalStorage</strong>:{' '}
            <strong className="font-mono tabular-nums">{stats.realOrdersCount}</strong> pedidos reales registrados en esta sesión y{' '}
            <strong className="font-mono tabular-nums">{stats.demoOrdersCount}</strong> pedidos iniciales de demostración.
          </span>
        </div>
        {stats.lowStockCount > 0 && (
          <button
            type="button"
            onClick={() => setAdminSection('reportes')}
            className="text-rose-700 font-semibold hover:underline whitespace-nowrap shrink-0 text-left sm:text-right"
          >
            {stats.lowStockCount} productos con stock bajo →
          </button>
        )}
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Productos registrados</p>
            <p className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums mt-1">
              {stats.totalProducts}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center">
            <Package className="w-5 h-5 text-rose-700" />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Productos disponibles</p>
            <p className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums mt-1">
              {stats.availableProducts}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Total de pedidos</p>
            <p className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums mt-1">
              {stats.totalOrders}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-zinc-800" />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Pedidos pendientes</p>
            <p className="text-2xl font-semibold text-amber-700 font-mono tabular-nums mt-1">
              {stats.pendingOrders}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
            <Clock className="w-5 h-5 text-amber-700" />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Ventas totales (activas)</p>
            <p className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums mt-1">
              {formatPEN(stats.totalSales)}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-rose-700" />
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-zinc-500">Clientes registrados</p>
            <p className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums mt-1">
              {stats.totalCustomers}
            </p>
          </div>
          <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center">
            <Users className="w-5 h-5 text-zinc-800" />
          </div>
        </div>
      </div>

      {/* 4 Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Ventas por día */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-zinc-900">Ventas por día</h3>
              <p className="text-xs text-zinc-500">Últimos 7 días (excluye cancelados)</p>
            </div>
            <span className="text-xs font-mono tabular-nums text-zinc-600">
              {formatPEN(dailySales.reduce((s, d) => s + d.total, 0))}
            </span>
          </div>

          <div className="h-52 flex items-end gap-2 sm:gap-3 pt-6 pb-2 border-b border-zinc-100">
            {dailySales.map((d) => {
              const heightPct = Math.max(4, Math.round((d.total / maxDaily) * 100));
              return (
                <div key={d.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[11px] font-mono tabular-nums text-zinc-600 opacity-90">
                    {d.total > 0 ? `S/${Math.round(d.total)}` : '0'}
                  </span>
                  <div className="w-full max-w-[40px] flex-1 flex items-end">
                    <div
                      title={`${d.label}: ${formatPEN(d.total)} (${d.count} pedidos)`}
                      style={{ height: `${d.total > 0 ? heightPct : 3}%` }}
                      className={`w-full rounded-t-md transition-all ${
                        d.total > 0
                          ? 'bg-rose-600 group-hover:bg-zinc-900'
                          : 'bg-zinc-200'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-2 sm:gap-3 pt-2">
            {dailySales.map((d) => (
              <div key={d.key} className="flex-1 text-center text-[11px] text-zinc-500 truncate">
                {d.label}
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: Ventas por mes */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-semibold text-zinc-900">Ventas por mes</h3>
              <p className="text-xs text-zinc-500">Últimos 6 meses</p>
            </div>
            <span className="text-xs font-mono tabular-nums text-zinc-600">
              {formatPEN(monthlySales.reduce((s, m) => s + m.total, 0))}
            </span>
          </div>

          <div className="h-52 flex items-end gap-3 pt-6 pb-2 border-b border-zinc-100">
            {monthlySales.map((m) => {
              const heightPct = Math.max(4, Math.round((m.total / maxMonthly) * 100));
              return (
                <div key={m.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                  <span className="text-[11px] font-mono tabular-nums text-zinc-600">
                    {m.total > 0 ? `S/${Math.round(m.total)}` : '0'}
                  </span>
                  <div className="w-full max-w-[46px] flex-1 flex items-end">
                    <div
                      title={`${m.label}: ${formatPEN(m.total)} (${m.count} pedidos)`}
                      style={{ height: `${m.total > 0 ? heightPct : 3}%` }}
                      className={`w-full rounded-t-md transition-all ${
                        m.total > 0
                          ? 'bg-zinc-900 group-hover:bg-rose-600'
                          : 'bg-zinc-200'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex gap-3 pt-2">
            {monthlySales.map((m) => (
              <div key={m.key} className="flex-1 text-center text-xs text-zinc-500">
                {m.label}
              </div>
            ))}
          </div>
        </div>

        {/* Chart 3: Productos más vendidos */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-zinc-900">Productos más vendidos</h3>
            <p className="text-xs text-zinc-500">Ranking por unidades vendidas</p>
          </div>

          {topProducts.length === 0 ? (
            <p className="text-sm text-zinc-500 py-8 text-center">Sin ventas registradas aún.</p>
          ) : (
            <div className="space-y-4">
              {topProducts.map((item, idx) => {
                const widthPct = Math.round((item.qty / maxTopQty) * 100);
                return (
                  <div key={item.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-medium text-zinc-800 truncate">
                        0{idx + 1}. {item.name}
                      </span>
                      <span className="font-mono tabular-nums text-zinc-600 shrink-0">
                        {item.qty} uds · {formatPEN(item.revenue)}
                      </span>
                    </div>
                    <div className="h-2.5 bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        style={{ width: `${widthPct}%` }}
                        className="h-full bg-rose-600 rounded-full transition-all duration-300"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Chart 4: Distribución de pedidos por estado */}
        <div className="bg-white border border-zinc-200 rounded-xl p-5 sm:p-6">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-zinc-900">
              Distribución de pedidos por estado
            </h3>
            <p className="text-xs text-zinc-500">Proporción actual de {orders.length} pedidos</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-40 h-40 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r="52"
                  fill="none"
                  stroke="#F4F4F5"
                  strokeWidth="18"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.status}
                    cx="70"
                    cy="70"
                    r={seg.radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={`${seg.len} ${seg.circumference - seg.len}`}
                    strokeDashoffset={-seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums">
                  {orders.length}
                </span>
                <span className="text-[11px] text-zinc-500">Pedidos</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2">
              {statusDistribution.map((s) => (
                <div key={s.status} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="text-zinc-700 font-medium">{s.status}</span>
                  </div>
                  <span className="font-mono tabular-nums text-zinc-600">
                    {s.count} ({s.pct}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Últimos Pedidos */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between">
          <h3 className="text-base font-semibold text-zinc-900">Pedidos recientes</h3>
          <button
            type="button"
            onClick={() => setAdminSection('pedidos')}
            className="text-xs font-medium text-rose-700 hover:underline"
          >
            Gestionar todos los pedidos →
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-5 py-3 font-medium">Código</th>
                <th className="px-5 py-3 font-medium">Origen</th>
                <th className="px-5 py-3 font-medium">Cliente</th>
                <th className="px-5 py-3 font-medium">Fecha</th>
                <th className="px-5 py-3 font-medium">Estado</th>
                <th className="px-5 py-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {orders.slice(0, 6).map((order) => (
                <tr key={order.id} className="hover:bg-zinc-50/70">
                  <td className="px-5 py-3 font-mono text-xs font-semibold text-zinc-900">
                    {order.orderCode}
                  </td>
                  <td className="px-5 py-3 text-xs">
                    <span className={order.isDemo ? 'text-zinc-500' : 'text-rose-700 font-semibold'}>
                      {order.isDemo ? 'Demo' : 'Real'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-zinc-800">{order.customerName}</td>
                  <td className="px-5 py-3 text-xs text-zinc-500">
                    {formatShortDate(order.createdAt)}
                  </td>
                  <td className="px-5 py-3 text-xs font-medium text-zinc-800">
                    {order.orderStatus}
                  </td>
                  <td className="px-5 py-3 text-right font-mono tabular-nums font-semibold text-zinc-900">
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
