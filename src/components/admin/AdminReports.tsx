import React, { useMemo, useState } from 'react';
import { Download, AlertTriangle, Clock } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { downloadCSV, formatPEN, formatShortDate } from '../../utils/format';

export const AdminReports: React.FC = () => {
  const { orders, products, categories, settings, pushToast } = useStore();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.orderStatus === 'Cancelado') return false;
      const dateStr = o.createdAt.slice(0, 10);
      if (startDate && dateStr < startDate) return false;
      if (endDate && dateStr > endDate) return false;
      if (categoryFilter !== 'Todas') {
        const hasCat = o.items.some((i) => i.category === categoryFilter);
        if (!hasCat) return false;
      }
      return true;
    });
  }, [orders, startDate, endDate, categoryFilter]);

  // Calculate revenue matching category filter when selected
  const totalIncome = useMemo(() => {
    return filteredOrders.reduce((sum, o) => {
      if (categoryFilter === 'Todas') return sum + o.total;
      const catSum = o.items
        .filter((i) => i.category === categoryFilter)
        .reduce((s, i) => s + i.subtotal, 0);
      return sum + catSum;
    }, 0);
  }, [filteredOrders, categoryFilter]);

  const dailyReport = useMemo(() => {
    const map = new Map<string, { date: string; orders: number; total: number }>();
    for (const o of filteredOrders) {
      const dateKey = o.createdAt.slice(0, 10);
      const val =
        categoryFilter === 'Todas'
          ? o.total
          : o.items
              .filter((i) => i.category === categoryFilter)
              .reduce((s, i) => s + i.subtotal, 0);
      const prev = map.get(dateKey) || { date: dateKey, orders: 0, total: 0 };
      prev.orders += 1;
      prev.total += val;
      map.set(dateKey, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
  }, [filteredOrders, categoryFilter]);

  const monthlyReport = useMemo(() => {
    const map = new Map<string, { month: string; orders: number; total: number }>();
    for (const o of filteredOrders) {
      const monthKey = o.createdAt.slice(0, 7);
      const val =
        categoryFilter === 'Todas'
          ? o.total
          : o.items
              .filter((i) => i.category === categoryFilter)
              .reduce((s, i) => s + i.subtotal, 0);
      const prev = map.get(monthKey) || { month: monthKey, orders: 0, total: 0 };
      prev.orders += 1;
      prev.total += val;
      map.set(monthKey, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.month.localeCompare(a.month));
  }, [filteredOrders, categoryFilter]);

  const topSelling = useMemo(() => {
    const map = new Map<
      string,
      { code: string; name: string; category: string; qty: number; revenue: number }
    >();
    for (const o of filteredOrders) {
      for (const item of o.items) {
        if (categoryFilter !== 'Todas' && item.category !== categoryFilter) continue;
        const prev = map.get(item.productId) || {
          code: item.code,
          name: item.name,
          category: item.category,
          qty: 0,
          revenue: 0,
        };
        prev.qty += item.quantity;
        prev.revenue += item.subtotal;
        map.set(item.productId, prev);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.qty - a.qty);
  }, [filteredOrders, categoryFilter]);

  const lowStockProducts = useMemo(() => {
    return products
      .filter((p) => {
        if (categoryFilter !== 'Todas' && p.category !== categoryFilter) return false;
        return p.stock <= settings.lowStockThreshold;
      })
      .sort((a, b) => a.stock - b.stock);
  }, [products, categoryFilter, settings.lowStockThreshold]);

  const pendingOrders = useMemo(() => {
    return orders.filter((o) => o.orderStatus === 'Pendiente');
  }, [orders]);

  const exportSalesCSV = () => {
    const headers = [
      'Codigo Pedido',
      'Fecha',
      'Cliente',
      'Celular',
      'Metodo Pago',
      'Estado Pago',
      'Estado Pedido',
      'Origen',
      'Total (S/)',
    ];
    const rows = filteredOrders.map((o) => [
      o.orderCode,
      formatShortDate(o.createdAt),
      o.customerName,
      o.customerPhone,
      o.paymentMethod,
      o.paymentStatus,
      o.orderStatus,
      o.isDemo ? 'Demo' : 'Real',
      o.total.toFixed(2),
    ]);
    downloadCSV(`bella-cosmetics-ventas-${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    pushToast({ type: 'success', title: 'CSV de ventas descargado' });
  };

  const exportLowStockCSV = () => {
    const headers = ['Codigo', 'Producto', 'Categoria', 'Precio (S/)', 'Stock Actual'];
    const rows = lowStockProducts.map((p) => [
      p.code,
      p.name,
      p.category,
      p.price.toFixed(2),
      p.stock,
    ]);
    downloadCSV(
      `bella-cosmetics-bajo-stock-${new Date().toISOString().slice(0, 10)}.csv`,
      headers,
      rows
    );
    pushToast({ type: 'success', title: 'CSV de bajo stock descargado' });
  };

  return (
    <div className="space-y-6">
      {/* Filter & Export Bar */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 sm:p-5 flex flex-col xl:flex-row gap-4 items-stretch xl:items-end justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1">Desde fecha</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1">Hasta fecha</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-600 mb-1">Categoría</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white"
            >
              <option value="Todas">Todas las categorías</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={exportSalesCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            Exportar Ventas (CSV)
          </button>
          <button
            type="button"
            onClick={exportLowStockCSV}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-zinc-800 bg-zinc-100 hover:bg-zinc-200 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            Exportar Bajo Stock (CSV)
          </button>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <p className="text-xs text-zinc-500">Total de ingresos filtrados</p>
          <p className="text-2xl font-semibold text-zinc-900 font-mono tabular-nums mt-1">
            {formatPEN(totalIncome)}
          </p>
          <p className="text-xs text-zinc-500 mt-1 tabular-nums">
            En {filteredOrders.length} pedidos válidos
          </p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-500">Productos con bajo stock (≤ {settings.lowStockThreshold})</p>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-semibold text-amber-700 font-mono tabular-nums mt-1">
            {lowStockProducts.length}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Requieren reposición</p>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-zinc-500">Pedidos pendientes de atención</p>
            <Clock className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-semibold text-rose-700 font-mono tabular-nums mt-1">
            {pendingOrders.length}
          </p>
          <p className="text-xs text-zinc-500 mt-1">Por confirmar o despachar</p>
        </div>
      </div>

      {/* Tables: Daily & Monthly */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 font-semibold text-sm text-zinc-900">
            Ventas diarias
          </div>
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Fecha</th>
                  <th className="px-4 py-2.5 font-medium text-center">Pedidos</th>
                  <th className="px-4 py-2.5 font-medium text-right">Ingresos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {dailyReport.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-xs text-zinc-500">
                      Sin datos para este rango.
                    </td>
                  </tr>
                ) : (
                  dailyReport.map((d) => (
                    <tr key={d.date}>
                      <td className="px-4 py-2.5 font-mono text-xs">{d.date}</td>
                      <td className="px-4 py-2.5 text-center font-mono tabular-nums">{d.orders}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">
                        {formatPEN(d.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 font-semibold text-sm text-zinc-900">
            Ventas mensuales
          </div>
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Mes</th>
                  <th className="px-4 py-2.5 font-medium text-center">Pedidos</th>
                  <th className="px-4 py-2.5 font-medium text-right">Ingresos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {monthlyReport.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-xs text-zinc-500">
                      Sin datos para este rango.
                    </td>
                  </tr>
                ) : (
                  monthlyReport.map((m) => (
                    <tr key={m.month}>
                      <td className="px-4 py-2.5 font-mono text-xs">{m.month}</td>
                      <td className="px-4 py-2.5 text-center font-mono tabular-nums">{m.orders}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">
                        {formatPEN(m.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Top Products & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 font-semibold text-sm text-zinc-900">
            Productos más vendidos
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Producto</th>
                  <th className="px-4 py-2.5 font-medium text-center">Uds.</th>
                  <th className="px-4 py-2.5 font-medium text-right">Ingresos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {topSelling.map((item) => (
                  <tr key={item.code}>
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-zinc-900">{item.name}</div>
                      <div className="text-xs text-zinc-500">{item.category}</div>
                    </td>
                    <td className="px-4 py-2.5 text-center font-mono tabular-nums font-semibold">
                      {item.qty}
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">
                      {formatPEN(item.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-zinc-200 font-semibold text-sm text-zinc-900">
            Productos con bajo stock & Pedidos pendientes
          </div>
          <div className="p-4 space-y-4">
            <div>
              <h4 className="text-xs font-semibold text-zinc-700 mb-2">
                Alertas de inventario (≤ {settings.lowStockThreshold} uds)
              </h4>
              {lowStockProducts.length === 0 ? (
                <p className="text-xs text-zinc-500">Todos los productos tienen stock suficiente.</p>
              ) : (
                <div className="space-y-1.5">
                  {lowStockProducts.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-amber-50 border border-amber-200/80"
                    >
                      <span className="font-medium text-zinc-900">
                        {p.code} · {p.name}
                      </span>
                      <span className="font-mono font-semibold text-amber-800">
                        {p.stock} uds
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-zinc-100">
              <h4 className="text-xs font-semibold text-zinc-700 mb-2">
                Pedidos pendientes ({pendingOrders.length})
              </h4>
              {pendingOrders.length === 0 ? (
                <p className="text-xs text-zinc-500">No hay pedidos pendientes actualmente.</p>
              ) : (
                <div className="space-y-1.5">
                  {pendingOrders.map((o) => (
                    <div
                      key={o.id}
                      className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-rose-50/70 border border-rose-200/70"
                    >
                      <span>
                        <strong className="font-mono">{o.orderCode}</strong> · {o.customerName}
                      </span>
                      <span className="font-mono font-semibold text-zinc-900">
                        {formatPEN(o.total)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
