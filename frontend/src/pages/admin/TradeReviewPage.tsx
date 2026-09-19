import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Trade } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Activity, Lock, TrendingUp, TrendingDown } from 'lucide-react';

export const TradeReviewPage: React.FC = () => {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [filter, setFilter] = useState<'all' | 'open' | 'closed'>('all');

  useEffect(() => {
    const load = async () => {
      const list = await api.admin.trades();
      setTrades(list);
    };
    load();
  }, []);

  const filtered = trades.filter(t => {
    if (filter === 'open') return t.status === 'open';
    if (filter === 'closed') return t.status === 'closed';
    return true;
  });

  const totalMarginLocked = trades
    .filter(t => t.status === 'open')
    .reduce((acc, t) => acc + t.reserved_amount, 0);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Trading Operations Review</h1>
          <p className="text-xs text-slate-400 mt-1">
            Supervise open system positions, margin reserves, and counterparty exposure.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2 flex items-center gap-2 text-xs">
          <Lock className="w-4 h-4 text-amber-400" />
          <span className="text-slate-400">Total System Margin Locked:</span>
          <span className="font-mono font-bold text-amber-300">
            {formatCurrency(totalMarginLocked)}
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['all', 'open', 'closed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition cursor-pointer ${
              filter === f
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {f} Trades
          </button>
        ))}
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Trade ID</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Asset</th>
                <th className="py-3 px-4">Side</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4 text-right">Entry Price</th>
                <th className="py-3 px-4 text-right">Reserved Margin</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Opened</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filtered.map(trade => (
                <tr key={trade.id} className="hover:bg-slate-850/60 transition">
                  <td className="py-3 px-4 text-slate-400">#{trade.id}</td>
                  <td className="py-3 px-4 font-sans text-slate-200">{trade.user_id}</td>
                  <td className="py-3 px-4 font-sans font-semibold text-slate-100">
                    {trade.asset_symbol}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={trade.side === 'buy' ? 'success' : 'danger'} size="sm">
                      {trade.side}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right text-slate-200">{trade.quantity}</td>
                  <td className="py-3 px-4 text-right text-slate-400">
                    {formatCurrency(trade.entry_price)}
                  </td>
                  <td className="py-3 px-4 text-right text-amber-300 font-bold">
                    {formatCurrency(trade.reserved_amount)}
                  </td>
                  <td className="py-3 px-4 font-sans">
                    <Badge
                      variant={trade.status === 'open' ? 'purple' : 'neutral'}
                      size="sm"
                    >
                      {trade.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-400 text-[11px]">
                    {formatDate(trade.opened_at)}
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
