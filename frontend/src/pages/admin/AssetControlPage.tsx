import React, { useState } from 'react';
import { useMarket } from '../../context/MarketContext';
import { api } from '../../lib/api';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Alert } from '../../components/common/Alert';
import { formatCurrency } from '../../lib/utils';
import { Sliders, Radio, Power, RefreshCw, AlertTriangle } from 'lucide-react';

export const AssetControlPage: React.FC = () => {
  const { assets, marketStatus, toggleStaleFeed, refreshAssets } = useMarket();
  const [selectedAssetId, setSelectedAssetId] = useState(assets[0]?.id || '');
  const [overridePrice, setOverridePrice] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const currentAsset = assets.find(a => a.id === selectedAssetId) || assets[0];

  const handlePriceUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const newP = parseFloat(overridePrice);
    if (isNaN(newP) || newP <= 0 || !currentAsset) return;
    api.assets.updatePrice(currentAsset.id, newP);
    refreshAssets();
    setFeedback(`Price for ${currentAsset.symbol} updated to ${formatCurrency(newP)}.`);
    setOverridePrice('');
    setTimeout(() => setFeedback(null), 4000);
  };

  const handleToggleActive = (assetId: string, currentActive: boolean) => {
    api.assets.toggleActive(assetId, !currentActive);
    refreshAssets();
    setFeedback(`Instrument status toggled.`);
    setTimeout(() => setFeedback(null), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Market & Asset Control Center</h1>
        <p className="text-xs text-slate-400 mt-1">
          Supervise market instruments, simulate market shocks, and test feed latency states.
        </p>
      </div>

      {feedback && (
        <Alert type="success" title="Market Config Updated">
          {feedback}
        </Alert>
      )}

      {/* Critical Simulator: Feed Latency / Stale Market Toggle (Challenge Case 3) */}
      <Card className="p-5 border-amber-500/40 bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/20 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Radio className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm font-bold text-slate-100 m-0">
                Market Feed State Simulator (Challenge Case 3)
              </h3>
              <p className="text-xs text-slate-400">
                Simulate feed disconnection or delayed pricing to verify frontend stale market warnings.
              </p>
            </div>
          </div>

          <Badge
            variant={marketStatus.status === 'healthy' ? 'success' : 'warning'}
            size="md"
          >
            FEED {marketStatus.status.toUpperCase()}
          </Badge>
        </div>

        <div className="pt-2 flex items-center gap-3">
          <Button
            variant={marketStatus.status === 'stale' ? 'success' : 'danger'}
            size="sm"
            onClick={() => toggleStaleFeed()}
            leftIcon={<Radio className="w-4 h-4" />}
          >
            {marketStatus.status === 'stale'
              ? 'Restore Healthy Live Stream'
              : 'Simulate Stale Market Feed (Trigger Case 3)'}
          </Button>

          <span className="text-xs text-slate-400">
            {marketStatus.status === 'stale'
              ? 'Stale feed warning banner is currently broadcast to traders.'
              : 'Feed ticks updating regularly at 3-second intervals.'}
          </span>
        </div>
      </Card>

      {/* Price Override Simulator */}
      {currentAsset && (
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-100">Simulate Price Jump / Volatility</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Target Instrument</label>
              <select
                value={selectedAssetId}
                onChange={e => setSelectedAssetId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
              >
                {assets.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.symbol} — {formatCurrency(a.current_price)}
                  </option>
                ))}
              </select>
            </div>

            <form onSubmit={handlePriceUpdate} className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Set New Price (BDT)</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="any"
                  value={overridePrice}
                  onChange={e => setOverridePrice(e.target.value)}
                  placeholder={`Current: ${currentAsset.current_price}`}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
                  required
                />
                <Button type="submit" variant="primary" size="sm">
                  Apply
                </Button>
              </div>
            </form>
          </div>
        </Card>
      )}

      {/* Assets Tradable Control Table */}
      <Card className="p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-100">Instrument Tradability Controls</h3>
          <Button variant="ghost" size="sm" onClick={() => refreshAssets()} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
            Refresh
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-4">Instrument</th>
                <th className="py-2.5 px-4 text-right">Current Price</th>
                <th className="py-2.5 px-4">Category</th>
                <th className="py-2.5 px-4">Trading Status</th>
                <th className="py-2.5 px-4 text-center">Toggle Tradable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {assets.map(asset => (
                <tr key={asset.id} className="hover:bg-slate-850/60">
                  <td className="py-2.5 px-4 font-sans font-bold text-slate-100">
                    {asset.symbol} <span className="text-[11px] text-slate-400 font-normal">({asset.name})</span>
                  </td>
                  <td className="py-2.5 px-4 text-right font-bold text-slate-200">
                    {formatCurrency(asset.current_price)}
                  </td>
                  <td className="py-2.5 px-4 capitalize font-sans text-slate-300">{asset.category}</td>
                  <td className="py-2.5 px-4 font-sans">
                    <Badge variant={asset.is_active ? 'success' : 'danger'} size="sm">
                      {asset.is_active ? 'Active' : 'Suspended'}
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4 text-center font-sans">
                    <Button
                      variant={asset.is_active ? 'danger' : 'success'}
                      size="sm"
                      onClick={() => handleToggleActive(asset.id, asset.is_active)}
                    >
                      {asset.is_active ? 'Suspend' : 'Enable'}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
