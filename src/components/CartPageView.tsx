import React from 'react';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPEN } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export const CartPageView: React.FC = () => {
  const {
    cart,
    products,
    settings,
    cartSubtotal,
    cartShipping,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    navigateTo,
    openProductDetail,
  } = useStore();

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-medium text-rose-700 mb-1.5">Resumen de compra</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900">
            Carrito de Compras
          </h1>
        </div>
        {detailedItems.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-xs font-medium text-zinc-500 hover:text-rose-700"
          >
            Vaciar carrito
          </button>
        )}
      </div>

      {detailedItems.length === 0 ? (
        <div className="bg-[#FAF6F7] border border-zinc-200/80 rounded-2xl p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-white border border-rose-100 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-7 h-7 text-rose-500" />
          </div>
          <h2 className="text-lg font-semibold text-zinc-900 mb-1">
            Aún no has agregado productos
          </h2>
          <p className="text-sm text-zinc-600 mb-6 max-w-md mx-auto">
            Visita nuestro catálogo para descubrir productos de maquillaje, cremas faciales, labiales y perfumes.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('catalog')}
            className="px-6 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors"
          >
            Explorar productos
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items table */}
          <div className="lg:col-span-8 bg-white border border-zinc-200 rounded-2xl divide-y divide-zinc-100 overflow-hidden">
            {detailedItems.map(({ product, quantity }) => (
              <div key={product.id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  type="button"
                  onClick={() => openProductDetail(product.id)}
                  className="w-24 h-20 rounded-xl overflow-hidden bg-[#FAF6F7] border border-zinc-200 shrink-0"
                >
                  <ProductVisual
                    image={product.image}
                    alt={product.name}
                    category={product.category}
                    className="w-full h-full"
                  />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="text-xs text-rose-700 font-medium">{product.category}</div>
                  <button
                    type="button"
                    onClick={() => openProductDetail(product.id)}
                    className="text-base font-semibold text-zinc-900 hover:text-rose-700 text-left truncate block max-w-full"
                  >
                    {product.name}
                  </button>
                  <div className="text-xs text-zinc-500 mt-1 font-mono tabular-nums">
                    Precio unitario: {formatPEN(product.price)} · Stock disponible: {product.stock}
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-zinc-50">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(product.id, quantity - 1)}
                      aria-label="Disminuir cantidad"
                      className="w-9 h-9 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-200/70 rounded-l-lg"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-semibold font-mono tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(product.id, quantity + 1)}
                      disabled={quantity >= product.stock}
                      aria-label="Aumentar cantidad"
                      className="w-9 h-9 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-200/70 disabled:opacity-40 rounded-r-lg"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="w-24 text-right font-semibold text-zinc-900 font-mono tabular-nums">
                    {formatPEN(product.price * quantity)}
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(product.id)}
                    aria-label={`Eliminar ${product.name}`}
                    className="p-2 text-zinc-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <aside className="lg:col-span-4 bg-[#FAF6F7] border border-zinc-200 rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-zinc-900">
              Total del pedido
            </h2>

            <div className="space-y-2.5 text-sm">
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
              <div className="text-xs text-zinc-500">
                Envío gratuito en compras desde {formatPEN(settings.freeShippingThreshold)}.
              </div>
              <div className="pt-3 border-t border-rose-200/70 flex justify-between text-lg font-semibold text-zinc-900">
                <span>Total a pagar</span>
                <span className="font-mono tabular-nums">{formatPEN(cartTotal)}</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('checkout')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors"
              >
                Finalizar pedido
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => navigateTo('catalog')}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-zinc-800 bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Continuar comprando
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};
