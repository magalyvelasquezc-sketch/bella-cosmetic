import React from 'react';
import { ArrowRight, MapPin, Phone, Mail, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_BANNER_IMAGE } from '../data/seedData';
import { formatPEN } from '../utils/format';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

export const HomeView: React.FC = () => {
  const {
    products,
    categories,
    settings,
    navigateTo,
    openCategoryInCatalog,
    openProductDetail,
    addToCart,
    setIsCartOpen,
  } = useStore();

  const activeProducts = products.filter((p) => p.active);
  const featuredProducts = activeProducts.filter((p) => p.featured).slice(0, 6);
  const offerProducts = activeProducts
    .filter((p) => p.isOffer && p.originalPrice && p.originalPrice > p.price)
    .slice(0, 3);

  return (
    <div className="bg-white">
      {/* Hero Banner */}
      <section className="relative bg-[#FDF6F8] border-b border-rose-100 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-medium tracking-widest uppercase text-rose-700">
                Bella Cosmetics · Colección 2026
              </p>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-zinc-900 leading-[1.1] text-balance">
                Belleza auténtica para tu ritual diario.
              </h1>

              <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
                Descubre cosméticos de alta pigmentación, cuidado facial hidratante y fragancias de autor diseñadas para resaltar tu luz natural cada día.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => navigateTo('catalog')}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors min-h-[44px]"
                >
                  Comprar ahora
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('ofertas-especiales');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-medium text-zinc-900 bg-white hover:bg-rose-50 border border-zinc-300 rounded-lg transition-colors min-h-[44px]"
                >
                  Ver ofertas especiales
                </button>
              </div>

              <div className="pt-4 border-t border-rose-200/70 grid grid-cols-3 gap-4 text-xs text-zinc-600">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Envío gratis desde {formatPEN(settings.freeShippingThreshold)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Yape, Plin y Contra entrega</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Stock real sincronizado</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[360px] rounded-2xl overflow-hidden border border-rose-200/60 shadow-sm bg-white">
                <img
                  src={HERO_BANNER_IMAGE}
                  alt="Colección editorial de productos cosméticos Bella Cosmetics sobre piedra travertino"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categorías */}
      <section id="categorias-destacadas" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium text-rose-700 mb-1.5">Explora por línea</p>
            <h2 className="font-display text-3xl font-semibold text-zinc-900">
              Categorías de productos
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigateTo('catalog')}
            className="text-sm font-medium text-zinc-900 hover:text-rose-700 inline-flex items-center gap-1.5"
          >
            Ver todo el catálogo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories
            .filter((c) => c.active)
            .map((category, index) => {
              const count = activeProducts.filter((p) => p.category === category.name).length;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => openCategoryInCatalog(category.name)}
                  className="group text-left p-6 rounded-2xl bg-[#FAF6F7] hover:bg-rose-50/90 border border-zinc-200/80 hover:border-rose-300 transition-all duration-200 flex flex-col justify-between min-h-[148px]"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-3">
                    <span className="font-mono tabular-nums">0{index + 1}</span>
                    <span className="tabular-nums">{count} productos</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-zinc-900 group-hover:text-rose-800 transition-colors">
                      {category.name}
                    </h3>
                    <p className="text-sm text-zinc-600 mt-1 line-clamp-2">
                      {category.description}
                    </p>
                  </div>
                </button>
              );
            })}
        </div>
      </section>

      {/* Productos Destacados */}
      <section className="bg-zinc-50/70 border-y border-zinc-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-rose-700 mb-1.5">Selección curada</p>
              <h2 className="font-display text-3xl font-semibold text-zinc-900">
                Productos destacados
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('catalog')}
              className="px-4 py-2 text-sm font-medium text-zinc-800 bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg transition-colors"
            >
              Explorar {activeProducts.length} productos
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Ofertas Especiales */}
      {offerProducts.length > 0 && (
        <section id="ofertas-especiales" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="mb-10">
            <p className="text-xs font-medium text-rose-700 mb-1.5">Precios de temporada</p>
            <h2 className="font-display text-3xl font-semibold text-zinc-900">
              Ofertas especiales
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {offerProducts.map((product) => {
              const discountPct = product.originalPrice
                ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
                : 0;

              return (
                <div
                  key={product.id}
                  className="flex flex-col sm:flex-row lg:flex-col bg-[#FDF6F8] border border-rose-200/80 rounded-2xl overflow-hidden"
                >
                  <div className="sm:w-2/5 lg:w-full aspect-[4/3] bg-white overflow-hidden">
                    <ProductVisual
                      image={product.image}
                      alt={product.name}
                      category={product.category}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-rose-700 font-medium mb-2">
                        <span>-{discountPct}% descuento</span>
                        <span aria-hidden="true">·</span>
                        <span>{product.category}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-zinc-900 mb-2">
                        {product.name}
                      </h3>
                      <p className="text-sm text-zinc-600 line-clamp-2 mb-4">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-rose-200/70 flex items-center justify-between gap-3">
                      <div>
                        <div className="text-lg font-semibold text-zinc-900 font-mono tabular-nums">
                          {formatPEN(product.price)}
                        </div>
                        {product.originalPrice && (
                          <div className="text-xs text-zinc-400 line-through font-mono tabular-nums">
                            {formatPEN(product.originalPrice)}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openProductDetail(product.id)}
                          className="px-3 py-2 text-xs font-medium text-zinc-800 bg-white border border-zinc-200 hover:bg-zinc-100 rounded-lg"
                        >
                          Detalles
                        </button>
                        <button
                          type="button"
                          disabled={product.stock <= 0}
                          onClick={() => {
                            if (addToCart(product.id, 1)) setIsCartOpen(true);
                          }}
                          className="px-3.5 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-rose-700 disabled:bg-zinc-300 rounded-lg transition-colors"
                        >
                          Agregar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Información de la Tienda y Contacto */}
      <section className="bg-zinc-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-medium uppercase tracking-widest text-rose-300">
                Sobre Bella Cosmetics
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
                Cosmética consciente con atención personalizada en todo el Perú.
              </h2>
              <p className="text-zinc-300 leading-relaxed max-w-2xl">
                Seleccionamos fórmulas dermatológicamente testeadas, libres de crueldad animal y pensadas para el clima y tonos de piel reales. Realiza tu pedido en línea con Yape, Plin, transferencia o pago contra entrega.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => navigateTo('contact')}
                  className="px-5 py-2.5 text-sm font-medium bg-white text-zinc-900 hover:bg-rose-100 rounded-lg transition-colors"
                >
                  Ir a Contacto
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('my-orders')}
                  className="px-5 py-2.5 text-sm font-medium text-white border border-zinc-700 hover:border-rose-400 rounded-lg transition-colors"
                >
                  Consultar mis pedidos
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 bg-zinc-800/70 border border-zinc-700/80 rounded-2xl p-6 space-y-4 text-sm">
              <h3 className="text-base font-semibold text-white">Información de la tienda</h3>
              <div className="flex items-start gap-3 text-zinc-300">
                <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-white">Boutique Principal</p>
                  <p>{settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-zinc-300">
                <Phone className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-white">WhatsApp y Pedidos</p>
                  <p className="font-mono tabular-nums">+{settings.whatsappNumber}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 text-zinc-300">
                <Mail className="w-4 h-4 text-rose-400 shrink-0 mt-1" />
                <div>
                  <p className="font-medium text-white">Correo de Atención</p>
                  <p>{settings.contactEmail}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
