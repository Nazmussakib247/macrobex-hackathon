import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { useMarket } from '../../context/MarketContext';
import { api } from '../../lib/api';
import { Trade } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatCurrency, formatRelativeTime } from '../../lib/utils';
import { Zap, TrendingUp, TrendingDown, Lock, XCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ActiveTradesPage: React.FC = () => {
  const { user, mode } = useAuth();
  const { refreshWallet } = useWallet();
  const { assets } = useMarket();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [closingId, setClosingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const navigate = useNavigate();

  const loadTrades = async () => {
    if (!user) return;
    const all = await api.trades.list(user.id, mode);
    setTrades(all.filter(t => t.status === 'open'));
  };

  useEffect(() => {
    loadTrades();
  }, [user, mode]);

  const handleCloseTrade = async (tradeId: string) => {
    if (!user) return;
    setClosingId(tradeId);
    try {
      const closed = await api.trades.close(tradeId, user.id);
      await refreshWallet();
      await loadTrades();
      setFeedback(
        `Trade ${tradeId} closed @ ${formatCurrency(closed.closing_price || 0)}. Realized P/L: ${formatCurrency(closed.profit_loss)}. Reserved margin of ${formatCurrency(closed.reserved_amount)} released.`
      );
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to close trade');
    } finally {
      setClosingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Active Open Positions</h1>
            <Badge variant="purple" size="sm">{trades.length} Open</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Realtime floating profit/loss with locked margin reserves in {mode.toUpperCase()} mode.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => navigate('/trade')}
          leftIcon={<Zap className="w-4 h-4" />}
        >
          Open New Position
        </Button>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl flex items-center justify-between">
          <span>{feedback}</span>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {trades.length === 0 ? (
        <Card className="p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto text-slate-400">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-slate-200">No Active Positions</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You currently have no open trades. Explore market assets and execute an order to start trading.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/trade')}
            className="mt-2"
          >
            Go to Trading Terminal
          </Button>
        </Card>
      ) : (
        <div className="space-y-3">
          {trades.map(trade => {
            const asset = assets.find(a => a.id === trade.asset_id);
            const currentPrice = asset ? asset.current_price : trade.entry_price * 1.01;
            const priceDiff = trade.side === 'buy' ? currentPrice - trade.entry_price : trade.entry_price - currentPrice;
            const unrealizedPnl = Math.round(priceDiff * trade.quantity);
            const pnlPct = ((priceDiff / trade.entry_price) * 100).toFixed(2);
            const isProfit = unrealizedPnl >= 0;

            return (
              <Card key={trade.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                        trade.side === 'buy'
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {trade.side.toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100 text-sm">{trade.asset_symbol}</span>
                        <span className="text-[10px] text-slate-400 font-mono">#{trade.id}</span>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {trade.quantity} units • Opened {formatRelativeTime(trade.opened_at)}
                      </p>
                    </div>
                  </div>

                  {/* Floating P/L */}
                  <div className="text-right">
                    <div
                      className={`text-base font-bold font-mono ${
                        isProfit ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isProfit ? '+' : ''}
                      {formatCurrency(unrealizedPnl)}
                    </div>
                    <span
                      className={`text-[11px] font-semibold ${
                        isProfit ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {isProfit ? '+' : ''}
                      {pnlPct}%
                    </span>
                  </div>
                </div>

                {/* Metrics Bar */}
                <div className="grid grid-cols-3 gap-2 bg-slate-950/80 p-2.5 rounded-lg text-xs font-mono border border-slate-800/80">
                  <div>
                    <span className="text-[10px] text-slate-400 font-sans block">Entry Price</span>
                    <span className="text-slate-200">{formatCurrency(trade.entry_price)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-sans block">Current Price</span>
                    <span className="text-slate-100 font-semibold">{formatCurrency(currentPrice)}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 font-sans block">Margin Reserved</span>
                    <span className="text-amber-300 font-semibold flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      {formatCurrency(trade.reserved_amount)}
                    </span>
                  </div>
                </div>

                {/* Close Button */}
                <div className="flex justify-end pt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    isLoading={closingId === trade.id}
                    onClick={() => handleCloseTrade(trade.id)}
                    leftIcon={<XCircle className="w-3.5 h-3.5 text-rose-400" />}
                  >
                    Close Position & Settle
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
