import { useState, useEffect, useCallback } from 'react';
import type { CartState, CartItem, Product, ProductVariant } from '@/types';
import Database from '@/lib/db';

export function useCart() {
  const [cart, setCart] = useState<CartState>({ items: [], total: 0 });

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = Database.getCart();
    setCart(savedCart);
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    Database.saveCart(cart);
  }, [cart]);

  // Calculate total
  const calculateTotal = (items: CartItem[]): number => {
    return items.reduce((sum, item) => {
      const price = item.selectedVariant?.price || item.product.price;
      return sum + price * item.quantity;
    }, 0);
  };

  // Add item to cart
  const addToCart = useCallback((product: Product, variant?: ProductVariant, quantity: number = 1) => {
    setCart(prev => {
      const existingItemIndex = prev.items.findIndex(
        item => 
          item.productId === product.id && 
          item.variantId === variant?.id
      );

      let newItems: CartItem[];

      if (existingItemIndex > -1) {
        // Update existing item
        newItems = [...prev.items];
        newItems[existingItemIndex].quantity += quantity;
      } else {
        // Add new item
        newItems = [...prev.items, {
          productId: product.id,
          variantId: variant?.id,
          quantity,
          product,
          selectedVariant: variant,
        }];
      }

      return {
        items: newItems,
        total: calculateTotal(newItems),
      };
    });
  }, []);

  // Remove item from cart
  const removeFromCart = useCallback((productId: string, variantId?: string) => {
    setCart(prev => {
      const newItems = prev.items.filter(
        item => !(item.productId === productId && item.variantId === variantId)
      );
      
      return {
        items: newItems,
        total: calculateTotal(newItems),
      };
    });
  }, []);

  // Update item quantity
  const updateQuantity = useCallback((productId: string, variantId: string | undefined, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(productId, variantId);
      return;
    }

    setCart(prev => {
      const newItems = prev.items.map(item => {
        if (item.productId === productId && item.variantId === variantId) {
          return { ...item, quantity };
        }
        return item;
      });

      return {
        items: newItems,
        total: calculateTotal(newItems),
      };
    });
  }, [removeFromCart]);

  // Clear cart
  const clearCart = useCallback(() => {
    setCart({ items: [], total: 0 });
    Database.clearCart();
  }, []);

  // Get item count
  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  // Check if item is in cart
  const isInCart = useCallback((productId: string, variantId?: string): boolean => {
    return cart.items.some(
      item => item.productId === productId && item.variantId === variantId
    );
  }, [cart.items]);

  // Get cart item
  const getCartItem = useCallback((productId: string, variantId?: string): CartItem | undefined => {
    return cart.items.find(
      item => item.productId === productId && item.variantId === variantId
    );
  }, [cart.items]);

  return {
    cart,
    itemCount,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    isInCart,
    getCartItem,
  };
}
