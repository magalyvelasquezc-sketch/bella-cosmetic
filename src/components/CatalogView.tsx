import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

type PriceRangeFilter = 'todos' | 'hasta-80' | '80-140' | 'mas-140';
type SortOption = 'relevancia' | 'precio-asc' | 'precio-desc' | 'nombre';

export const CatalogView: React.FC = () => {
  const {
    products,
    categories,
    catalogCategoryFilter,
    setCatalogCategoryFilter,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('todos');
  const [sortBy, setSortBy] = useState<SortOption>('relevancia');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const activeCategoryNames = useMemo(
    () => categories.filter((c) => c.active).map((c) => c.name),
    [categories]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return products
      .filter((p) => p.active)
      .filter((p) => {
        if (catalogCategoryFilter !== 'Todas' && p.category !== catalogCategoryFilter) {
          return false;
        }
        if (onlyAvailable && p.stock <= 0) {
          return false;
        }
        if (priceRange === 'hasta-80' && p.price > 80) return false;
        if (priceRange === '80-140' && (p.price < 80 || p.price > 140)) return false;
        if (priceRange === 'mas-140' && p.price <= 140) return false;

        if (q) {
          const hay = `${p.name} ${p.code} ${p.description} ${p.category}`.toLowerCase();
          return hay.includes(q);
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'precio-asc') return a.price - b.price;
        if (sortBy === 'precio-desc') return b.price - a.price;
        if (sortBy === 'nombre') return a.name.localeCompare(b.name);
        return Number(b.featured) - Number(a.featured);
      });
  }, [products, catalogCategoryFilter, onlyAvailable, priceRange, searchQuery, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setCatalogCategoryFilter('Todas');
    setPriceRange('todos');
    setSortBy('relevancia');
    setOnlyAvailable(false);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <p className="text-xs font-medium text-rose-700 mb-1.5">Tienda Virtual</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900">
          Catálogo de Productos
        </h1>
        <p className="text-sm text-zinc-600 mt-2 max-w-2xl">
          Encuentra maquillaje, labiales, cremas faciales, perfumes y tratamientos para piel y cabello con disponibilidad actualizada en tiempo real.
        </p>
      </div>

      {/* Search & Filters Toolbar */}
      <div className="bg-[#FAF6F7] border border-zinc-200/80 rounded-2xl p-4 sm:p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por nombre, código o ingrediente..."
              aria-label="Buscar productos"
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value as PriceRangeFilter)}
              aria-label="Filtrar por precio"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
            >
              <option value="todos">Todos los precios</option>
              <option value="hasta-80">Hasta S/ 80</option>
              <option value="80-140">De S/ 80 a S/ 140</option>
              <option value="mas-140">Más de S/ 140</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Ordenar productos"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
            >
              <option value="relevancia">Destacados</option>
              <option value="precio-asc">Menor precio</option>
              <option value="precio-desc">Mayor precio</option>
              <option value="nombre">Nombre A–Z</option>
            </select>
          </div>

          <div className="md:col-span-2 flex items-center justify-between md:justify-end gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="rounded border-zinc-300 text-rose-600 focus:ring-rose-400"
              />
              Con stock
            </label>
          </div>
        </div>

        {/* Interactive Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rose-200/50">
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Categorías:
          </span>
          <button
            type="button"
            onClick={() => setCatalogCategoryFilter('Todas')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              catalogCategoryFilter === 'Todas'
                ? 'bg-zinc-900 text-white'
                : 'bg-white text-zinc-700 border border-zinc-200 hover:bg-rose-50'
            }`}
          >
            Todas
          </button>
          {activeCategoryNames.map((catName) => (
            <button
              key={catName}
              type="button"
              onClick={() => setCatalogCategoryFilter(catName)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                catalogCategoryFilter === catName
                  ? 'bg-zinc-900 text-white'
                  : 'bg-white text-zinc-700 border border-zinc-200 hover:bg-rose-50'
              }`}
            >
              {catName}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-6 text-xs text-zinc-500">
        <span className="tabular-nums">
          Mostrando {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'producto' : 'productos'}
        </span>
        {(searchQuery || catalogCategoryFilter !== 'Todas' || priceRange !== 'todos' || onlyAvailable) && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-rose-700 hover:text-rose-900 font-medium"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 px-4 bg-[#FAF6F7] border border-zinc-200/80 rounded-2xl">
          <h2 className="text-lg font-semibold text-zinc-900 mb-1">
            No encontramos productos con esos filtros
          </h2>
          <p className="text-sm text-zinc-600 mb-6">
            Intenta cambiar la búsqueda, el rango de precio o seleccionar otra categoría.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="px-5 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors"
          >
            Restablecer catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};
