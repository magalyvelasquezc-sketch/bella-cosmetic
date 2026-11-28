import React, { useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, ShoppingBag, Truck, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatPEN } from '../utils/format';
import { ProductVisual } from './ProductVisual';
import { ProductCard } from './ProductCard';

export const ProductDetailView: React.FC = () => {
  const {
    products,
    selectedProductId,
    settings,
    navigateTo,
    addToCart,
    setIsCartOpen,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId);
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-zinc-900 mb-3">
          Producto no encontrado
        </h1>
        <button
          type="button"
          onClick={() => navigateTo('catalog')}
          className="px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 rounded-lg"
        >
          Volver al catálogo
        </button>
      </div>
    );
  }

  const isOutOfStock = product.stock <= 0;
  const relatedProducts = products
    .filter((p) => p.active && p.id !== product.id && p.category === product.category)
    .slice(0, 3);

  const handleAdd = (goCheckout = false) => {
    const safeQty = Math.min(Math.max(1, quantity), product.stock);
    const added = addToCart(product.id, safeQty);
    if (added) {
      if (goCheckout) {
        navigateTo('checkout');
      } else {
        setIsCartOpen(true);
      }
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button
        type="button"
        onClick={() => navigateTo('catalog')}
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-8"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver al catálogo
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Sticky Product Visual */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#FAF6F7] border border-zinc-200/80">
            <ProductVisual
              image={product.image}
              alt={product.name}
              category={product.category}
              className="w-full h-full"
            />
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
              <span className="font-medium text-rose-700">{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">Código: {product.code}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isOutOfStock ? 'Agotado' : `${product.stock} unidades disponibles`}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900 leading-tight">
              {product.name}
            </h1>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-zinc-900 font-mono tabular-nums">
              {formatPEN(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-base text-zinc-400 line-through font-mono tabular-nums">
                {formatPEN(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="text-base text-zinc-600 leading-relaxed">{product.description}</p>

          {product.benefits.length > 0 && (
            <div className="bg-[#FAF6F7] border border-rose-100 rounded-xl p-5 space-y-2.5">
              <h2 className="text-sm font-semibold text-zinc-900">Beneficios principales</h2>
              <ul className="space-y-2">
                {product.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-zinc-700">
                    <Check className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="pt-4 border-t border-zinc-200 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-zinc-800">Cantidad:</span>
              <div className="inline-flex items-center border border-zinc-300 rounded-lg bg-white">
                <button
                  type="button"
                  disabled={isOutOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Disminuir cantidad"
                  className="w-10 h-10 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 text-sm font-semibold font-mono tabular-nums">
                  {isOutOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Aumentar cantidad"
                  className="w-10 h-10 inline-flex items-center justify-center text-zinc-700 hover:bg-zinc-100 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {!isOutOfStock && (
                <span className="text-xs text-zinc-500 tabular-nums">
                  Máx. {product.stock}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAdd(false)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 disabled:bg-zinc-300 disabled:text-zinc-500 rounded-lg transition-colors min-h-[44px]"
              >
                <ShoppingBag className="w-4 h-4" />
                {isOutOfStock ? 'Producto agotado' : 'Agregar al carrito'}
              </button>
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAdd(true)}
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium text-zinc-900 bg-rose-50 hover:bg-rose-100 border border-rose-200 disabled:opacity-50 rounded-lg transition-colors min-h-[44px]"
              >
                Comprar ahora
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-zinc-600">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-rose-600 shrink-0" />
              <span>
                Envío gratis desde {formatPEN(settings.freeShippingThreshold)} (tarifa estándar{' '}
                {formatPEN(settings.shippingFee)})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Yape · Plin · Contra entrega · Transferencia</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <div className="mt-20 pt-12 border-t border-zinc-200">
          <h2 className="font-display text-2xl font-semibold text-zinc-900 mb-6">
            También en {product.category}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
