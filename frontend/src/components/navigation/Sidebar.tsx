import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  ArrowLeftRight,
  History,
  Wallet,
  ReceiptText,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileCheck2,
  LifeBuoy,
  Bell,
  User,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { role, mode } = useAuth();

  const tradingLinks = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/markets', label: 'Markets & Assets', icon: TrendingUp },
    { to: '/trade', label: 'Execute Trade', icon: ArrowLeftRight },
    { to: '/trades/active', label: 'Active Positions', icon: Zap },
    { to: '/trades/history', label: 'Trade History', icon: History },
  ];

  const walletLinks = [
    { to: '/wallet', label: 'Wallet & Balances', icon: Wallet },
    { to: '/transactions', label: 'Transaction Ledger', icon: ReceiptText },
    { to: '/deposit', label: 'Deposit BDT', icon: ArrowDownToLine },
    { to: '/withdraw', label: 'Withdraw BDT', icon: ArrowUpFromLine },
  ];

  const accountLinks = [
    { to: '/verification', label: 'Identity Verification', icon: FileCheck2 },
    { to: '/support', label: 'Support Tickets', icon: LifeBuoy },
    { to: '/notifications', label: 'Notifications', icon: Bell },
    { to: '/profile', label: 'Account Profile', icon: User },
  ];

  return (
    <aside aria-label="Desktop Navigation" className="hidden md:flex flex-col w-60 shrink-0 bg-slate-950/70 border-r border-slate-800/80 min-h-[calc(100vh-3.5rem)] p-3 text-xs">
      {/* Account Badge Card */}
      <div className="mb-4 p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
            Active Workspace
          </span>
          <span className="font-semibold text-slate-200">
            {mode === 'main' ? 'Main Simulated BDT' : 'Demo 100k Virtual'}
          </span>
        </div>
        <div
          className={`h-2.5 w-2.5 rounded-full ${
            mode === 'main' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]' : 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.6)]'
          }`}
        />
      </div>

      {/* Navigation Sections */}
      <div className="space-y-4 flex-1">
        <div>
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Trading Desk
          </div>
          <div className="space-y-0.5 mt-1">
            {tradingLinks.map(l => {
              const Icon = l.icon;
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.exact}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors font-medium cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{l.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        <div>
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Funds & Ledger
          </div>
          <div className="space-y-0.5 mt-1">
            {walletLinks.map(l => {
              const Icon = l.icon;
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors font-medium cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{l.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        <div>
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Account & Support
          </div>
          <div className="space-y-0.5 mt-1">
            {accountLinks.map(l => {
              const Icon = l.icon;
              return (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors font-medium cursor-pointer ${
                      isActive
                        ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/25'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/60'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{l.label}</span>
                </NavLink>
              );
            })}
          </div>
        </div>

        {role === 'admin' && (
          <div className="pt-2 border-t border-slate-800/80">
            <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-400 flex items-center justify-between">
              <span>Supervisor</span>
              <ShieldCheck className="w-3 h-3" />
            </div>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors font-semibold cursor-pointer ${
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                    : 'text-indigo-300 hover:text-white hover:bg-indigo-950/30'
                }`
              }
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Admin Management</span>
            </NavLink>
          </div>
        )}
      </div>

      {/* Safety Notice */}
      <div className="mt-4 p-2 rounded-lg bg-slate-900/50 border border-slate-800 text-[10px] text-slate-400 leading-tight">
        Simulated Environment. No real-money settlement or broker execution.
      </div>
    </aside>
  );
};
