export type OrderStatus =
  | 'Pendiente'
  | 'Confirmado'
  | 'Preparando'
  | 'Enviado'
  | 'Entregado'
  | 'Cancelado';

export type PaymentMethod =
  | 'Yape'
  | 'Plin'
  | 'Pago contra entrega'
  | 'Transferencia bancaria';

export type PaymentStatus = 'Pendiente de pago' | 'Pagado' | 'Reembolsado';

export type StorefrontView =
  | 'home'
  | 'catalog'
  | 'product-detail'
  | 'cart'
  | 'checkout'
  | 'order-confirmation'
  | 'my-orders'
  | 'contact'
  | 'admin-login'
  | 'admin-dashboard';

export type AdminSection =
  | 'resumen'
  | 'productos'
  | 'categorias'
  | 'pedidos'
  | 'clientes'
  | 'ventas'
  | 'reportes'
  | 'configuracion';

export interface Category {
  id: string;
  name: string;
  description: string;
  active: boolean;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  description: string;
  benefits: string[];
  price: number;
  originalPrice?: number;
  category: string;
  stock: number;
  image: string; // '/src/assets/images/...' or 'svg:...' or URL/dataURI
  featured: boolean;
  isOffer: boolean;
  active: boolean;
  isDemo?: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  code: string;
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  image: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  isDemo: boolean;
  createdAt: string;
  lastOrderAt: string;
}

export interface Order {
  id: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  notes: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  total: number;
  isDemo: boolean;
  stockRestored?: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  whatsappNumber: string;
  contactEmail: string;
  address: string;
  businessHours: string;
  yapeNumber: string;
  plinNumber: string;
  bankAccountInfo: string;
  lowStockThreshold: number;
  freeShippingThreshold: number;
  shippingFee: number;
}

export interface AdminSession {
  email: string;
  name: string;
  role: string;
  mode: 'demo-localstorage';
  loggedInAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
