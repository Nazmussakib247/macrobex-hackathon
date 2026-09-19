import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  ArrowLeftRight,
  Wallet as WalletIcon,
  Menu,
  X,
  History,
  FileCheck2,
  LifeBuoy,
  Bell,
  User,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const BottomNav: React.FC = () => {
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const { role } = useAuth();

  const navItems = [
    { to: '/', label: 'Home', icon: LayoutDashboard, exact: true },
    { to: '/markets', label: 'Markets', icon: TrendingUp },
    { to: '/trade', label: 'Trade', icon: ArrowLeftRight },
    { to: '/wallet', label: 'Wallet', icon: WalletIcon },
  ];

  return (
    <>
      {/* Mobile Drawer for More Items */}
      {moreMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMoreMenuOpen(false)}
          />

          <div className="relative bg-slate-900 border-t border-slate-800 rounded-t-2xl p-4 shadow-2xl z-10 max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="font-semibold text-slate-100 text-sm">Navigation & Tools</span>
              <button
                onClick={() => setMoreMenuOpen(false)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 py-4">
              <NavLink
                to="/trades/active"
                onClick={() => setMoreMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 text-center gap-1.5"
              >
                <ArrowLeftRight className="w-5 h-5 text-cyan-400" />
                <span className="text-[11px] font-medium">Active Trades</span>
              </NavLink>

              <NavLink
                to="/trades/history"
                onClick={() => setMoreMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 text-center gap-1.5"
              >
                <History className="w-5 h-5 text-indigo-400" />
                <span className="text-[11px] font-medium">Trade History</span>
              </NavLink>

              <NavLink
                to="/transactions"
                onClick={() => setMoreMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 text-center gap-1.5"
              >
                <WalletIcon className="w-5 h-5 text-emerald-400" />
                <span className="text-[11px] font-medium">Transactions</span>
              </NavLink>

              <NavLink
                to="/verification"
                onClick={() => setMoreMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 text-center gap-1.5"
              >
                <FileCheck2 className="w-5 h-5 text-amber-400" />
                <span className="text-[11px] font-medium">Verification</span>
              </NavLink>

              <NavLink
                to="/support"
                onClick={() => setMoreMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 text-center gap-1.5"
              >
                <LifeBuoy className="w-5 h-5 text-cyan-400" />
                <span className="text-[11px] font-medium">Support</span>
              </NavLink>

              <NavLink
                to="/notifications"
                onClick={() => setMoreMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 text-center gap-1.5"
              >
                <Bell className="w-5 h-5 text-rose-400" />
                <span className="text-[11px] font-medium">Notifications</span>
              </NavLink>

              <NavLink
                to="/profile"
                onClick={() => setMoreMenuOpen(false)}
                className="flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-slate-300 hover:text-cyan-400 hover:border-cyan-500/30 text-center gap-1.5"
              >
                <User className="w-5 h-5 text-purple-400" />
                <span className="text-[11px] font-medium">Profile</span>
              </NavLink>

              {role === 'admin' && (
                <NavLink
                  to="/admin"
                  onClick={() => setMoreMenuOpen(false)}
                  className="flex flex-col items-center justify-center p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/30 text-indigo-300 hover:text-white text-center gap-1.5 col-span-2"
                >
                  <ShieldAlert className="w-5 h-5 text-indigo-400" />
                  <span className="text-[11px] font-semibold">Admin Portal</span>
                </NavLink>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Bottom Sticky Bar */}
      <nav aria-label="Mobile Navigation" className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-slate-950/95 border-t border-slate-800 backdrop-blur-lg pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-14 items-center">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center h-full gap-1 transition-colors cursor-pointer ${
                    isActive ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] tracking-tight">{item.label}</span>
              </NavLink>
            );
          })}

          <button
            onClick={() => setMoreMenuOpen(true)}
            className="flex flex-col items-center justify-center h-full gap-1 text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
            <span className="text-[10px] tracking-tight">More</span>
          </button>
        </div>
      </nav>
    </>
  );
};
