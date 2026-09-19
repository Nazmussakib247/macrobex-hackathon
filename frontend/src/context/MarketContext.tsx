import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Asset, MarketStatus } from '../types';
import { api } from '../lib/api';

interface MarketContextType {
  assets: Asset[];
  marketStatus: MarketStatus;
  activeAsset: Asset | null;
  setActiveAsset: (asset: Asset) => void;
  toggleStaleFeed: (forceStale?: boolean) => void;
  refreshAssets: () => Promise<void>;
  isLoading: boolean;
}

const MarketContext = createContext<MarketContextType | undefined>(undefined);

export const MarketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [marketStatus, setMarketStatus] = useState<MarketStatus>({
    status: 'healthy',
    last_updated: new Date().toISOString(),
    staleness_seconds: 2,
  });
  const [activeAsset, setActiveAsset] = useState<Asset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshAssets = useCallback(async () => {
    try {
      const list = await api.assets.list();
      setAssets(list);
      if (!activeAsset && list.length > 0) {
        setActiveAsset(list[0]);
      }
      const st = await api.market.getStatus();
      setMarketStatus(st);
    } catch (e) {
      console.error('Failed to load assets', e);
    } finally {
      setIsLoading(false);
    }
  }, [activeAsset]);

  useEffect(() => {
    refreshAssets();
  }, [refreshAssets]);

  // Simulated live ticker random walk
  useEffect(() => {
    if (marketStatus.status === 'stale' || marketStatus.status === 'unavailable') {
      return;
    }

    const interval = setInterval(() => {
      setAssets(prevAssets => {
        return prevAssets.map(asset => {
          if (!asset.is_active) return asset;
          // ±0.15% random tick
          const deltaPct = (Math.random() - 0.49) * 0.003;
          const newPrice = Math.round((asset.current_price * (1 + deltaPct)) * 100) / 100;
          const sparkline = asset.sparkline
            ? [...asset.sparkline.slice(1), newPrice]
            : [newPrice];

          return {
            ...asset,
            previous_price: asset.current_price,
            current_price: newPrice,
            price_updated_at: new Date().toISOString(),
            sparkline,
          };
        });
      });

      setMarketStatus(prev => ({
        ...prev,
        last_updated: new Date().toISOString(),
        staleness_seconds: 2,
      }));
    }, 4000);

    return () => clearInterval(interval);
  }, [marketStatus.status]);

  const toggleStaleFeed = (forceStale?: boolean) => {
    const nextStatus = forceStale !== undefined
      ? (forceStale ? 'stale' : 'healthy')
      : (marketStatus.status === 'healthy' ? 'stale' : 'healthy');

    api.market.setStatus(nextStatus);
    setMarketStatus({
      status: nextStatus,
      last_updated: nextStatus === 'stale' ? '2026-09-19T06:00:00Z' : new Date().toISOString(),
      staleness_seconds: nextStatus === 'stale' ? 14200 : 2,
    });
  };

  return (
    <MarketContext.Provider
      value={{
        assets,
        marketStatus,
        activeAsset: activeAsset || assets[0] || null,
        setActiveAsset,
        toggleStaleFeed,
        refreshAssets,
        isLoading,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
};

export const useMarket = () => {
  const context = useContext(MarketContext);
  if (!context) throw new Error('useMarket must be used within a MarketProvider');
  return context;
};
