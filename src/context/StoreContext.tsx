import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/seedData';
import {
  AdminSection,
  AdminSession,
  CartItem,
  Category,
  ContactMessage,
  Customer,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  StoreSettings,
  StorefrontView,
  ToastMessage,
} from '../types/store';
import { generateId, generateOrderCode } from '../utils/format';

const STORAGE_KEYS = {
  products: 'bella_cosmetics_v1_products',
  categories: 'bella_cosmetics_v1_categories',
  orders: 'bella_cosmetics_v1_orders',
  customers: 'bella_cosmetics_v1_customers',
  cart: 'bella_cosmetics_v1_cart',
  settings: 'bella_cosmetics_v1_settings',
  contacts: 'bella_cosmetics_v1_contacts',
  admin: 'bella_cosmetics_v1_admin',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors silently
  }
}

export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@bellacosmetics.pe',
  password: 'BellaAdmin2026',
};

interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  notes: string;
}

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  orders: Order[];
  customers: Customer[];
  cart: CartItem[];
  settings: StoreSettings;
  contactMessages: ContactMessage[];
  adminSession: AdminSession | null;
  currentView: StorefrontView;
  adminSection: AdminSection;
  selectedProductId: string | null;
  catalogCategoryFilter: string;
  isCartOpen: boolean;
  isLoading: boolean;
  lastCreatedOrder: Order | null;
  toasts: ToastMessage[];

  setIsCartOpen: (open: boolean) => void;
  setCatalogCategoryFilter: (category: string) => void;
  setAdminSection: (section: AdminSection) => void;
  navigateTo: (view: StorefrontView) => void;
  openProductDetail: (productId: string) => void;
  openCategoryInCatalog: (categoryName: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Cart
  addToCart: (productId: string, quantity?: number) => boolean;
  updateCartQuantity: (productId: string, quantity: number) => boolean;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  cartShipping: number;
  cartTotal: number;

  // Checkout & Customer
  placeOrder: (input: CheckoutInput) => { ok: boolean; order?: Order; error?: string };
  submitContactMessage: (input: Omit<ContactMessage, 'id' | 'createdAt'>) => void;

  // Admin Auth
  loginAdmin: (email: string, password: string) => { ok: boolean; error?: string };
  logoutAdmin: () => void;

  // Admin CRUD
  addProduct: (input: Omit<Product, 'id' | 'createdAt'>) => void;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  updateProductStock: (id: string, newStock: number) => void;
  addCategory: (input: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => boolean;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => boolean;
  updatePaymentStatus: (orderId: string, nextStatus: PaymentStatus) => void;
  updateSettings: (patch: Partial<StoreSettings>) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    readStorage(STORAGE_KEYS.categories, INITIAL_CATEGORIES)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [customers, setCustomers] = useState<Customer[]>(() =>
    readStorage(STORAGE_KEYS.customers, INITIAL_CUSTOMERS)
  );
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage(STORAGE_KEYS.cart, [])
  );
  const [settings, setSettings] = useState<StoreSettings>(() =>
    readStorage(STORAGE_KEYS.settings, INITIAL_SETTINGS)
  );
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    readStorage(STORAGE_KEYS.contacts, [])
  );
  const [adminSession, setAdminSession] = useState<AdminSession | null>(() =>
    readStorage(STORAGE_KEYS.admin, null)
  );

  const [currentView, setCurrentView] = useState<StorefrontView>('home');
  const [adminSection, setAdminSection] = useState<AdminSection>('resumen');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<string>('Todas');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lastCreatedOrder, setLastCreatedOrder] = useState<Order | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Persist to LocalStorage whenever state changes
  useEffect(() => writeStorage(STORAGE_KEYS.products, products), [products]);
  useEffect(() => writeStorage(STORAGE_KEYS.categories, categories), [categories]);
  useEffect(() => writeStorage(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => writeStorage(STORAGE_KEYS.customers, customers), [customers]);
  useEffect(() => writeStorage(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => writeStorage(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => writeStorage(STORAGE_KEYS.contacts, contactMessages), [contactMessages]);
  useEffect(() => writeStorage(STORAGE_KEYS.admin, adminSession), [adminSession]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = generateId('toast');
    setToasts((prev) => [...prev, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const triggerBriefLoading = useCallback(() => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 180);
  }, []);

  const navigateTo = useCallback(
    (view: StorefrontView) => {
      if (view === 'admin-dashboard' && !adminSession) {
        setCurrentView('admin-login');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (view === 'admin-login' && adminSession) {
        setCurrentView('admin-dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      triggerBriefLoading();
      setCurrentView(view);
      setIsCartOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [adminSession, triggerBriefLoading]
  );

  const openProductDetail = useCallback(
    (productId: string) => {
      setSelectedProductId(productId);
      triggerBriefLoading();
      setCurrentView('product-detail');
      setIsCartOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [triggerBriefLoading]
  );

  const openCategoryInCatalog = useCallback(
    (categoryName: string) => {
      setCatalogCategoryFilter(categoryName);
      triggerBriefLoading();
      setCurrentView('catalog');
      setIsCartOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [triggerBriefLoading]
  );

  // Cart calculations
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
  }, [cart, products]);

  const cartShipping = useMemo(() => {
    if (cart.length === 0) return 0;
    return cartSubtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  }, [cart.length, cartSubtotal, settings.freeShippingThreshold, settings.shippingFee]);

  const cartTotal = cartSubtotal + cartShipping;

  const addToCart = useCallback(
    (productId: string, quantity = 1): boolean => {
      const product = products.find((p) => p.id === productId);
      if (!product || !product.active) {
        pushToast({
          type: 'error',
          title: 'Producto no disponible',
          description: 'Este producto no se encuentra activo en el catálogo.',
        });
        return false;
      }
      if (product.stock <= 0) {
        pushToast({
          type: 'error',
          title: 'Sin stock disponible',
          description: `${product.name} está agotado temporalmente.`,
        });
        return false;
      }

      const existing = cart.find((c) => c.productId === productId);
      const currentQty = existing ? existing.quantity : 0;
      const desiredQty = currentQty + quantity;

      if (desiredQty > product.stock) {
        pushToast({
          type: 'error',
          title: 'Stock insuficiente',
          description: `Solo quedan ${product.stock} unidades disponibles de ${product.name}.`,
        });
        return false;
      }

      setCart((prev) => {
        if (existing) {
          return prev.map((c) =>
            c.productId === productId ? { ...c, quantity: desiredQty } : c
          );
        }
        return [...prev, { productId, quantity }];
      });

      pushToast({
        type: 'success',
        title: 'Agregado al carrito',
        description: `${product.name} (${quantity} ${quantity === 1 ? 'unidad' : 'unidades'}).`,
      });
      return true;
    },
    [cart, products, pushToast]
  );

  const updateCartQuantity = useCallback(
    (productId: string, quantity: number): boolean => {
      const product = products.find((p) => p.id === productId);
      if (!product) return false;

      if (quantity <= 0) {
        setCart((prev) => prev.filter((c) => c.productId !== productId));
        return true;
      }

      if (quantity > product.stock) {
        pushToast({
          type: 'error',
          title: 'Límite de stock alcanzado',
          description: `Máximo disponible: ${product.stock} unidades de ${product.name}.`,
        });
        return false;
      }

      setCart((prev) =>
        prev.map((c) => (c.productId === productId ? { ...c, quantity } : c))
      );
      return true;
    },
    [products, pushToast]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    (input: CheckoutInput): { ok: boolean; order?: Order; error?: string } => {
      if (cart.length === 0) {
        return { ok: false, error: 'Tu carrito está vacío.' };
      }

      // Validate stock for every item before committing
      const orderItems: OrderItem[] = [];
      for (const item of cart) {
        const product = products.find((p) => p.id === item.productId);
        if (!product || !product.active) {
          return { ok: false, error: 'Uno de los productos del carrito ya no está disponible.' };
        }
        if (item.quantity > product.stock) {
          return {
            ok: false,
            error: `Stock insuficiente para ${product.name}. Disponibles: ${product.stock}.`,
          };
        }
        orderItems.push({
          productId: product.id,
          code: product.code,
          name: product.name,
          category: product.category,
          unitPrice: product.price,
          quantity: item.quantity,
          subtotal: product.price * item.quantity,
          image: product.image,
        });
      }

      const nowIso = new Date().toISOString();
      const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
      const shippingFee = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
      const total = subtotal + shippingFee;
      const cleanPhone = input.customerPhone.replace(/\s+/g, '');

      // Create or update customer by phone number
      const existingCustomer = customers.find(
        (c) => c.phone.replace(/\s+/g, '') === cleanPhone
      );
      const customerId = existingCustomer ? existingCustomer.id : generateId('cust');

      if (existingCustomer) {
        setCustomers((prev) =>
          prev.map((c) =>
            c.id === existingCustomer.id
              ? {
                  ...c,
                  fullName: input.customerName.trim(),
                  address: input.deliveryAddress.trim(),
                  lastOrderAt: nowIso,
                }
              : c
          )
        );
      } else {
        const newCustomer: Customer = {
          id: customerId,
          fullName: input.customerName.trim(),
          phone: cleanPhone,
          address: input.deliveryAddress.trim(),
          isDemo: false,
          createdAt: nowIso,
          lastOrderAt: nowIso,
        };
        setCustomers((prev) => [newCustomer, ...prev]);
      }

      const newOrder: Order = {
        id: generateId('ord'),
        orderCode: generateOrderCode(orders.length),
        customerId,
        customerName: input.customerName.trim(),
        customerPhone: cleanPhone,
        deliveryAddress: input.deliveryAddress.trim(),
        paymentMethod: input.paymentMethod,
        paymentStatus: 'Pendiente de pago',
        orderStatus: 'Pendiente',
        notes: input.notes.trim(),
        items: orderItems,
        subtotal,
        shippingFee,
        total,
        isDemo: false,
        stockRestored: false,
        createdAt: nowIso,
      };

      // Deduct stock from products
      setProducts((prev) =>
        prev.map((p) => {
          const ordered = orderItems.find((item) => item.productId === p.id);
          if (!ordered) return p;
          return { ...p, stock: Math.max(0, p.stock - ordered.quantity) };
        })
      );

      setOrders((prev) => [newOrder, ...prev]);
      setLastCreatedOrder(newOrder);
      setCart([]);
      setCurrentView('order-confirmation');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      pushToast({
        type: 'success',
        title: `Pedido ${newOrder.orderCode} registrado`,
        description: 'Stock actualizado y pedido guardado en modo demostración (pendiente de pago).',
      });

      return { ok: true, order: newOrder };
    },
    [cart, customers, orders.length, products, pushToast, settings.freeShippingThreshold, settings.shippingFee]
  );

  const submitContactMessage = useCallback(
    (input: Omit<ContactMessage, 'id' | 'createdAt'>) => {
      const msg: ContactMessage = {
        ...input,
        id: generateId('msg'),
        createdAt: new Date().toISOString(),
      };
      setContactMessages((prev) => [msg, ...prev]);
      pushToast({
        type: 'success',
        title: 'Mensaje enviado',
        description: 'Tu consulta fue registrada localmente en esta demostración.',
      });
    },
    [pushToast]
  );

  // Admin Auth
  const loginAdmin = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const cleanEmail = email.trim().toLowerCase();
      const cleanPassword = password.trim();

      if (
        cleanEmail === DEMO_ADMIN_CREDENTIALS.email.toLowerCase() &&
        cleanPassword === DEMO_ADMIN_CREDENTIALS.password
      ) {
        const session: AdminSession = {
          email: DEMO_ADMIN_CREDENTIALS.email,
          name: 'Administradora Bella Cosmetics',
          role: 'Administrador (Demo LocalStorage)',
          mode: 'demo-localstorage',
          loggedInAt: new Date().toISOString(),
        };
        setAdminSession(session);
        setAdminSection('resumen');
        setCurrentView('admin-dashboard');
        pushToast({
          type: 'success',
          title: 'Sesión iniciada',
          description: 'Bienvenida al panel administrativo (Modo Demostración).',
        });
        return { ok: true };
      }
      return {
        ok: false,
        error:
          'Credenciales incorrectas. Usa el correo admin@bellacosmetics.pe y la contraseña BellaAdmin2026.',
      };
    },
    [pushToast]
  );

  const logoutAdmin = useCallback(() => {
    setAdminSession(null);
    setCurrentView('home');
    pushToast({
      type: 'info',
      title: 'Sesión cerrada',
      description: 'Has salido del dashboard administrativo.',
    });
  }, [pushToast]);

  // Admin CRUD operations (guarded by adminSession)
  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'createdAt'>) => {
      if (!adminSession) return;
      const newProd: Product = {
        ...input,
        id: generateId('prod'),
        createdAt: new Date().toISOString(),
      };
      setProducts((prev) => [newProd, ...prev]);
      pushToast({
        type: 'success',
        title: 'Producto registrado',
        description: `${newProd.name} se agregó al catálogo.`,
      });
    },
    [adminSession, pushToast]
  );

  const updateProduct = useCallback(
    (id: string, patch: Partial<Product>) => {
      if (!adminSession) return;
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
      pushToast({
        type: 'success',
        title: 'Producto actualizado',
        description: 'Los cambios se reflejan de inmediato en la tienda.',
      });
    },
    [adminSession, pushToast]
  );

  const deleteProduct = useCallback(
    (id: string) => {
      if (!adminSession) return;
      const target = products.find((p) => p.id === id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      setCart((prev) => prev.filter((c) => c.productId !== id));
      pushToast({
        type: 'info',
        title: 'Producto eliminado',
        description: target ? `${target.name} fue retirado del catálogo.` : undefined,
      });
    },
    [adminSession, products, pushToast]
  );

  const updateProductStock = useCallback(
    (id: string, newStock: number) => {
      if (!adminSession) return;
      const safeStock = Math.max(0, Math.floor(newStock));
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, stock: safeStock } : p))
      );
      pushToast({
        type: 'success',
        title: 'Stock actualizado',
        description: `Inventario ajustado a ${safeStock} unidades.`,
      });
    },
    [adminSession, pushToast]
  );

  const addCategory = useCallback(
    (input: Omit<Category, 'id'>) => {
      if (!adminSession) return;
      const exists = categories.some(
        (c) => c.name.trim().toLowerCase() === input.name.trim().toLowerCase()
      );
      if (exists) {
        pushToast({
          type: 'error',
          title: 'Categoría duplicada',
          description: 'Ya existe una categoría con ese nombre.',
        });
        return;
      }
      const newCat: Category = { ...input, id: generateId('cat') };
      setCategories((prev) => [...prev, newCat]);
      pushToast({
        type: 'success',
        title: 'Categoría creada',
        description: newCat.name,
      });
    },
    [adminSession, categories, pushToast]
  );

  const updateCategory = useCallback(
    (id: string, patch: Partial<Category>) => {
      if (!adminSession) return;
      const existing = categories.find((c) => c.id === id);
      if (!existing) return;

      // If renamed, propagate category name change to products cleanly
      if (patch.name && patch.name.trim() !== existing.name) {
        const nextName = patch.name.trim();
        setProducts((prev) =>
          prev.map((p) => (p.category === existing.name ? { ...p, category: nextName } : p))
        );
      }

      setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      pushToast({
        type: 'success',
        title: 'Categoría actualizada',
      });
    },
    [adminSession, categories, pushToast]
  );

  const deleteCategory = useCallback(
    (id: string): boolean => {
      if (!adminSession) return false;
      const existing = categories.find((c) => c.id === id);
      if (!existing) return false;
      const inUse = products.some((p) => p.category === existing.name);
      if (inUse) {
        pushToast({
          type: 'error',
          title: 'Categoría en uso',
          description: 'Reasigna o elimina primero los productos de esta categoría.',
        });
        return false;
      }
      setCategories((prev) => prev.filter((c) => c.id !== id));
      pushToast({
        type: 'info',
        title: 'Categoría eliminada',
      });
      return true;
    },
    [adminSession, categories, products, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus): boolean => {
      if (!adminSession) return false;
      const order = orders.find((o) => o.id === orderId);
      if (!order) return false;
      if (order.orderStatus === nextStatus) return true;

      // Idempotent stock return when moving into Cancelado
      if (nextStatus === 'Cancelado') {
        if (!order.stockRestored) {
          setProducts((prev) =>
            prev.map((p) => {
              const item = order.items.find((i) => i.productId === p.id);
              if (!item) return p;
              return { ...p, stock: p.stock + item.quantity };
            })
          );
        }
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  orderStatus: 'Cancelado',
                  stockRestored: true,
                  paymentStatus:
                    o.paymentStatus === 'Pagado' ? 'Reembolsado' : o.paymentStatus,
                }
              : o
          )
        );
        pushToast({
          type: 'info',
          title: `Pedido ${order.orderCode} cancelado`,
          description: order.stockRestored
            ? 'El stock ya había sido devuelto anteriormente.'
            : 'Se devolvió el stock al inventario correctamente.',
        });
        return true;
      }

      // Moving OUT of Cancelado back to an active state: re-deduct stock if previously restored
      if (order.orderStatus === 'Cancelado' && order.stockRestored) {
        for (const item of order.items) {
          const prod = products.find((p) => p.id === item.productId);
          if (!prod || prod.stock < item.quantity) {
            pushToast({
              type: 'error',
              title: 'No se puede reactivar el pedido',
              description: `Stock insuficiente para ${item.name}.`,
            });
            return false;
          }
        }
        setProducts((prev) =>
          prev.map((p) => {
            const item = order.items.find((i) => i.productId === p.id);
            if (!item) return p;
            return { ...p, stock: Math.max(0, p.stock - item.quantity) };
          })
        );
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: nextStatus,
                stockRestored: false,
              }
            : o
        )
      );
      pushToast({
        type: 'success',
        title: `Estado actualizado: ${nextStatus}`,
        description: `Pedido ${order.orderCode}`,
      });
      return true;
    },
    [adminSession, orders, products, pushToast]
  );

  const updatePaymentStatus = useCallback(
    (orderId: string, nextStatus: PaymentStatus) => {
      if (!adminSession) return;
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: nextStatus } : o))
      );
      pushToast({
        type: 'success',
        title: `Pago marcado como: ${nextStatus}`,
      });
    },
    [adminSession, pushToast]
  );

  const updateSettings = useCallback(
    (patch: Partial<StoreSettings>) => {
      if (!adminSession) return;
      setSettings((prev) => ({ ...prev, ...patch }));
      pushToast({
        type: 'success',
        title: 'Configuración guardada',
      });
    },
    [adminSession, pushToast]
  );

  const resetDemoData = useCallback(() => {
    if (!adminSession) return;
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setOrders(INITIAL_ORDERS);
    setCustomers(INITIAL_CUSTOMERS);
    setSettings(INITIAL_SETTINGS);
    setCart([]);
    setContactMessages([]);
    pushToast({
      type: 'info',
      title: 'Datos restablecidos',
      description: 'Se restauró el catálogo y pedidos iniciales de demostración.',
    });
  }, [adminSession, pushToast]);

  const value: StoreContextValue = {
    products,
    categories,
    orders,
    customers,
    cart,
    settings,
    contactMessages,
    adminSession,
    currentView,
    adminSection,
    selectedProductId,
    catalogCategoryFilter,
    isCartOpen,
    isLoading,
    lastCreatedOrder,
    toasts,
    setIsCartOpen,
    setCatalogCategoryFilter,
    setAdminSection,
    navigateTo,
    openProductDetail,
    openCategoryInCatalog,
    pushToast,
    dismissToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartSubtotal,
    cartShipping,
    cartTotal,
    placeOrder,
    submitContactMessage,
    loginAdmin,
    logoutAdmin,
    addProduct,
    updateProduct,
    deleteProduct,
    updateProductStock,
    addCategory,
    updateCategory,
    deleteCategory,
    updateOrderStatus,
    updatePaymentStatus,
    updateSettings,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore debe usarse dentro de StoreProvider');
  return ctx;
}
