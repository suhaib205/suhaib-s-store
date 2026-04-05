import { useState, useEffect, useCallback } from 'react';
import type { DigitalAsset } from '@/types';
import Database from '@/lib/db';

const generateId = () => Math.random().toString(36).substring(2, 15);

export function useAssets() {
  const [assets, setAssets] = useState<DigitalAsset[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load assets on mount
  useEffect(() => {
    const loadAssets = () => {
      const allAssets = Database.getAssets();
      setAssets(allAssets);
      setIsLoading(false);
    };

    loadAssets();
  }, []);

  // Create new asset
  const createAsset = useCallback(({
    productId,
    variantId,
    credentials,
  }: {
    productId: string;
    variantId?: string;
    credentials: DigitalAsset['credentials'];
  }): DigitalAsset => {
    const newAsset: DigitalAsset = {
      id: generateId(),
      productId,
      variantId,
      credentials,
      status: 'available',
      createdAt: new Date().toISOString(),
    };

    const created = Database.createAsset(newAsset);
    setAssets(prev => [...prev, created]);
    return created;
  }, []);

  // Create multiple assets (bulk)
  const createAssetsBulk = useCallback((assetsData: Array<{
    productId: string;
    variantId?: string;
    credentials: DigitalAsset['credentials'];
  }>): DigitalAsset[] => {
    const createdAssets: DigitalAsset[] = [];

    assetsData.forEach(assetData => {
      const newAsset: DigitalAsset = {
        id: generateId(),
        productId: assetData.productId,
        variantId: assetData.variantId,
        credentials: assetData.credentials,
        status: 'available',
        createdAt: new Date().toISOString(),
      };

      const created = Database.createAsset(newAsset);
      createdAssets.push(created);
    });

    setAssets(prev => [...prev, ...createdAssets]);
    return createdAssets;
  }, []);

  // Update asset
  const updateAsset = useCallback((id: string, updates: Partial<DigitalAsset>): DigitalAsset | null => {
    const updated = Database.updateAsset(id, updates);
    if (updated) {
      setAssets(prev => 
        prev.map(a => a.id === id ? updated : a)
      );
    }
    return updated;
  }, []);

  // Delete asset
  const deleteAsset = useCallback((id: string): boolean => {
    const success = Database.deleteAsset(id);
    if (success) {
      setAssets(prev => prev.filter(a => a.id !== id));
    }
    return success;
  }, []);

  // Get assets by product
  const getAssetsByProduct = useCallback((productId: string, variantId?: string): DigitalAsset[] => {
    return Database.getAssetsByProduct(productId, variantId);
  }, []);

  // Get available assets count
  const getAvailableCount = useCallback((productId: string, variantId?: string): number => {
    return Database.getAssetsByProduct(productId, variantId).length;
  }, []);

  // Get asset by ID
  const getAssetById = useCallback((id: string): DigitalAsset | undefined => {
    return Database.getAssetById(id);
  }, []);

  // Get all assets (admin)
  const getAllAssets = useCallback((): DigitalAsset[] => {
    return Database.getAssets();
  }, []);

  // Get assets by order
  const getAssetsByOrder = useCallback((orderId: string): DigitalAsset[] => {
    return Database.getAssets().filter(a => a.orderId === orderId);
  }, []);

  // Get asset stats
  const getAssetStats = useCallback(() => {
    const allAssets = Database.getAssets();
    const available = allAssets.filter(a => a.status === 'available');
    const sold = allAssets.filter(a => a.status === 'sold');
    const reserved = allAssets.filter(a => a.status === 'reserved');

    return {
      total: allAssets.length,
      available: available.length,
      sold: sold.length,
      reserved: reserved.length,
    };
  }, []);

  // Import assets from CSV/JSON format
  const importAssets = useCallback((data: Array<{
    productId: string;
    variantId?: string;
    email?: string;
    password?: string;
    username?: string;
    key?: string;
    link?: string;
    instructions?: string;
  }>): DigitalAsset[] => {
    const assetsData = data.map(item => ({
      productId: item.productId,
      variantId: item.variantId,
      credentials: {
        email: item.email,
        password: item.password,
        username: item.username,
        key: item.key,
        link: item.link,
        instructions: item.instructions,
      },
    }));

    return createAssetsBulk(assetsData);
  }, [createAssetsBulk]);

  return {
    assets,
    isLoading,
    createAsset,
    createAssetsBulk,
    updateAsset,
    deleteAsset,
    getAssetsByProduct,
    getAvailableCount,
    getAssetById,
    getAllAssets,
    getAssetsByOrder,
    getAssetStats,
    importAssets,
  };
}
