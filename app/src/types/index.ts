// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'customer';
  createdAt: string;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// Product Types
export type ProductCategory = 'gaming' | 'software' | 'subscription' | 'keys';

export interface ProductVariant {
  id: string;
  name: string;
  price: number;
  duration?: string;
  description?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  originalPrice?: number;
  category: ProductCategory;
  image: string;
  stock: number;
  variants?: ProductVariant[];
  features: string[];
  isActive: boolean;
  isFeatured: boolean;
  rating: number;
  reviewsCount: number;
  createdAt: string;
  updatedAt: string;
}

// Digital Asset Types
export interface DigitalAsset {
  id: string;
  productId: string;
  variantId?: string;
  credentials: {
    email?: string;
    password?: string;
    username?: string;
    key?: string;
    link?: string;
    instructions?: string;
  };
  status: 'available' | 'sold' | 'reserved';
  orderId?: string;
  createdAt: string;
  soldAt?: string;
}

// Order Types
export type OrderStatus = 'pending' | 'completed' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';
export type DeliveryStatus = 'pending' | 'delivered' | 'failed';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  variantName?: string;
  price: number;
  quantity: number;
  deliveredAssets?: DigitalAsset[];
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  paymentMethod: string;
  createdAt: string;
  updatedAt: string;
  deliveredAt?: string;
  notes?: string;
}

// Cart Types
export interface CartItem {
  productId: string;
  variantId?: string;
  quantity: number;
  product: Product;
  selectedVariant?: ProductVariant;
}

export interface CartState {
  items: CartItem[];
  total: number;
}

// Dashboard Stats
export interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  pendingOrders: number;
  lowStockProducts: number;
  recentOrders: Order[];
  salesChart: {
    labels: string[];
    data: number[];
  };
}

// Settings
export interface StoreSettings {
  storeName: string;
  storeDescription: string;
  contactEmail: string;
  supportPhone?: string;
  currency: string;
  logo?: string;
  favicon?: string;
  socialLinks: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    discord?: string;
  };
}

// Notification
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
}

// API Response
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Filter Types
export interface ProductFilter {
  category?: ProductCategory;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'price' | 'name' | 'rating' | 'newest';
  sortOrder?: 'asc' | 'desc';
}

export interface OrderFilter {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
}
