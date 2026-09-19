import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useMarket } from '../../context/MarketContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatCurrency } from '../../lib/utils';
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Radio,
  Clock,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

export const AssetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { assets, marketStatus, setActiveAsset } = useMarket();
  const [timeframe, setTimeframe] = useState<'1H' | '1D' | '1W' | '1M'>('1D');
  const navigate = useNavigate();

  const asset = assets.find(a => a.id === id) || assets[0];

  useEffect(() => {
    if (asset) {
      setActiveAsset(asset);
    }
  }, [asset, setActiveAsset]);

  if (!asset) {
    return (
      <div className="p-6 text-center space-y-4">
        <p className="text-slate-400">Asset not found.</p>
        <Button onClick={() => navigate('/markets')}>Back to Markets</Button>
      </div>
    );
  }

  const isPos = (asset.change_24h || 0) >= 0;
  const sparkline = asset.sparkline || [asset.current_price * 0.98, asset.current_price * 1.01, asset.current_price];
  const minPrice = Math.min(...sparkline);
  const maxPrice = Math.max(...sparkline);
  const priceRange = maxPrice - minPrice || 1;

  // Render responsive SVG line chart
  const svgPoints = sparkline
    .map((val, idx) => {
      const x = (idx / (sparkline.length - 1)) * 500;
      const y = 140 - ((val - minPrice) / priceRange) * 110;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Top Bar with Back Button */}
      <div className="flex items-center justify-between">
        <Link
          to="/markets"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Markets</span>
        </Link>

        {marketStatus.status === 'stale' && (
          <div className="bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs px-2.5 py-1 rounded-full flex items-center gap-1.5 animate-pulse font-semibold">
            <Radio className="w-3.5 h-3.5" />
            <span>STALE FEED ACTIVE</span>
          </div>
        )}
      </div>

      {/* Asset Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center font-bold text-cyan-400 text-lg font-mono">
            {asset.symbol.split('/')[0]}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">{asset.symbol}</h1>
              <Badge variant="neutral" size="sm">{asset.category}</Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{asset.name} (Simulated Market Instrument)</p>
          </div>
        </div>

        <div className="flex items-baseline sm:items-end flex-col">
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-100 font-mono tracking-tight">
            {formatCurrency(asset.current_price)}
          </div>
          <div
            className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded mt-1 ${
              isPos ? 'text-emerald-400 bg-emerald-500/15' : 'text-rose-400 bg-rose-500/15'
            }`}
          >
            {isPos ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {isPos ? '+' : ''}
            {asset.change_24h?.toFixed(2)}% (24h)
          </div>
        </div>
      </div>

      {/* Interactive Simulated Chart Card */}
      <Card className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-200">Simulated Price Trajectory</span>
          </div>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
            {(['1H', '1D', '1W', '1M'] as const).map(tf => (
              <button
                key={tf}
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-0.5 rounded text-[11px] font-semibold transition cursor-pointer ${
                  timeframe === tf ? 'bg-cyan-500 text-slate-950' : 'text-slate-400 hover:text-white'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* SVG Chart Line */}
        <div className="w-full h-48 sm:h-64 bg-slate-950/80 rounded-xl p-3 border border-slate-800/80 relative flex items-center justify-center overflow-hidden">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 500 150" preserveAspectRatio="none">
            <defs>
              <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={isPos ? '#10b981' : '#f43f5e'} stopOpacity="0.3" />
                <stop offset="100%" stopColor={isPos ? '#10b981' : '#f43f5e'} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Area */}
            <polygon
              points={`0,150 ${svgPoints} 500,150`}
              fill="url(#chartGradient)"
            />

            {/* Line */}
            <polyline
              fill="none"
              stroke={isPos ? '#34d399' : '#fb7185'}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={svgPoints}
            />
          </svg>

          <div className="absolute top-3 left-3 text-[10px] font-mono text-slate-400">
            High: {formatCurrency(maxPrice)}
          </div>
          <div className="absolute bottom-3 left-3 text-[10px] font-mono text-slate-400">
            Low: {formatCurrency(minPrice)}
          </div>
        </div>
      </Card>

      {/* Market Statistics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">24h High</span>
          <p className="text-sm font-bold text-slate-200 mt-1 font-mono">
            {formatCurrency(asset.high_24h || asset.current_price * 1.02)}
          </p>
        </Card>

        <Card className="p-3">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">24h Low</span>
          <p className="text-sm font-bold text-slate-200 mt-1 font-mono">
            {formatCurrency(asset.low_24h || asset.current_price * 0.98)}
          </p>
        </Card>

        <Card className="p-3">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">24h Volume</span>
          <p className="text-sm font-bold text-slate-200 mt-1 font-mono">
            {((asset.volume_24h || 0) / 1000000).toFixed(2)}M BDT
          </p>
        </Card>

        <Card className="p-3">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Simulated Spread</span>
          <p className="text-sm font-bold text-emerald-400 mt-1 font-mono">
            0.02% (Tight)
          </p>
        </Card>
      </div>

      {/* Trade Actions Bar */}
      <div className="flex items-center gap-3 pt-2">
        <Button
          variant="success"
          size="lg"
          fullWidth
          onClick={() => navigate(`/trade?asset=${asset.id}&side=buy`)}
          leftIcon={<TrendingUp className="w-5 h-5" />}
        >
          Buy / Long {asset.symbol.split('/')[0]}
        </Button>

        <Button
          variant="danger"
          size="lg"
          fullWidth
          onClick={() => navigate(`/trade?asset=${asset.id}&side=sell`)}
          leftIcon={<TrendingDown className="w-5 h-5" />}
        >
          Sell / Short {asset.symbol.split('/')[0]}
        </Button>
      </div>
    </div>
  );
};
