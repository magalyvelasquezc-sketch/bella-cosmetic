import React from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPEN } from '../utils/format';
import { ProductVisual } from './ProductVisual';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setIsCartOpen,
    cart,
    products,
    settings,
    cartSubtotal,
    cartShipping,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    navigateTo,
  } = useStore();

  if (!isCartOpen) return null;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Carrito de compras">
      <div
        className="fixed inset-0 bg-zinc-950/45 backdrop-blur-[2px]"
        onClick={() => setIsCartOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-zinc-200 z-10">
        <div className="px-6 py-5 border-b border-zinc-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-rose-600" />
            <h2 className="font-display text-xl font-semibold text-zinc-900">Tu Carrito</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Cerrar carrito"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {detailedItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-rose-50 flex items-center justify-center mb-4">
              <ShoppingBag className="w-7 h-7 text-rose-500" />
            </div>
            <h3 className="text-base font-semibold text-zinc-900 mb-1">
              Tu carrito está vacío
            </h3>
            <p className="text-sm text-zinc-500 mb-6 max-w-xs">
              Explora nuestra colección de maquillaje, cuidado facial y fragancias para agregar tus favoritos.
            </p>
            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigateTo('catalog');
              }}
              className="px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors"
            >
              Ver catálogo
            </button>
          </div>
        ) : (
          <>
            <div className="px-6 py-3 bg-rose-50/70 border-b border-rose-100 text-xs text-zinc-700">
              {cartSubtotal >= settings.freeShippingThreshold ? (
                <span className="font-medium text-rose-800">
                  ¡Genial! Tu pedido califica para envío gratuito en Lima.
                </span>
              ) : (
                <span>
                  Agrega{' '}
                  <strong className="font-mono tabular-nums text-zinc-900">
                    {formatPEN(settings.freeShippingThreshold - cartSubtotal)}
                  </strong>{' '}
                  más para obtener envío gratis.
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-zinc-100 px-6">
              {detailedItems.map(({ product, quantity }) => (
                <div key={product.id} className="py-4 flex gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-[#FAF6F7] border border-zinc-200/80 shrink-0">
                    <ProductVisual
                      image={product.image}
                      alt={product.name}
                      category={product.category}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-zinc-900 truncate">
                        {product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Eliminar ${product.name}`}
                        className="text-zinc-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-500 mt-0.5 tabular-nums font-mono">
                      Unitario: {formatPEN(product.price)} · Stock: {product.stock}
                    </p>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-zinc-200 rounded-lg bg-zinc-50">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          aria-label="Disminuir cantidad"
                          className="w-8 h-8 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-200/70 rounded-l-lg"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-semibold tabular-nums font-mono text-zinc-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          disabled={quantity >= product.stock}
                          aria-label="Aumentar cantidad"
                          className="w-8 h-8 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-200/70 disabled:opacity-40 disabled:cursor-not-allowed rounded-r-lg"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-zinc-900 tabular-nums font-mono">
                        {formatPEN(product.price * quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 border-t border-zinc-200 bg-zinc-50/70 space-y-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatPEN(cartSubtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-600">
                  <span>Envío estimado</span>
                  <span className="font-mono tabular-nums">
                    {cartShipping === 0 ? 'Gratis' : formatPEN(cartShipping)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-zinc-900 pt-2 border-t border-zinc-200">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">{formatPEN(cartTotal)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    navigateTo('checkout');
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors"
                >
                  Finalizar pedido
                  <ArrowRight className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigateTo('cart');
                    }}
                    className="px-3 py-2.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg transition-colors"
                  >
                    Ver carrito completo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigateTo('catalog');
                    }}
                    className="px-3 py-2.5 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg transition-colors"
                  >
                    Continuar comprando
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
};
