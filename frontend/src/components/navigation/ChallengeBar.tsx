import React, { useState } from 'react';
import { useChallenge } from '../../context/ChallengeContext';
import { useAuth } from '../../context/AuthContext';
import { useMarket } from '../../context/MarketContext';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  Radio,
  UserCheck
} from 'lucide-react';

export const ChallengeBar: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [testResult, setTestResult] = useState<string | null>(null);
  const {
    loadCase1,
    loadCase2,
    loadCase3,
    isAiOffline,
    toggleAiOffline,
    testDuplicateDepositApproval,
    resetPlatformState
  } = useChallenge();
  const { role, mode, setMode, toggleRole } = useAuth();
  const { marketStatus, toggleStaleFeed } = useMarket();
  const navigate = useNavigate();

  const handleCase1 = async () => {
    await loadCase1();
    navigate('/wallet');
  };

  const handleCase2 = async () => {
    await loadCase2();
    navigate('/admin/deposits');
  };

  const handleCase3 = async () => {
    await loadCase3();
    navigate('/trade');
  };

  const handleDuplicateTest = async () => {
    const res = await testDuplicateDepositApproval();
    setTestResult(res.message);
    setTimeout(() => setTestResult(null), 6000);
  };

  const handleRoleSwitch = async () => {
    const nextRole = await toggleRole();
    navigate(nextRole === 'admin' ? '/admin' : '/');
  };

  return (
    <aside aria-label="Evaluator Toolbar" className="bg-slate-900 border-b border-cyan-500/30 text-xs shadow-lg sticky top-0 z-40 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-1.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span className="font-semibold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Challenge Evaluator Toolbar
          </span>
          <span className="hidden md:inline-block text-slate-400">|</span>
          <span className="hidden md:inline-block text-slate-300">
            Current: <strong className="text-white">{role.toUpperCase()}</strong> ({mode.toUpperCase()} Account)
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-slate-400 hover:text-white flex items-center gap-1 py-0.5 px-2 rounded bg-slate-800/80 cursor-pointer"
          >
            {isExpanded ? 'Hide Controls' : 'Show Controls'}
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="max-w-7xl mx-auto px-3 sm:px-4 pb-2 pt-1 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Quick Scenario Buttons */}
          <div className="flex items-center gap-1">
            <span className="text-slate-400 font-medium mr-1 text-[11px]">SCENARIOS:</span>

            <button
              onClick={handleCase1}
              title="Case 1: Total 10,000 vs Available 7,000 (3,000 Reserved Breakdown)"
              className="bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/40 rounded px-2.5 py-1 font-medium transition cursor-pointer"
            >
              Case 1: Balance Breakdown
            </button>

            <button
              onClick={handleCase2}
              title="Case 2: Duplicate Payment Ref BKASH-99482X & Mismatch Review"
              className="bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/40 rounded px-2.5 py-1 font-medium transition cursor-pointer"
            >
              Case 2: Duplicate Ref Review
            </button>

            <button
              onClick={handleCase3}
              title="Case 3: Stale Feed, Pending Withdrawal & Idempotency"
              className="bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 border border-purple-500/40 rounded px-2.5 py-1 font-medium transition cursor-pointer"
            >
              Case 3: Multi-Failures
            </button>
          </div>

          <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

          {/* Quick Toggles */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={handleDuplicateTest}
              title="Attempts to double-approve deposit DEP-098 to prove idempotency blocks second balance credit"
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded px-2 py-1 flex items-center gap-1 cursor-pointer"
            >
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              Test Duplicate Approval
            </button>

            <button
              onClick={() => toggleStaleFeed()}
              className={`rounded px-2 py-1 flex items-center gap-1 border transition cursor-pointer ${
                marketStatus.status === 'stale'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <Radio className="w-3 h-3 text-amber-400" />
              {marketStatus.status === 'stale' ? 'Feed: STALE (Click to Fix)' : 'Simulate Stale Feed'}
            </button>

            <button
              onClick={toggleAiOffline}
              className={`rounded px-2 py-1 flex items-center gap-1 border transition cursor-pointer ${
                isAiOffline
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <AlertTriangle className="w-3 h-3 text-rose-400" />
              {isAiOffline ? 'AI: OFFLINE (Click to Restore)' : 'Simulate AI Failure'}
            </button>

            <button
              onClick={() => setMode(mode === 'main' ? 'demo' : 'main')}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded px-2 py-1 cursor-pointer"
            >
              Mode: <span className="text-cyan-400 font-bold">{mode.toUpperCase()}</span>
            </button>

            <button
              onClick={handleRoleSwitch}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded px-2 py-1 flex items-center gap-1 cursor-pointer"
            >
              <UserCheck className="w-3 h-3 text-indigo-400" />
              Switch to: <span className="text-indigo-300 font-semibold">{role === 'admin' ? 'Trader' : 'Admin'}</span>
            </button>

            <button
              onClick={resetPlatformState}
              title="Reset all balances and scenarios to initial baseline"
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 cursor-pointer ml-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Test feedback banner */}
      {testResult && (
        <div className="bg-emerald-950/90 border-t border-emerald-500/50 px-4 py-1.5 text-emerald-300 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{testResult}</span>
        </div>
      )}
    </aside>
  );
};
