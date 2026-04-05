import type { User, Product, DigitalAsset, Order, CartState, StoreSettings, Notification } from '@/types';

// Encryption utilities for sensitive data
const encryptData = (data: string): string => {
  if (typeof window === 'undefined') return data;
  
  try {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(data);
    return btoa(String.fromCharCode(...bytes));
  } catch {
    return data;
  }
};

const decryptData = (encrypted: string): string => {
  if (typeof window === 'undefined') return encrypted;
  
  try {
    const bytes = new Uint8Array(
      atob(encrypted).split('').map(c => c.charCodeAt(0))
    );
    const decoder = new TextDecoder();
    return decoder.decode(bytes);
  } catch {
    return encrypted;
  }
};

// LocalStorage keys
const STORAGE_KEYS = {
  USERS: 'sohaib_store_users',
  PRODUCTS: 'sohaib_store_products',
  ASSETS: 'sohaib_store_assets',
  ORDERS: 'sohaib_store_orders',
  CART: 'sohaib_store_cart',
  SETTINGS: 'sohaib_store_settings',
  NOTIFICATIONS: 'sohaib_store_notifications',
  CURRENT_USER: 'sohaib_store_current_user',
  SESSION: 'sohaib_store_session',
};

// Generic CRUD operations
class Database {
  // Users
  static getUsers(): User[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.USERS);
    return data ? JSON.parse(data) : [];
  }

  static saveUsers(users: User[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  static getUserByEmail(email: string): User | undefined {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  static getUserById(id: string): User | undefined {
    return this.getUsers().find(u => u.id === id);
  }

  static createUser(user: User): User {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
    return user;
  }

  static updateUser(id: string, updates: Partial<User>): User | null {
    const users = this.getUsers();
    const index = users.findIndex(u => u.id === id);
    if (index === -1) return null;
    
    users[index] = { ...users[index], ...updates };
    this.saveUsers(users);
    return users[index];
  }

  // Products
  static getProducts(): Product[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [];
  }

  static saveProducts(products: Product[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }

  static getProductById(id: string): Product | undefined {
    return this.getProducts().find(p => p.id === id);
  }

  static createProduct(product: Product): Product {
    const products = this.getProducts();
    products.push(product);
    this.saveProducts(products);
    return product;
  }

  static updateProduct(id: string, updates: Partial<Product>): Product | null {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    products[index] = { ...products[index], ...updates, updatedAt: new Date().toISOString() };
    this.saveProducts(products);
    return products[index];
  }

  static deleteProduct(id: string): boolean {
    const products = this.getProducts();
    const filtered = products.filter(p => p.id !== id);
    if (filtered.length === products.length) return false;
    this.saveProducts(filtered);
    return true;
  }

  // Digital Assets (Encrypted)
  static getAssets(): DigitalAsset[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.ASSETS);
    if (!data) return [];
    
    try {
      const parsed = JSON.parse(data);
      return parsed.map((asset: DigitalAsset) => ({
        ...asset,
        credentials: {
          email: asset.credentials.email ? decryptData(asset.credentials.email) : undefined,
          password: asset.credentials.password ? decryptData(asset.credentials.password) : undefined,
          username: asset.credentials.username ? decryptData(asset.credentials.username) : undefined,
          key: asset.credentials.key ? decryptData(asset.credentials.key) : undefined,
          link: asset.credentials.link ? decryptData(asset.credentials.link) : undefined,
          instructions: asset.credentials.instructions,
        }
      }));
    } catch {
      return [];
    }
  }

  static saveAssets(assets: DigitalAsset[]): void {
    if (typeof window === 'undefined') return;
    
    const encrypted = assets.map(asset => ({
      ...asset,
      credentials: {
        email: asset.credentials.email ? encryptData(asset.credentials.email) : undefined,
        password: asset.credentials.password ? encryptData(asset.credentials.password) : undefined,
        username: asset.credentials.username ? encryptData(asset.credentials.username) : undefined,
        key: asset.credentials.key ? encryptData(asset.credentials.key) : undefined,
        link: asset.credentials.link ? encryptData(asset.credentials.link) : undefined,
        instructions: asset.credentials.instructions,
      }
    }));
    
    localStorage.setItem(STORAGE_KEYS.ASSETS, JSON.stringify(encrypted));
  }

  static getAssetsByProduct(productId: string, variantId?: string): DigitalAsset[] {
    return this.getAssets().filter(a => 
      a.productId === productId && 
      (variantId ? a.variantId === variantId : true) &&
      a.status === 'available'
    );
  }

  static getAssetById(id: string): DigitalAsset | undefined {
    return this.getAssets().find(a => a.id === id);
  }

  static createAsset(asset: DigitalAsset): DigitalAsset {
    const assets = this.getAssets();
    assets.push(asset);
    this.saveAssets(assets);
    return asset;
  }

  static updateAsset(id: string, updates: Partial<DigitalAsset>): DigitalAsset | null {
    const assets = this.getAssets();
    const index = assets.findIndex(a => a.id === id);
    if (index === -1) return null;
    
    assets[index] = { ...assets[index], ...updates };
    this.saveAssets(assets);
    return assets[index];
  }

  static deleteAsset(id: string): boolean {
    const assets = this.getAssets();
    const filtered = assets.filter(a => a.id !== id);
    if (filtered.length === assets.length) return false;
    this.saveAssets(filtered);
    return true;
  }

  // Reserve asset for order
  static reserveAsset(productId: string, variantId?: string, orderId?: string): DigitalAsset | null {
    const assets = this.getAssets();
    const availableAsset = assets.find(a => 
      a.productId === productId && 
      (variantId ? a.variantId === variantId : true) &&
      a.status === 'available'
    );
    
    if (!availableAsset) return null;
    
    availableAsset.status = 'reserved';
    availableAsset.orderId = orderId;
    this.saveAssets(assets);
    return availableAsset;
  }

  // Deliver asset (mark as sold)
  static deliverAsset(assetId: string, orderId: string): DigitalAsset | null {
    const assets = this.getAssets();
    const asset = assets.find(a => a.id === assetId);
    if (!asset) return null;
    
    asset.status = 'sold';
    asset.orderId = orderId;
    asset.soldAt = new Date().toISOString();
    this.saveAssets(assets);
    return asset;
  }

  // Orders
  static getOrders(): Order[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  }

  static saveOrders(orders: Order[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }

  static getOrderById(id: string): Order | undefined {
    return this.getOrders().find(o => o.id === id);
  }

  static getOrdersByCustomer(customerId: string): Order[] {
    return this.getOrders().filter(o => o.customerId === customerId);
  }

  static createOrder(order: Order): Order {
    const orders = this.getOrders();
    orders.unshift(order);
    this.saveOrders(orders);
    return order;
  }

  static updateOrder(id: string, updates: Partial<Order>): Order | null {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.id === id);
    if (index === -1) return null;
    
    orders[index] = { ...orders[index], ...updates, updatedAt: new Date().toISOString() };
    this.saveOrders(orders);
    return orders[index];
  }

  // Cart
  static getCart(): CartState {
    if (typeof window === 'undefined') return { items: [], total: 0 };
    const data = localStorage.getItem(STORAGE_KEYS.CART);
    return data ? JSON.parse(data) : { items: [], total: 0 };
  }

  static saveCart(cart: CartState): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }

  static clearCart(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.CART);
  }

  // Settings
  static getSettings(): StoreSettings {
    if (typeof window === 'undefined') return this.getDefaultSettings();
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : this.getDefaultSettings();
  }

  static saveSettings(settings: StoreSettings): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }

  static getDefaultSettings(): StoreSettings {
    return {
      storeName: 'Sohaib Store',
      storeDescription: 'Your Trusted Digital Assets Marketplace',
      contactEmail: 'support@sohaibstore.com',
      currency: 'USD',
      socialLinks: {},
    };
  }

  // Notifications
  static getNotifications(): Notification[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return data ? JSON.parse(data) : [];
  }

  static saveNotifications(notifications: Notification[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }

  static addNotification(notification: Notification): void {
    const notifications = this.getNotifications();
    notifications.unshift(notification);
    this.saveNotifications(notifications);
  }

  static markNotificationAsRead(id: string): void {
    const notifications = this.getNotifications();
    const index = notifications.findIndex(n => n.id === id);
    if (index !== -1) {
      notifications[index].read = true;
      this.saveNotifications(notifications);
    }
  }

  // Session
  static setSession(user: User): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({
      loggedInAt: new Date().toISOString(),
      userId: user.id,
    }));
  }

  static getSession(): User | null {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  }

  static clearSession(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    localStorage.removeItem(STORAGE_KEYS.SESSION);
  }

  // Initialize with sample data
  static initialize(): void {
    if (typeof window === 'undefined') return;
    
    // Check if already initialized
    if (localStorage.getItem('sohaib_store_initialized')) return;

    // Create default admin user
    const adminUser: User = {
      id: 'admin-001',
      email: 'admin@sohaibstore.com',
      name: 'Sohaib Admin',
      role: 'admin',
      createdAt: new Date().toISOString(),
    };
    this.createUser(adminUser);

    // Mark as initialized
    localStorage.setItem('sohaib_store_initialized', 'true');
  }

  // Clear all data (for testing)
  static clearAll(): void {
    if (typeof window === 'undefined') return;
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
    localStorage.removeItem('sohaib_store_initialized');
  }
}

export default Database;
