import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Trade } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { formatCurrency, formatDate } from '../../lib/utils';
import { History, TrendingUp, TrendingDown, Filter } from 'lucide-react';

export const TradeHistoryPage: React.FC = () => {
  const { user, mode } = useAuth();
  const [trades, setTrades] = useState<Trade[]>([]);
  const [filter, setFilter] = useState<'all' | 'profit' | 'loss'>('all');

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      const all = await api.trades.list(user.id, mode);
      setTrades(all.filter(t => t.status === 'closed'));
    };
    fetchHistory();
  }, [user, mode]);

  const filteredTrades = trades.filter(t => {
    if (filter === 'profit') return t.profit_loss > 0;
    if (filter === 'loss') return t.profit_loss < 0;
    return true;
  });

  const totalRealizedPnl = trades.reduce((acc, t) => acc + t.profit_loss, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Trade Execution History</h1>
          <p className="text-xs text-slate-400 mt-1">
            Auditable record of all completed simulated trades and realized profit/loss.
          </p>
        </div>

        {/* Realized PnL Summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 flex items-center gap-3">
          <span className="text-xs text-slate-400">Total Realized P/L:</span>
          <span
            className={`font-mono font-bold text-sm ${
              totalRealizedPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {totalRealizedPnl >= 0 ? '+' : ''}
            {formatCurrency(totalRealizedPnl)}
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5">
        <Filter className="w-3.5 h-3.5 text-slate-400 mr-1" />
        {(['all', 'profit', 'loss'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize transition cursor-pointer ${
              filter === f
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Trades Table */}
      <Card className="p-0 overflow-hidden">
        {filteredTrades.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No closed trades found matching filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Trade ID</th>
                  <th className="py-3 px-4">Asset</th>
                  <th className="py-3 px-4">Side</th>
                  <th className="py-3 px-4 text-right">Quantity</th>
                  <th className="py-3 px-4 text-right">Entry Price</th>
                  <th className="py-3 px-4 text-right">Closing Price</th>
                  <th className="py-3 px-4 text-right">Realized P/L</th>
                  <th className="py-3 px-4">Closed Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filteredTrades.map(trade => {
                  const isProfit = trade.profit_loss >= 0;
                  return (
                    <tr key={trade.id} className="hover:bg-slate-850/60 transition">
                      <td className="py-3 px-4 text-slate-400">#{trade.id}</td>
                      <td className="py-3 px-4 font-sans font-semibold text-slate-100">
                        {trade.asset_symbol}
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={trade.side === 'buy' ? 'success' : 'danger'}
                          size="sm"
                        >
                          {trade.side}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right text-slate-200">{trade.quantity}</td>
                      <td className="py-3 px-4 text-right text-slate-400">
                        {formatCurrency(trade.entry_price)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-200">
                        {formatCurrency(trade.closing_price || 0)}
                      </td>
                      <td
                        className={`py-3 px-4 text-right font-bold ${
                          isProfit ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {isProfit ? '+' : ''}
                        {formatCurrency(trade.profit_loss)}
                      </td>
                      <td className="py-3 px-4 font-sans text-[11px] text-slate-400">
                        {trade.closed_at ? formatDate(trade.closed_at) : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
