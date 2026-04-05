import { useState, useEffect, useCallback } from 'react';
import type { Product, ProductFilter, ProductCategory } from '@/types';
import Database from '@/lib/db';

const generateId = () => Math.random().toString(36).substring(2, 15);

// Sample products for initial data
const sampleProducts: Product[] = [
  {
    id: 'prod-001',
    name: 'Netflix Premium',
    description: 'Full HD streaming on up to 4 devices simultaneously. Access to all Netflix content including exclusive series and movies.',
    shortDescription: '4K UHD streaming for 4 screens',
    price: 15.99,
    originalPrice: 19.99,
    category: 'subscription',
    image: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=500&h=500&fit=crop',
    stock: 50,
    variants: [
      { id: 'var-001-1', name: '1 Month', price: 15.99, duration: '1 month' },
      { id: 'var-001-2', name: '3 Months', price: 42.99, duration: '3 months' },
      { id: 'var-001-3', name: '12 Months', price: 149.99, duration: '12 months' },
    ],
    features: ['4K Ultra HD', '4 Screens', 'No ads', 'Download available'],
    isActive: true,
    isFeatured: true,
    rating: 4.8,
    reviewsCount: 1240,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-002',
    name: 'Spotify Premium',
    description: 'Ad-free music streaming with offline downloads and unlimited skips. High-quality audio streaming.',
    shortDescription: 'Ad-free music with offline mode',
    price: 9.99,
    category: 'subscription',
    image: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=500&h=500&fit=crop',
    stock: 100,
    variants: [
      { id: 'var-002-1', name: '1 Month', price: 9.99, duration: '1 month' },
      { id: 'var-002-2', name: '6 Months', price: 54.99, duration: '6 months' },
      { id: 'var-002-3', name: '12 Months', price: 99.99, duration: '12 months' },
    ],
    features: ['No ads', 'Offline mode', 'Unlimited skips', 'High quality audio'],
    isActive: true,
    isFeatured: true,
    rating: 4.7,
    reviewsCount: 890,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-003',
    name: 'Steam Game Keys Bundle',
    description: 'Get access to premium Steam games at discounted prices. Instant delivery of game keys.',
    shortDescription: 'Premium game keys for Steam',
    price: 29.99,
    originalPrice: 59.99,
    category: 'keys',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=500&h=500&fit=crop',
    stock: 25,
    features: ['Instant delivery', 'Global activation', 'Official keys', '24/7 support'],
    isActive: true,
    isFeatured: false,
    rating: 4.5,
    reviewsCount: 456,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-004',
    name: 'Adobe Creative Cloud',
    description: 'Full access to all Adobe creative apps including Photoshop, Illustrator, Premiere Pro, and more.',
    shortDescription: 'All Adobe apps included',
    price: 52.99,
    category: 'software',
    image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=500&h=500&fit=crop',
    stock: 30,
    variants: [
      { id: 'var-004-1', name: 'Monthly', price: 52.99, duration: '1 month' },
      { id: 'var-004-2', name: 'Annual', price: 599.99, duration: '12 months' },
    ],
    features: ['20+ apps', '100GB cloud storage', 'Adobe Fonts', 'Portfolio website'],
    isActive: true,
    isFeatured: true,
    rating: 4.9,
    reviewsCount: 2100,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-005',
    name: 'Xbox Game Pass Ultimate',
    description: 'Access to 100+ high-quality games on console, PC, and cloud gaming. Includes Xbox Live Gold.',
    shortDescription: '100+ games + Xbox Live Gold',
    price: 14.99,
    category: 'gaming',
    image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=500&h=500&fit=crop',
    stock: 40,
    variants: [
      { id: 'var-005-1', name: '1 Month', price: 14.99, duration: '1 month' },
      { id: 'var-005-2', name: '3 Months', price: 44.99, duration: '3 months' },
    ],
    features: ['100+ games', 'Xbox Live Gold', 'Cloud gaming', 'EA Play included'],
    isActive: true,
    isFeatured: false,
    rating: 4.6,
    reviewsCount: 678,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-006',
    name: 'PlayStation Plus Extra',
    description: 'Monthly games, online multiplayer, and game catalog with hundreds of PS4 & PS5 games.',
    shortDescription: 'Monthly games + game catalog',
    price: 14.99,
    category: 'gaming',
    image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=500&h=500&fit=crop',
    stock: 35,
    variants: [
      { id: 'var-006-1', name: '1 Month', price: 14.99, duration: '1 month' },
      { id: 'var-006-2', name: '12 Months', price: 134.99, duration: '12 months' },
    ],
    features: ['Monthly games', 'Online multiplayer', 'Game catalog', 'Cloud storage'],
    isActive: true,
    isFeatured: false,
    rating: 4.4,
    reviewsCount: 523,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-007',
    name: 'Discord Nitro',
    description: 'Enhanced Discord experience with animated avatar, custom tags, and server boosts.',
    shortDescription: 'Enhanced Discord features',
    price: 9.99,
    category: 'subscription',
    image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=500&h=500&fit=crop',
    stock: 60,
    variants: [
      { id: 'var-007-1', name: 'Monthly', price: 9.99, duration: '1 month' },
      { id: 'var-007-2', name: 'Yearly', price: 99.99, duration: '12 months' },
    ],
    features: ['Animated avatar', 'Custom tag', 'Server boosts', 'Bigger uploads'],
    isActive: true,
    isFeatured: false,
    rating: 4.7,
    reviewsCount: 340,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prod-008',
    name: 'YouTube Premium',
    description: 'Ad-free videos, background play, and offline downloads. Includes YouTube Music Premium.',
    shortDescription: 'Ad-free YouTube + Music',
    price: 11.99,
    category: 'subscription',
    image: 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=500&h=500&fit=crop',
    stock: 45,
    variants: [
      { id: 'var-008-1', name: '1 Month', price: 11.99, duration: '1 month' },
      { id: 'var-008-2', name: 'Family', price: 17.99, duration: '1 month' },
    ],
    features: ['No ads', 'Background play', 'Offline downloads', 'YouTube Music'],
    isActive: true,
    isFeatured: false,
    rating: 4.5,
    reviewsCount: 780,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize products
  useEffect(() => {
    const initProducts = () => {
      const existingProducts = Database.getProducts();
      
      if (existingProducts.length === 0) {
        // Add sample products
        sampleProducts.forEach(product => {
          Database.createProduct(product);
        });
        setProducts(sampleProducts);
      } else {
        setProducts(existingProducts);
      }
      
      setIsLoading(false);
    };

    initProducts();
  }, []);

  // Get all products
  const getAllProducts = useCallback((): Product[] => {
    return Database.getProducts();
  }, []);

  // Get product by ID
  const getProductById = useCallback((id: string): Product | undefined => {
    return Database.getProductById(id);
  }, []);

  // Get featured products
  const getFeaturedProducts = useCallback((): Product[] => {
    return Database.getProducts().filter(p => p.isFeatured && p.isActive);
  }, []);

  // Get products by category
  const getProductsByCategory = useCallback((category: ProductCategory): Product[] => {
    return Database.getProducts().filter(p => p.category === category && p.isActive);
  }, []);

  // Filter products
  const filterProducts = useCallback((filter: ProductFilter): Product[] => {
    let result = Database.getProducts().filter(p => p.isActive);

    if (filter.category) {
      result = result.filter(p => p.category === filter.category);
    }

    if (filter.minPrice !== undefined) {
      result = result.filter(p => p.price >= filter.minPrice!);
    }

    if (filter.maxPrice !== undefined) {
      result = result.filter(p => p.price <= filter.maxPrice!);
    }

    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower)
      );
    }

    // Sort
    if (filter.sortBy) {
      result.sort((a, b) => {
        let comparison = 0;
        switch (filter.sortBy) {
          case 'price':
            comparison = a.price - b.price;
            break;
          case 'name':
            comparison = a.name.localeCompare(b.name);
            break;
          case 'rating':
            comparison = a.rating - b.rating;
            break;
          case 'newest':
            comparison = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
            break;
        }
        return filter.sortOrder === 'desc' ? -comparison : comparison;
      });
    }

    return result;
  }, []);

  // Create product
  const createProduct = useCallback((productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Product => {
    const newProduct: Product = {
      ...productData,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const created = Database.createProduct(newProduct);
    setProducts(prev => [...prev, created]);
    return created;
  }, []);

  // Update product
  const updateProduct = useCallback((id: string, updates: Partial<Product>): Product | null => {
    const updated = Database.updateProduct(id, updates);
    if (updated) {
      setProducts(prev => 
        prev.map(p => p.id === id ? updated : p)
      );
    }
    return updated;
  }, []);

  // Delete product
  const deleteProduct = useCallback((id: string): boolean => {
    const success = Database.deleteProduct(id);
    if (success) {
      setProducts(prev => prev.filter(p => p.id !== id));
    }
    return success;
  }, []);

  // Get low stock products
  const getLowStockProducts = useCallback((threshold: number = 10): Product[] => {
    return Database.getProducts().filter(p => p.stock <= threshold && p.isActive);
  }, []);

  return {
    products,
    isLoading,
    getAllProducts,
    getProductById,
    getFeaturedProducts,
    getProductsByCategory,
    filterProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getLowStockProducts,
  };
}
