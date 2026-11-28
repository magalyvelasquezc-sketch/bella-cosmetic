import React, { useMemo, useState } from 'react';
import { Edit2, Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { PRESET_VISUAL_OPTIONS } from '../../data/seedData';
import { Product } from '../../types/store';
import { formatPEN } from '../../utils/format';
import { ProductVisual } from '../ProductVisual';

export const AdminProducts: React.FC = () => {
  const {
    products,
    categories,
    settings,
    addProduct,
    updateProduct,
    deleteProduct,
    updateProductStock,
  } = useStore();

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Todas');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [stockEditTarget, setStockEditTarget] = useState<Product | null>(null);
  const [stockEditVal, setStockEditVal] = useState<string>('0');

  // Form state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [benefitsText, setBenefitsText] = useState('');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Maquillaje');
  const [stock, setStock] = useState('10');
  const [image, setImage] = useState(PRESET_VISUAL_OPTIONS[0].value);
  const [featured, setFeatured] = useState(false);
  const [isOffer, setIsOffer] = useState(false);
  const [active, setActive] = useState(true);
  const [formError, setFormError] = useState('');

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'Todas' && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, catFilter, search]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setCode(`BC-${100 + products.length + 1}`);
    setName('');
    setDescription('');
    setBenefitsText('Fórmula dermatológicamente testeada\nAcabado de larga duración');
    setPrice('');
    setOriginalPrice('');
    setCategory(categories[0]?.name || 'Maquillaje');
    setStock('15');
    setImage(PRESET_VISUAL_OPTIONS[0].value);
    setFeatured(false);
    setIsOffer(false);
    setActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setCode(product.code);
    setName(product.name);
    setDescription(product.description);
    setBenefitsText(product.benefits.join('\n'));
    setPrice(String(product.price));
    setOriginalPrice(product.originalPrice ? String(product.originalPrice) : '');
    setCategory(product.category);
    setStock(String(product.stock));
    setImage(product.image);
    setFeatured(product.featured);
    setIsOffer(product.isOffer);
    setActive(product.active);
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(price);
    const numStock = Number(stock);
    const numOrig = originalPrice ? Number(originalPrice) : undefined;

    if (name.trim().length < 2) {
      setFormError('Ingresa un nombre válido para el producto.');
      return;
    }
    if (Number.isNaN(numPrice) || numPrice <= 0) {
      setFormError('Ingresa un precio válido mayor a 0.');
      return;
    }
    if (Number.isNaN(numStock) || numStock < 0) {
      setFormError('El stock no puede ser negativo.');
      return;
    }

    const payload = {
      code: code.trim() || `BC-${Date.now().toString().slice(-3)}`,
      name: name.trim(),
      description: description.trim() || 'Producto cosmético Bella Cosmetics.',
      benefits: benefitsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      price: numPrice,
      originalPrice: numOrig && numOrig > numPrice ? numOrig : undefined,
      category,
      stock: Math.floor(numStock),
      image: image.trim() || PRESET_VISUAL_OPTIONS[0].value,
      featured,
      isOffer,
      active,
      isDemo: editingProduct?.isDemo ?? false,
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, payload);
    } else {
      addProduct(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-zinc-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto o código..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-zinc-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-300"
            />
          </div>

          <select
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            aria-label="Filtrar por categoría"
            className="px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-rose-300"
          >
            <option value="Todas">Todas las categorías</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Registrar producto
        </button>
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500 border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3 font-medium">Imagen</th>
                <th className="px-4 py-3 font-medium">Código</th>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Categoría</th>
                <th className="px-4 py-3 font-medium text-right">Precio</th>
                <th className="px-4 py-3 font-medium text-center">Stock</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-zinc-500">
                    No se encontraron productos.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((p) => {
                  const statusLabel = !p.active
                    ? 'Inactivo'
                    : p.stock <= 0
                    ? 'Agotado'
                    : p.stock <= settings.lowStockThreshold
                    ? 'Stock bajo'
                    : 'Disponible';

                  const statusColor = !p.active
                    ? 'text-zinc-500'
                    : p.stock <= 0
                    ? 'text-rose-700 font-semibold'
                    : p.stock <= settings.lowStockThreshold
                    ? 'text-amber-700 font-semibold'
                    : 'text-emerald-700 font-medium';

                  return (
                    <tr key={p.id} className="hover:bg-zinc-50/70">
                      <td className="px-4 py-3">
                        <div className="w-12 h-10 rounded-lg overflow-hidden border border-zinc-200 bg-[#FAF6F7]">
                          <ProductVisual image={p.image} alt={p.name} className="w-full h-full" />
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-zinc-600">{p.code}</td>
                      <td className="px-4 py-3">
                        <div className="font-medium text-zinc-900 max-w-[240px] truncate">
                          {p.name}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-zinc-600">{p.category}</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-zinc-900">
                        {formatPEN(p.price)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateProductStock(p.id, p.stock - 1)}
                            disabled={p.stock <= 0}
                            aria-label="Reducir stock"
                            className="w-7 h-7 inline-flex items-center justify-center rounded border border-zinc-200 hover:bg-zinc-100 disabled:opacity-40"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setStockEditTarget(p);
                              setStockEditVal(String(p.stock));
                            }}
                            title="Clic para editar stock exacto"
                            className="min-w-[36px] text-center font-mono tabular-nums text-xs font-semibold px-1.5 py-1 rounded hover:bg-rose-50"
                          >
                            {p.stock}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateProductStock(p.id, p.stock + 1)}
                            aria-label="Aumentar stock"
                            className="w-7 h-7 inline-flex items-center justify-center rounded border border-zinc-200 hover:bg-zinc-100"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className={`px-4 py-3 text-xs ${statusColor}`}>{statusLabel}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            aria-label={`Editar ${p.name}`}
                            className="p-2 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 rounded-lg"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            aria-label={`Eliminar ${p.name}`}
                            className="p-2 text-zinc-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50" role="dialog" aria-modal="true">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-zinc-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h2 className="font-display text-xl font-semibold text-zinc-900">
                {editingProduct ? 'Editar producto' : 'Registrar nuevo producto'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Código</label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Nombre del producto *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Sérum Vitamina C Luminosidad"
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Precio (S/) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">Stock *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Precio anterior (opcional para oferta)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="Ej. 120.00"
                    className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Imagen o ilustración de catálogo
                  </label>
                  <select
                    value={
                      PRESET_VISUAL_OPTIONS.some((o) => o.value === image) ? image : 'custom'
                    }
                    onChange={(e) => {
                      if (e.target.value !== 'custom') setImage(e.target.value);
                    }}
                    className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg bg-white"
                  >
                    {PRESET_VISUAL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                    <option value="custom">URL / Imagen personalizada</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Ruta o URL de imagen (opcional si deseas una personalizada)
                </label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-zinc-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Descripción</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Beneficios (uno por línea)
                </label>
                <textarea
                  rows={2}
                  value={benefitsText}
                  onChange={(e) => setBenefitsText(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-zinc-300 rounded-lg"
                />
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs font-medium text-zinc-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="rounded border-zinc-300 text-rose-600"
                  />
                  Destacado en inicio
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isOffer}
                    onChange={(e) => setIsOffer(e.target.checked)}
                    className="rounded border-zinc-300 text-rose-600"
                  />
                  Mostrar en ofertas
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="rounded border-zinc-300 text-rose-600"
                  />
                  Visible en catálogo
                </label>
              </div>

              <div className="pt-4 border-t border-zinc-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-zinc-700 bg-zinc-100 hover:bg-zinc-200 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg"
                >
                  {editingProduct ? 'Guardar cambios' : 'Crear producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Stock Update Modal */}
      {stockEditTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl border border-zinc-200 shadow-xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-base font-semibold text-zinc-900">Actualizar stock</h3>
            <p className="text-xs text-zinc-600">{stockEditTarget.name}</p>
            <input
              type="number"
              min="0"
              value={stockEditVal}
              onChange={(e) => setStockEditVal(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono border border-zinc-300 rounded-lg"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStockEditTarget(null)}
                className="px-3.5 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  updateProductStock(stockEditTarget.id, Number(stockEditVal) || 0);
                  setStockEditTarget(null);
                }}
                className="px-4 py-2 text-xs font-medium text-white bg-zinc-900 hover:bg-rose-700 rounded-lg"
              >
                Guardar stock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/50" role="dialog" aria-modal="true">
          <div className="bg-white rounded-xl border border-zinc-200 shadow-xl w-full max-w-sm p-6 space-y-4">
            <h3 className="text-base font-semibold text-zinc-900">Eliminar producto</h3>
            <p className="text-sm text-zinc-600">
              ¿Seguro que deseas eliminar este producto del catálogo? Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 text-xs font-medium text-zinc-700 bg-zinc-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(confirmDeleteId);
                  setConfirmDeleteId(null);
                }}
                className="px-4 py-2 text-xs font-medium text-white bg-rose-700 hover:bg-rose-800 rounded-lg"
              >
                Sí, eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
