import { useState, useEffect, useCallback } from 'react';
import type { Order, OrderItem, OrderStatus, PaymentStatus, DeliveryStatus, Product, DigitalAsset } from '@/types';
import Database from '@/lib/db';

const generateId = () => Math.random().toString(36).substring(2, 15);
const generateOrderNumber = () => `ORD-${Date.now().toString(36).toUpperCase()}`;

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load orders on mount
  useEffect(() => {
    const loadOrders = () => {
      const allOrders = Database.getOrders();
      setOrders(allOrders);
      setIsLoading(false);
    };

    loadOrders();
  }, []);

  // Create new order
  const createOrder = useCallback(({
    customerId,
    customerName,
    customerEmail,
    items,
    paymentMethod,
  }: {
    customerId: string;
    customerName: string;
    customerEmail: string;
    items: OrderItem[];
    paymentMethod: string;
  }): Order => {
    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const newOrder: Order = {
      id: generateId(),
      customerId,
      customerName,
      customerEmail,
      items,
      totalAmount,
      status: 'pending',
      paymentStatus: 'pending',
      deliveryStatus: 'pending',
      paymentMethod,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const created = Database.createOrder(newOrder);
    setOrders(prev => [created, ...prev]);

    // Add notification
    Database.addNotification({
      id: generateId(),
      title: 'New Order Received',
      message: `Order #${created.id.slice(-6).toUpperCase()} for $${totalAmount.toFixed(2)}`,
      type: 'info',
      read: false,
      createdAt: new Date().toISOString(),
    });

    return created;
  }, []);

  // Update order status
  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus): Order | null => {
    const updated = Database.updateOrder(orderId, { status });
    if (updated) {
      setOrders(prev => 
        prev.map(o => o.id === orderId ? updated : o)
      );
    }
    return updated;
  }, []);

  // Update payment status
  const updatePaymentStatus = useCallback((orderId: string, paymentStatus: PaymentStatus): Order | null => {
    const updated = Database.updateOrder(orderId, { paymentStatus });
    if (updated) {
      setOrders(prev => 
        prev.map(o => o.id === orderId ? updated : o)
      );

      // If paid, try to deliver
      if (paymentStatus === 'paid') {
        deliverOrder(orderId);
      }
    }
    return updated;
  }, []);

  // Deliver order (assign assets)
  const deliverOrder = useCallback((orderId: string): Order | null => {
    const order = Database.getOrderById(orderId);
    if (!order) return null;

    const deliveredItems: OrderItem[] = [];
    let allDelivered = true;

    for (const item of order.items) {
      const assets: DigitalAsset[] = [];
      
      for (let i = 0; i < item.quantity; i++) {
        const asset = Database.reserveAsset(item.productId, item.variantId, orderId);
        if (asset) {
          Database.deliverAsset(asset.id, orderId);
          assets.push(asset);
        } else {
          allDelivered = false;
        }
      }

      deliveredItems.push({
        ...item,
        deliveredAssets: assets,
      });
    }

    const updated = Database.updateOrder(orderId, {
      items: deliveredItems,
      deliveryStatus: allDelivered ? 'delivered' : 'pending',
      deliveredAt: allDelivered ? new Date().toISOString() : undefined,
    });

    if (updated) {
      setOrders(prev => 
        prev.map(o => o.id === orderId ? updated : o)
      );

      // Add notification
      Database.addNotification({
        id: generateId(),
        title: 'Order Delivered',
        message: `Order #${orderId.slice(-6).toUpperCase()} has been delivered`,
        type: 'success',
        read: false,
        createdAt: new Date().toISOString(),
      });
    }

    return updated;
  }, []);

  // Get order by ID
  const getOrderById = useCallback((orderId: string): Order | undefined => {
    return Database.getOrderById(orderId);
  }, []);

  // Get customer orders
  const getCustomerOrders = useCallback((customerId: string): Order[] => {
    return Database.getOrdersByCustomer(customerId);
  }, []);

  // Get all orders (admin)
  const getAllOrders = useCallback((): Order[] => {
    return Database.getOrders();
  }, []);

  // Get pending orders
  const getPendingOrders = useCallback((): Order[] => {
    return Database.getOrders().filter(o => o.status === 'pending');
  }, []);

  // Get recent orders
  const getRecentOrders = useCallback((limit: number = 10): Order[] => {
    return Database.getOrders().slice(0, limit);
  }, []);

  // Get order stats
  const getOrderStats = useCallback(() => {
    const allOrders = Database.getOrders();
    const completed = allOrders.filter(o => o.status === 'completed');
    const pending = allOrders.filter(o => o.status === 'pending');
    const cancelled = allOrders.filter(o => o.status === 'cancelled');

    const totalRevenue = completed.reduce((sum, o) => sum + o.totalAmount, 0);

    return {
      total: allOrders.length,
      completed: completed.length,
      pending: pending.length,
      cancelled: cancelled.length,
      totalRevenue,
    };
  }, []);

  return {
    orders,
    isLoading,
    createOrder,
    updateOrderStatus,
    updatePaymentStatus,
    deliverOrder,
    getOrderById,
    getCustomerOrders,
    getAllOrders,
    getPendingOrders,
    getRecentOrders,
    getOrderStats,
  };
}
