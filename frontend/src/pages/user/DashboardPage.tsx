import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { useMarket } from '../../context/MarketContext';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatCurrency, formatRelativeTime } from '../../lib/utils';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  Lock,
  CheckCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  TrendingUp,
  AlertCircle,
  Sparkles,
  ChevronRight,
  Shield
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const { user, mode } = useAuth();
  const { wallet, reservedItems, transactions } = useWallet();
  const { assets, setActiveAsset } = useMarket();
  const navigate = useNavigate();

  const totalBal = wallet?.total_balance ?? 10000;
  const reservedBal = wallet?.reserved_balance ?? 3000;
  const availBal = wallet?.available_balance ?? 7000;

  const topMovers = [...assets].sort((a, b) => Math.abs(b.change_24h || 0) - Math.abs(a.change_24h || 0)).slice(0, 4);
  const recentTxs = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Top Greeting & Mode Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">
              Welcome, {user?.full_name?.split(' ')[0] || 'Trader'}
            </h1>
            <Badge
              variant={user?.verification_status === 'approved' ? 'success' : 'warning'}
              size="sm"
            >
              {user?.verification_status === 'approved' ? 'Verified Account' : 'KYC Pending'}
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            {mode === 'main'
              ? 'Main Simulated Account — Virtual BDT with Ledger Integrity'
              : 'Demo Practice Workspace — 100,000 BDT Virtual Sandbox'}
          </p>
        </div>

        {/* Quick Trade Shortcut */}
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/trade')}
            leftIcon={<ArrowLeftRight className="w-4 h-4" />}
          >
            New Trade
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/deposit')}
            leftIcon={<ArrowDownToLine className="w-4 h-4 text-cyan-400" />}
          >
            Deposit
          </Button>
        </div>
      </div>

      {/* Challenge Case 1 Highlight Alert if in Case 1 state */}
      {mode === 'main' && totalBal === 10000 && reservedBal === 3000 && (
        <div className="bg-gradient-to-r from-cyan-950/40 via-slate-900 to-indigo-950/40 border border-cyan-500/30 rounded-xl p-3 sm:p-4 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <h2 className="text-sm font-semibold text-cyan-300">
              Challenge Case 1 Active: Balance Explanation State
            </h2>
            <p className="text-slate-300 mt-0.5 leading-relaxed">
              Your Total Balance is <strong>10,000 BDT</strong>, but Available Balance shows{' '}
              <strong>7,000 BDT</strong> because <strong>3,000 BDT</strong> is held in 2 verified reservations
              (ETH trade margin + pending withdrawal).
            </p>
            <div className="mt-2 flex items-center gap-3">
              <Link
                to="/wallet"
                className="text-cyan-400 hover:text-cyan-300 font-semibold underline flex items-center gap-1"
              >
                Inspect 3,000 BDT Evidence Breakdown →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Primary Financial Balance Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Total Account Balance"
          value={formatCurrency(totalBal)}
          subtitle="All capital in custody"
          icon={<Wallet className="w-4 h-4 text-cyan-400" />}
        />

        <StatCard
          title="Available to Trade"
          value={formatCurrency(availBal)}
          subtitle="Free unencumbered capital"
          icon={<CheckCircle className="w-4 h-4 text-emerald-400" />}
          onClick={() => navigate('/trade')}
          actionText="Execute Order"
        />

        <StatCard
          title="Reserved / Held Funds"
          value={formatCurrency(reservedBal)}
          subtitle={`${reservedItems.length} active reservations`}
          icon={<Lock className="w-4 h-4 text-amber-400" />}
          onClick={() => navigate('/wallet')}
          actionText="View Evidence"
        />
      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Link
          to="/trade"
          className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 hover:bg-slate-850 transition-all flex flex-col items-center text-center gap-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
            <ArrowLeftRight className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-100">Trade Terminal</h4>
            <p className="text-[11px] text-slate-400">Execute simulated orders</p>
          </div>
        </Link>

        <Link
          to="/deposit"
          className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 hover:bg-slate-850 transition-all flex flex-col items-center text-center gap-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
            <ArrowDownToLine className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-100">Virtual Deposit</h4>
            <p className="text-[11px] text-slate-400">Submit bKash / Nagad</p>
          </div>
        </Link>

        <Link
          to="/withdraw"
          className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/40 hover:bg-slate-850 transition-all flex flex-col items-center text-center gap-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
            <ArrowUpFromLine className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-100">Withdraw Funds</h4>
            <p className="text-[11px] text-slate-400">To mobile wallet</p>
          </div>
        </Link>

        <Link
          to="/verification"
          className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-purple-500/40 hover:bg-slate-850 transition-all flex flex-col items-center text-center gap-2 group"
        >
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-slate-100">Identity KYC</h4>
            <p className="text-[11px] text-slate-400">Synthetic verification</p>
          </div>
        </Link>
      </div>

      {/* Markets Top Movers */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100 m-0">Simulated Market Movers</h2>
          </div>
          <Link to="/markets" className="text-xs text-cyan-400 hover:underline flex items-center">
            View All Assets <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {topMovers.map(asset => {
            const isPos = (asset.change_24h || 0) >= 0;
            return (
              <Card
                key={asset.id}
                hoverEffect
                onClick={() => {
                  setActiveAsset(asset);
                  navigate(`/markets/${asset.id}`);
                }}
                className="p-3.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-bold text-slate-100 text-sm">{asset.symbol}</span>
                    <p className="text-[11px] text-slate-400 truncate">{asset.name}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-1.5 py-0.5 rounded ${
                      isPos ? 'text-emerald-400 bg-emerald-500/15' : 'text-rose-400 bg-rose-500/15'
                    }`}
                  >
                    {isPos ? '+' : ''}
                    {asset.change_24h?.toFixed(2)}%
                  </span>
                </div>

                <div className="mt-2 text-base font-bold text-slate-100 font-mono">
                  {formatCurrency(asset.current_price)}
                </div>

                <div className="mt-2 text-[10px] text-slate-400 flex justify-between border-t border-slate-800/60 pt-1.5">
                  <span>24h Vol: {(asset.volume_24h ? asset.volume_24h / 1000000 : 0).toFixed(1)}M</span>
                  <span className="text-cyan-400 font-medium">Trade →</span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Recent Ledger Activity */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-100 m-0">Recent Financial Transactions</h2>
          <Link to="/transactions" className="text-xs text-cyan-400 hover:underline flex items-center">
            Full Ledger <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Type</th>
                  <th className="py-2.5 px-4">Reference</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {recentTxs.map(tx => {
                  const isCredit = tx.amount > 0;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-800/40 transition">
                      <td className="py-2.5 px-4 font-sans font-medium capitalize text-slate-200">
                        {tx.type.replace('_', ' ')}
                      </td>
                      <td className="py-2.5 px-4 text-slate-400">{tx.reference}</td>
                      <td
                        className={`py-2.5 px-4 text-right font-semibold ${
                          isCredit ? 'text-emerald-400' : 'text-slate-200'
                        }`}
                      >
                        {isCredit ? '+' : ''}
                        {formatCurrency(tx.amount)}
                      </td>
                      <td className="py-2.5 px-4 font-sans">
                        <Badge
                          variant={
                            tx.status === 'completed'
                              ? 'success'
                              : tx.status === 'pending'
                              ? 'warning'
                              : 'danger'
                          }
                          size="sm"
                        >
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-4 font-sans text-[11px] text-slate-400">
                        {formatRelativeTime(tx.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
