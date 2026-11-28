import React, { useState } from 'react';
import { RotateCcw, Save, Database } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const AdminSettings: React.FC = () => {
  const { settings, updateSettings, resetDemoData } = useStore();
  const [form, setForm] = useState(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <form
        onSubmit={handleSave}
        className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5"
      >
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">Configuración de la tienda</h2>
          <p className="text-xs text-zinc-500">
            Actualiza los datos de contacto, cuentas de pago y umbrales de envío e inventario.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Nombre comercial
            </label>
            <input
              type="text"
              value={form.storeName}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              WhatsApp (con código país)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Correo de contacto
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Horario de atención
            </label>
            <input
              type="text"
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">Dirección</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Cuenta Yape</label>
            <input
              type="text"
              value={form.yapeNumber}
              onChange={(e) => setForm({ ...form, yapeNumber: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">Cuenta Plin</label>
            <input
              type="text"
              value={form.plinNumber}
              onChange={(e) => setForm({ ...form, plinNumber: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-700 mb-1">
            Cuenta bancaria / CCI
          </label>
          <input
            type="text"
            value={form.bankAccountInfo}
            onChange={(e) => setForm({ ...form, bankAccountInfo: e.target.value })}
            className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Umbral bajo stock
            </label>
            <input
              type="number"
              min="1"
              value={form.lowStockThreshold}
              onChange={(e) =>
                setForm({ ...form, lowStockThreshold: Number(e.target.value) || 5 })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Envío gratis desde (S/)
            </label>
            <input
              type="number"
              min="0"
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1">
              Tarifa envío (S/)
            </label>
            <input
              type="number"
              min="0"
              value={form.shippingFee}
              onChange={(e) =>
                setForm({ ...form, shippingFee: Number(e.target.value) || 0 })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg"
          >
            <Save className="w-4 h-4" />
            Guardar configuración
          </button>
        </div>
      </form>

      {/* Storage & Demo Reset */}
      <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Database className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-base font-semibold text-zinc-900">
              Almacenamiento LocalStorage (Modo Demostración)
            </h3>
            <p className="text-xs text-zinc-600 mt-1 leading-relaxed">
              Esta aplicación guarda productos, categorías, clientes, pedidos y configuración en el navegador mediante <code className="font-mono">LocalStorage</code> porque Firebase no está configurado. Puedes restablecer todos los datos iniciales de ejemplo en cualquier momento.
            </p>
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restablecer datos de demostración
          </button>
        ) : (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-rose-900">
              ¿Confirmas restaurar el catálogo y pedidos iniciales? Se perderán las compras de prueba locales.
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
              >
                Sí, restablecer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
