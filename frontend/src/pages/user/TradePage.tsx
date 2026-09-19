import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { useMarket } from '../../context/MarketContext';
import { api } from '../../lib/api';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { formatCurrency } from '../../lib/utils';
import {
  TrendingUp,
  TrendingDown,
  Lock,
  Wallet,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Clock,
  ArrowLeftRight
} from 'lucide-react';

export const TradePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, mode } = useAuth();
  const { wallet, refreshWallet } = useWallet();
  const { assets, marketStatus, activeAsset, setActiveAsset } = useMarket();

  const preselectedAssetId = searchParams.get('asset');
  const preselectedSide = (searchParams.get('side') as 'buy' | 'sell') || 'buy';

  const [selectedAssetId, setSelectedAssetId] = useState<string>(
    preselectedAssetId || activeAsset?.id || (assets[0] ? assets[0].id : '')
  );
  const [side, setSide] = useState<'buy' | 'sell'>(preselectedSide);
  const [quantity, setQuantity] = useState<string>('0.1');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [tradeSuccessMsg, setTradeSuccessMsg] = useState<string | null>(null);
  const [tradeError, setTradeError] = useState<string | null>(null);

  const currentAsset = assets.find(a => a.id === selectedAssetId) || assets[0];

  useEffect(() => {
    if (preselectedAssetId) {
      setSelectedAssetId(preselectedAssetId);
    }
  }, [preselectedAssetId]);

  if (!currentAsset) {
    return <div className="p-6 text-slate-400">Loading market instruments...</div>;
  }

  const numQty = parseFloat(quantity) || 0;
  const totalValue = numQty * currentAsset.current_price;
  // Margin required for simulated leveraged position (e.g. 10% or full value if small)
  const marginRequired = Math.round(totalValue > 20000 ? totalValue * 0.05 : totalValue);

  const availableBalance = wallet ? wallet.available_balance : 7000;
  const hasSufficientAvailable = marginRequired <= availableBalance && marginRequired > 0;

  const handlePercentageClick = (pct: number) => {
    if (availableBalance <= 0) return;
    const targetMargin = availableBalance * (pct / 100);
    // Reverse calculate quantity
    const estQty = targetMargin / (currentAsset.current_price > 20000 ? currentAsset.current_price * 0.05 : currentAsset.current_price);
    setQuantity(estQty > 1 ? estQty.toFixed(2) : estQty.toFixed(4));
  };

  const handleExecuteTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setTradeError(null);
    setTradeSuccessMsg(null);

    if (numQty <= 0) {
      setTradeError('Please enter a valid quantity greater than 0.');
      return;
    }

    if (!hasSufficientAvailable) {
      setTradeError(
        `Insufficient available balance. Required: ${formatCurrency(marginRequired)}, but your Available Balance is only ${formatCurrency(availableBalance)} (Total: ${formatCurrency(wallet?.total_balance || 10000)} with ${formatCurrency(wallet?.reserved_balance || 3000)} reserved).`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const newTrade = await api.trades.create(
        user.id,
        currentAsset.id,
        side,
        numQty,
        mode
      );
      await refreshWallet();
      setTradeSuccessMsg(
        `Order executed successfully! Trade ${newTrade.id} opened. Reserved ${formatCurrency(newTrade.reserved_amount)} margin from available balance.`
      );
      setTimeout(() => {
        navigate('/trades/active');
      }, 1500);
    } catch (err: any) {
      setTradeError(err.message || 'Failed to place trade.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Simulated Trading Terminal</h1>
          <p className="text-xs text-slate-400 mt-1">
            Execute buy and sell orders with instant margin reservation integrity.
          </p>
        </div>

        <Badge variant={mode === 'main' ? 'info' : 'purple'} size="md">
          {mode === 'main' ? 'Main BDT Balance' : 'Demo 100k Balance'}
        </Badge>
      </div>

      {/* Critical Warning if Stale Feed Active (Challenge Case 3) */}
      {marketStatus.status === 'stale' && (
        <Alert
          type="warning"
          title="Stale Market Data Warning (Challenge Case 3)"
        >
          The pricing feed is currently delayed ({marketStatus.staleness_seconds}s). Market orders placed during feed
          delays may execute at updated broker settlement prices. Proceed with caution.
        </Alert>
      )}

      {/* Trade Success Message */}
      {tradeSuccessMsg && (
        <Alert type="success" title="Order Executed">
          {tradeSuccessMsg}
        </Alert>
      )}

      {/* Trade Error Message */}
      {tradeError && (
        <Alert type="error" title="Order Rejected">
          {tradeError}
        </Alert>
      )}

      {/* Order Execution Card */}
      <Card className="p-4 sm:p-6 space-y-5">
        {/* Asset Selector */}
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-300">Select Market Instrument</label>
          <select
            value={selectedAssetId}
            onChange={e => {
              setSelectedAssetId(e.target.value);
              const found = assets.find(a => a.id === e.target.value);
              if (found) setActiveAsset(found);
            }}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-cyan-500 font-mono"
          >
            {assets.map(a => (
              <option key={a.id} value={a.id}>
                {a.symbol} — {a.name} ({formatCurrency(a.current_price)})
              </option>
            ))}
          </select>
        </div>

        {/* Current Asset Ticker Bar */}
        <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Live Exec Price</span>
            <div className="text-lg font-bold text-slate-100 font-mono">
              {formatCurrency(currentAsset.current_price)}
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400">24h Volatility</span>
            <div
              className={`text-xs font-semibold ${
                (currentAsset.change_24h || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {(currentAsset.change_24h || 0) >= 0 ? '+' : ''}
              {currentAsset.change_24h?.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Buy / Sell Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setSide('buy')}
            className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
              side === 'buy'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Buy / Long
          </button>
          <button
            type="button"
            onClick={() => setSide('sell')}
            className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition cursor-pointer ${
              side === 'sell'
                ? 'bg-rose-600 text-white shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingDown className="w-4 h-4" />
            Sell / Short
          </button>
        </div>

        {/* Quantity Input */}
        <div className="space-y-2">
          <Input
            label="Order Quantity / Units"
            type="number"
            step="any"
            value={quantity}
            onChange={e => setQuantity(e.target.value)}
            placeholder="0.00"
            helperText={`Est. Notional Value: ${formatCurrency(totalValue)}`}
          />

          {/* Quick Percentage Presets */}
          <div className="flex items-center gap-1.5">
            {[25, 50, 75, 100].map(pct => (
              <button
                key={pct}
                type="button"
                onClick={() => handlePercentageClick(pct)}
                className="flex-1 py-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-md transition cursor-pointer border border-slate-700"
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {/* Financial Settlement & Margin Reservation Ledger Box */}
        <div className="p-3.5 bg-slate-950/90 rounded-xl border border-slate-800 text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              Margin Required to Reserve:
            </span>
            <span className="font-mono font-bold text-amber-300">
              {formatCurrency(marginRequired)}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-400">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Available Balance:
            </span>
            <span className="font-mono font-bold text-slate-100">
              {formatCurrency(availableBalance)}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800/80">
            <span>Remaining Available After Order:</span>
            <span
              className={`font-mono font-bold ${
                availableBalance - marginRequired >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {formatCurrency(Math.max(0, availableBalance - marginRequired))}
            </span>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          variant={side === 'buy' ? 'success' : 'danger'}
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          disabled={!hasSufficientAvailable || numQty <= 0}
          onClick={handleExecuteTrade}
        >
          {side === 'buy' ? 'Execute Buy Order' : 'Execute Sell Order'}
        </Button>
      </Card>
    </div>
  );
};
