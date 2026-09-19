import React, { useState } from 'react';
import { useMarket } from '../../context/MarketContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatCurrency } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import { Search, TrendingUp, TrendingDown, Radio, ArrowRight } from 'lucide-react';
import { AssetCategory } from '../../types';

export const MarketsPage: React.FC = () => {
  const { assets, marketStatus, setActiveAsset } = useMarket();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const navigate = useNavigate();

  const filteredAssets = assets.filter(a => {
    const matchesSearch =
      a.symbol.toLowerCase().includes(search.toLowerCase()) ||
      a.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || a.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Markets & Simulated Assets</h1>
          <p className="text-xs text-slate-400 mt-1">
            Realtime simulated price streams with 24h volume and volatility metrics.
          </p>
        </div>

        {/* Stale Status Indicator */}
        {marketStatus.status === 'stale' && (
          <div className="bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs px-3 py-1.5 rounded-xl flex items-center gap-2 animate-pulse">
            <Radio className="w-4 h-4 text-amber-400" />
            <span className="font-semibold">STALE FEED: Live ticks paused ({marketStatus.staleness_seconds}s delay)</span>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {['all', 'crypto', 'forex', 'commodities'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition cursor-pointer shrink-0 ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Box */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search symbol (e.g. BTC, ETH)..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Assets Table / Mobile Cards */}
      <Card className="p-0 overflow-hidden">
        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Asset</th>
                <th className="py-3 px-4 text-right">Price (BDT)</th>
                <th className="py-3 px-4 text-right">24h Change</th>
                <th className="py-3 px-4 text-right">24h High</th>
                <th className="py-3 px-4 text-right">24h Low</th>
                <th className="py-3 px-4 text-right">24h Volume</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredAssets.map(asset => {
                const isPos = (asset.change_24h || 0) >= 0;
                return (
                  <tr
                    key={asset.id}
                    className="hover:bg-slate-850/60 transition cursor-pointer"
                    onClick={() => {
                      setActiveAsset(asset);
                      navigate(`/markets/${asset.id}`);
                    }}
                  >
                    <td className="py-3 px-4 font-sans">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-cyan-400 text-xs font-mono">
                          {asset.symbol.split('/')[0]}
                        </div>
                        <div>
                          <div className="font-bold text-slate-100 text-sm">{asset.symbol}</div>
                          <div className="text-[11px] text-slate-400">{asset.name}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 text-right font-bold text-slate-100 text-sm">
                      {formatCurrency(asset.current_price)}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded font-semibold text-xs ${
                          isPos
                            ? 'text-emerald-400 bg-emerald-500/15'
                            : 'text-rose-400 bg-rose-500/15'
                        }`}
                      >
                        {isPos ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
                        {isPos ? '+' : ''}
                        {asset.change_24h?.toFixed(2)}%
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right text-slate-400">
                      {formatCurrency(asset.high_24h || asset.current_price * 1.02)}
                    </td>

                    <td className="py-3 px-4 text-right text-slate-400">
                      {formatCurrency(asset.low_24h || asset.current_price * 0.98)}
                    </td>

                    <td className="py-3 px-4 text-right text-slate-400">
                      {((asset.volume_24h || 0) / 1000000).toFixed(2)}M BDT
                    </td>

                    <td className="py-3 px-4 text-center font-sans">
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={e => {
                          e.stopPropagation();
                          setActiveAsset(asset);
                          navigate(`/trade?asset=${asset.id}`);
                        }}
                      >
                        Trade
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards View */}
        <div className="md:hidden divide-y divide-slate-800/80">
          {filteredAssets.map(asset => {
            const isPos = (asset.change_24h || 0) >= 0;
            return (
              <div
                key={asset.id}
                onClick={() => {
                  setActiveAsset(asset);
                  navigate(`/markets/${asset.id}`);
                }}
                className="p-3.5 space-y-2 hover:bg-slate-800/40 transition active:bg-slate-800/60"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-cyan-400 text-xs font-mono">
                      {asset.symbol.split('/')[0]}
                    </div>
                    <div>
                      <span className="font-bold text-slate-100 text-sm">{asset.symbol}</span>
                      <p className="text-[10px] text-slate-400">{asset.name}</p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center text-xs font-semibold px-1.5 py-0.5 rounded ${
                      isPos ? 'text-emerald-400 bg-emerald-500/15' : 'text-rose-400 bg-rose-500/15'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {asset.change_24h?.toFixed(2)}%
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1 font-mono">
                  <div>
                    <span className="text-[10px] text-slate-400 font-sans block">Current Price</span>
                    <span className="text-sm font-bold text-slate-100">
                      {formatCurrency(asset.current_price)}
                    </span>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={e => {
                      e.stopPropagation();
                      setActiveAsset(asset);
                      navigate(`/trade?asset=${asset.id}`);
                    }}
                    rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                  >
                    Trade
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
