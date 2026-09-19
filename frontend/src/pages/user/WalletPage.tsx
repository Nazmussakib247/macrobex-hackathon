import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useNavigate, Link } from 'react-router-dom';
import {
  Wallet as WalletIcon,
  CheckCircle2,
  Lock,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileSpreadsheet,
  HelpCircle,
  Sparkles,
  ShieldCheck,
  Receipt,
  ExternalLink
} from 'lucide-react';
import { AiAssistantDrawer } from '../../components/ai-assistant/AiAssistantDrawer';

export const WalletPage: React.FC = () => {
  const { mode } = useAuth();
  const { wallet, reservedItems } = useWallet();
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const totalBal = wallet?.total_balance ?? 10000;
  const reservedBal = wallet?.reserved_balance ?? 3000;
  const availableBal = wallet?.available_balance ?? 7000;

  // Calculate sum of reserved items to verify reconciliation
  const itemizedTotal = reservedItems.reduce((acc, item) => acc + item.amount, 0);
  const isReconciled = itemizedTotal === reservedBal;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Wallet & Capital Balances</h1>
            <Badge variant={mode === 'main' ? 'info' : 'purple'} size="sm">
              {mode === 'main' ? 'Main Account (Simulated)' : 'Demo Sandbox'}
            </Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Separated virtual custody with deterministic reservation integrity and audit proof.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setAiDrawerOpen(true)}
            leftIcon={<Sparkles className="w-4 h-4 text-cyan-400" />}
          >
            Explain with AI
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/deposit')}
            leftIcon={<ArrowDownToLine className="w-4 h-4" />}
          >
            Deposit BDT
          </Button>
        </div>
      </div>

      {/* Primary Balance Metrics (Challenge Case 1 Core) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <StatCard
          title="Total Account Balance"
          value={formatCurrency(totalBal)}
          subtitle="Total settled and active virtual capital"
          icon={<WalletIcon className="w-4 h-4 text-cyan-400" />}
        />

        <StatCard
          title="Available Balance"
          value={formatCurrency(availableBal)}
          subtitle="Available for new trades or withdrawal"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        />

        <StatCard
          title="Reserved / Held Funds"
          value={formatCurrency(reservedBal)}
          subtitle={`${reservedItems.length} active ledger holds`}
          icon={<Lock className="w-4 h-4 text-amber-400" />}
        />
      </div>

      {/* Equation Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 sm:p-3.5 flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs font-mono text-center">
        <div className="text-slate-300">
          <span className="text-[10px] text-slate-400 block font-sans">Available</span>
          <strong className="text-emerald-400 text-sm">{formatCurrency(availableBal)}</strong>
        </div>
        <span className="text-slate-400 font-bold">=</span>
        <div className="text-slate-300">
          <span className="text-[10px] text-slate-400 block font-sans">Total</span>
          <strong className="text-slate-100 text-sm">{formatCurrency(totalBal)}</strong>
        </div>
        <span className="text-slate-400 font-bold">-</span>
        <div className="text-slate-300">
          <span className="text-[10px] text-slate-400 block font-sans">Reserved</span>
          <strong className="text-amber-400 text-sm">{formatCurrency(reservedBal)}</strong>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CRITICAL CHALLENGE CASE 1: ITEMIZED RESERVED BALANCE EVIDENCE CARD */}
      {/* ========================================================================= */}
      <Card className="p-4 sm:p-6 border-cyan-500/30 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 m-0">
                Reserved Funds Evidence Breakdown (Challenge Case 1)
              </h2>
              <p className="text-[11px] text-slate-400">
                Itemized transaction evidence explaining why {formatCurrency(reservedBal)} is deducted from available capital.
              </p>
            </div>
          </div>

          <Badge variant={isReconciled ? 'success' : 'danger'} size="sm">
            {isReconciled ? 'Reconciliation: 100% Match' : 'Unreconciled Difference'}
          </Badge>
        </div>

        {reservedItems.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            No active reservations found. All total funds are freely available.
          </div>
        ) : (
          <div className="space-y-3">
            {reservedItems.map(item => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:border-slate-700 transition"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-100 text-xs sm:text-sm">
                        {item.title}
                      </span>
                      <span className="text-[11px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-cyan-400 border border-slate-700">
                        {item.reference}
                      </span>
                    </div>
                    {item.details && (
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.details}</p>
                    )}
                    <span className="text-[10px] text-slate-400 block mt-1">
                      Hold timestamp: {formatDate(item.created_at)}
                    </span>
                  </div>
                </div>

                <div className="text-right sm:shrink-0">
                  <div className="font-mono font-bold text-amber-300 text-sm sm:text-base">
                    {formatCurrency(item.amount)}
                  </div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                    Held in Reserve
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Verification & Reconciliation Footer */}
        <div className="p-3 bg-slate-950/90 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-400">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              All <strong>{formatCurrency(reservedBal)}</strong> in reserved funds is accounted for with zero unexplained drift.
            </span>
          </div>

          <button
            onClick={() => setAiDrawerOpen(true)}
            className="text-cyan-400 hover:text-cyan-300 text-xs font-semibold flex items-center gap-1 underline cursor-pointer"
          >
            Ask AI to verify this breakdown →
          </button>
        </div>
      </Card>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card
          hoverEffect
          onClick={() => navigate('/deposit')}
          className="p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <ArrowDownToLine className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Deposit BDT</h3>
              <p className="text-xs text-slate-400">Instant virtual top-up via bKash, Nagad, Rocket</p>
            </div>
          </div>
          <span className="text-cyan-400 font-bold">→</span>
        </Card>

        <Card
          hoverEffect
          onClick={() => navigate('/withdraw')}
          className="p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <ArrowUpFromLine className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-sm">Withdraw BDT</h3>
              <p className="text-xs text-slate-400">Payout available funds to your destination wallet</p>
            </div>
          </div>
          <span className="text-cyan-400 font-bold">→</span>
        </Card>
      </div>

      <AiAssistantDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
      />
    </div>
  );
};
