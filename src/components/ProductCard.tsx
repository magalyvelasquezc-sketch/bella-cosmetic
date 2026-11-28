import React from 'react';
import { Eye, ShoppingBag } from 'lucide-react';
import { Product } from '../types/store';
import { formatPEN } from '../utils/format';
import { useStore } from '../context/StoreContext';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, openProductDetail, setIsCartOpen } = useStore();
  const isOutOfStock = product.stock <= 0;

  const handleAdd = () => {
    const added = addToCart(product.id, 1);
    if (added) {
      setIsCartOpen(true);
    }
  };

  return (
    <article className="group flex flex-col bg-white border border-zinc-200/80 rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-rose-200">
      <button
        type="button"
        onClick={() => openProductDetail(product.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF6F7] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
      >
        <ProductVisual
          image={product.image}
          alt={product.name}
          category={product.category}
          className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {product.isOffer && product.originalPrice && product.originalPrice > product.price && (
          <span className="absolute top-3 left-3 bg-zinc-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-md tracking-wide">
            Oferta
          </span>
        )}
        {isOutOfStock && (
          <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center">
            <span className="bg-zinc-900 text-white text-xs font-medium px-3 py-1.5 rounded-md">
              Agotado
            </span>
          </div>
        )}
      </button>

      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1.5">
          <span className="font-medium text-rose-700">{product.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {isOutOfStock ? 'Sin stock' : `${product.stock} disponibles`}
          </span>
        </div>

        <h3 className="text-base font-semibold text-zinc-900 leading-snug line-clamp-1 mb-1.5">
          <button
            type="button"
            onClick={() => openProductDetail(product.id)}
            className="text-left hover:text-rose-700 transition-colors focus:outline-none focus-visible:underline"
          >
            {product.name}
          </button>
        </h3>

        <p className="text-sm text-zinc-600 line-clamp-2 leading-relaxed mb-4 flex-1">
          {product.description}
        </p>

        <div className="flex items-baseline gap-2.5 mb-4">
          <span className="text-lg font-semibold text-zinc-900 tabular-nums font-mono">
            {formatPEN(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-zinc-400 line-through tabular-nums font-mono">
              {formatPEN(product.originalPrice)}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-zinc-100">
          <button
            type="button"
            onClick={() => openProductDetail(product.id)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-zinc-800 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 rounded-lg transition-colors whitespace-nowrap"
          >
            <Eye className="w-3.5 h-3.5" />
            Ver detalles
          </button>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-white bg-zinc-900 hover:bg-rose-700 disabled:bg-zinc-300 disabled:text-zinc-500 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {isOutOfStock ? 'Agotado' : 'Agregar'}
          </button>
        </div>
      </div>
    </article>
  );
};
