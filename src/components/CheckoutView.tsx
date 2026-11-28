import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Lock,
  PackageCheck,
  Smartphone,
  Building2,
  Banknote,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { PaymentMethod } from '../types/store';
import { formatDateTime, formatPEN } from '../utils/format';

const PAYMENT_OPTIONS: {
  id: PaymentMethod;
  label: string;
  desc: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'Yape',
    label: 'Yape',
    desc: 'Transferencia rápida al número de tienda.',
    Icon: Smartphone,
  },
  {
    id: 'Plin',
    label: 'Plin',
    desc: 'Pago móvil interbancario instantáneo.',
    Icon: Smartphone,
  },
  {
    id: 'Pago contra entrega',
    label: 'Pago contra entrega',
    desc: 'Efectivo o POS al recibir tu pedido.',
    Icon: Banknote,
  },
  {
    id: 'Transferencia bancaria',
    label: 'Transferencia bancaria',
    desc: 'Depósito o transferencia BCP / CCI.',
    Icon: Building2,
  },
];

export const CheckoutView: React.FC = () => {
  const {
    cart,
    products,
    settings,
    cartSubtotal,
    cartShipping,
    cartTotal,
    placeOrder,
    navigateTo,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Yape');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  if (detailedItems.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-3xl font-semibold text-zinc-900 mb-3">
          Tu carrito está vacío
        </h1>
        <p className="text-sm text-zinc-600 mb-6">
          Agrega productos antes de completar tu pedido.
        </p>
        <button
          type="button"
          onClick={() => navigateTo('catalog')}
          className="px-6 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg"
        >
          Ir al catálogo
        </button>
      </section>
    );
  }

  const validate = () => {
    const next: Record<string, string> = {};
    if (customerName.trim().length < 3) {
      next.customerName = 'Ingresa tu nombre completo (mínimo 3 caracteres).';
    }
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (!/^9\d{8}$/.test(cleanPhone)) {
      next.customerPhone = 'Ingresa un número de celular peruano válido (9 dígitos, inicia en 9).';
    }
    if (deliveryAddress.trim().length < 8) {
      next.deliveryAddress = 'Ingresa una dirección de entrega completa (distrito y referencia).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const result = placeOrder({
        customerName,
        customerPhone,
        deliveryAddress,
        paymentMethod,
        notes,
      });
      setSubmitting(false);
      if (!result.ok && result.error) {
        setSubmitError(result.error);
      }
    }, 240);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        type="button"
        onClick={() => navigateTo('cart')}
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al carrito
      </button>

      <div className="mb-8">
        <p className="text-xs font-medium text-rose-700 mb-1.5">Finalizar compra</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900">
          Datos de envío y pago
        </h1>
      </div>

      {/* Honest Demo Payment Notice */}
      <div className="mb-8 p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-950">
        <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold">Modo demostración sin pasarela de cobro automático</p>
          <p className="text-xs text-amber-900 mt-0.5 leading-relaxed">
            Al confirmar, el pedido se guardará en tu navegador (<code className="font-mono">LocalStorage</code>), se descontará el stock y el estado de pago quedará explícitamente registrado como <strong>Pendiente de pago</strong> hasta su verificación manual.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 space-y-6" noValidate>
          {submitError && (
            <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800">
              {submitError}
            </div>
          )}

          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-zinc-900">1. Datos del cliente</h2>

            <div>
              <label htmlFor="checkout-name" className="block text-sm font-medium text-zinc-800 mb-1.5">
                Nombre completo <span className="text-rose-600">*</span>
              </label>
              <input
                id="checkout-name"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Ej. María Fernanda López"
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              {errors.customerName && (
                <p className="text-xs text-rose-600 mt-1">{errors.customerName}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="block text-sm font-medium text-zinc-800 mb-1.5">
                Número de celular <span className="text-rose-600">*</span>
              </label>
              <input
                id="checkout-phone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Ej. 987654321"
                className="w-full px-3.5 py-2.5 text-sm font-mono border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              {errors.customerPhone && (
                <p className="text-xs text-rose-600 mt-1">{errors.customerPhone}</p>
              )}
            </div>

            <div>
              <label htmlFor="checkout-address" className="block text-sm font-medium text-zinc-800 mb-1.5">
                Dirección de entrega <span className="text-rose-600">*</span>
              </label>
              <input
                id="checkout-address"
                type="text"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Ej. Av. Benavides 1240, Dpto 402, Miraflores, Lima"
                className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
              />
              {errors.deliveryAddress && (
                <p className="text-xs text-rose-600 mt-1">{errors.deliveryAddress}</p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200 space-y-4">
            <h2 className="text-lg font-semibold text-zinc-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-rose-600" />
              2. Método de pago
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map(({ id, label, desc, Icon }) => {
                const selected = paymentMethod === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    className={`text-left p-4 rounded-xl border transition-all ${
                      selected
                        ? 'border-zinc-900 bg-rose-50/70 ring-1 ring-zinc-900'
                        : 'border-zinc-200 bg-white hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-semibold text-zinc-900">{label}</span>
                      <Icon className={`w-4 h-4 ${selected ? 'text-rose-700' : 'text-zinc-400'}`} />
                    </div>
                    <p className="text-xs text-zinc-600">{desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Dynamic Payment Instructions */}
            <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-zinc-700 space-y-1">
              {paymentMethod === 'Yape' && (
                <>
                  <p className="font-semibold text-zinc-900">Instrucciones para Yape:</p>
                  <p>Número Yape: <span className="font-mono font-medium">{settings.yapeNumber}</span>. El pedido se registrará como Pendiente de pago hasta validar el comprobante.</p>
                </>
              )}
              {paymentMethod === 'Plin' && (
                <>
                  <p className="font-semibold text-zinc-900">Instrucciones para Plin:</p>
                  <p>Número Plin: <span className="font-mono font-medium">{settings.plinNumber}</span>. Tu pedido quedará en estado Pendiente de pago hasta confirmar la transferencia.</p>
                </>
              )}
              {paymentMethod === 'Transferencia bancaria' && (
                <>
                  <p className="font-semibold text-zinc-900">Datos bancarios:</p>
                  <p className="font-mono">{settings.bankAccountInfo}</p>
                  <p>Estado inicial del pago: Pendiente de pago.</p>
                </>
              )}
              {paymentMethod === 'Pago contra entrega' && (
                <>
                  <p className="font-semibold text-zinc-900">Pago al recibir:</p>
                  <p>Cancelas el total al repartidor al momento de la entrega. Estado inicial: Pendiente de pago.</p>
                </>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200">
            <label htmlFor="checkout-notes" className="block text-sm font-medium text-zinc-800 mb-1.5">
              Observaciones del pedido (opcional)
            </label>
            <textarea
              id="checkout-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Referencia de domicilio, horario preferido o nota de regalo..."
              className="w-full px-3.5 py-2.5 text-sm border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 disabled:bg-zinc-400 rounded-lg transition-colors min-h-[46px]"
          >
            <Lock className="w-4 h-4" />
            {submitting ? 'Registrando pedido...' : `Confirmar pedido (${formatPEN(cartTotal)})`}
          </button>
        </form>

        {/* Order Summary */}
        <aside className="lg:col-span-5 bg-[#FAF6F7] border border-zinc-200 rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-zinc-900">
            Resumen de tu pedido
          </h2>

          <div className="divide-y divide-rose-200/60 max-h-80 overflow-y-auto pr-1">
            {detailedItems.map(({ product, quantity }) => (
              <div key={product.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-zinc-900 truncate">{product.name}</p>
                  <p className="text-xs text-zinc-500 font-mono tabular-nums">
                    {quantity} × {formatPEN(product.price)}
                  </p>
                </div>
                <span className="font-mono tabular-nums font-semibold text-zinc-900 shrink-0">
                  {formatPEN(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-rose-200/70 space-y-2 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">{formatPEN(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Envío</span>
              <span className="font-mono tabular-nums">
                {cartShipping === 0 ? 'Gratis' : formatPEN(cartShipping)}
              </span>
            </div>
            <div className="pt-2 border-t border-rose-200/70 flex justify-between text-lg font-semibold text-zinc-900">
              <span>Total</span>
              <span className="font-mono tabular-nums">{formatPEN(cartTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};

export const OrderConfirmationView: React.FC = () => {
  const { lastCreatedOrder, navigateTo } = useStore();

  if (!lastCreatedOrder) {
    return (
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-zinc-900 mb-3">
          No hay un pedido reciente
        </h1>
        <button
          type="button"
          onClick={() => navigateTo('my-orders')}
          className="px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 rounded-lg"
        >
          Ir a Mis pedidos
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <p className="text-xs font-medium text-rose-700">Pedido registrado correctamente</p>
            <h1 className="font-display text-3xl font-semibold text-zinc-900 mt-1">
              ¡Gracias por tu compra, {lastCreatedOrder.customerName}!
            </h1>
            <p className="text-sm text-zinc-600 mt-1">
              Fecha: {formatDateTime(lastCreatedOrder.createdAt)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-[#FAF6F7] border border-rose-100 text-sm">
          <div>
            <span className="text-xs text-zinc-500 block">Código único</span>
            <span className="font-mono font-semibold text-zinc-900">
              {lastCreatedOrder.orderCode}
            </span>
          </div>
          <div>
            <span className="text-xs text-zinc-500 block">Estado del pedido</span>
            <span className="font-semibold text-zinc-900">{lastCreatedOrder.orderStatus}</span>
          </div>
          <div>
            <span className="text-xs text-zinc-500 block">Estado del pago</span>
            <span className="font-semibold text-amber-800">{lastCreatedOrder.paymentStatus}</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
          <strong>Importante:</strong> Este pedido se encuentra en estado <strong>Pendiente de pago</strong> ({lastCreatedOrder.paymentMethod}). En este modo de demostración con LocalStorage no se realizan cobros automáticos; el administrador puede verificar y actualizar tu pedido desde el Dashboard.
        </div>

        <div className="space-y-2 text-sm border-t border-zinc-200 pt-5">
          <h2 className="font-semibold text-zinc-900">Detalle de productos</h2>
          <div className="divide-y divide-zinc-100">
            {lastCreatedOrder.items.map((item) => (
              <div key={item.productId} className="py-2.5 flex justify-between gap-4">
                <div>
                  <span className="font-medium text-zinc-900">{item.name}</span>
                  <span className="text-xs text-zinc-500 ml-2 font-mono">× {item.quantity}</span>
                </div>
                <span className="font-mono tabular-nums font-medium text-zinc-900">
                  {formatPEN(item.subtotal)}
                </span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-zinc-200 flex justify-between text-base font-semibold text-zinc-900">
            <span>Total del pedido</span>
            <span className="font-mono tabular-nums">{formatPEN(lastCreatedOrder.total)}</span>
          </div>
        </div>

        <div className="pt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigateTo('my-orders')}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors"
          >
            <PackageCheck className="w-4 h-4" />
            Ver seguimiento de pedido
          </button>
          <button
            type="button"
            onClick={() => navigateTo('catalog')}
            className="px-5 py-2.5 text-sm font-medium text-zinc-800 bg-white border border-zinc-200 hover:bg-zinc-50 rounded-lg transition-colors"
          >
            Seguir comprando
          </button>
        </div>
      </div>
    </section>
  );
};
