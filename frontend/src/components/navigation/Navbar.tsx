import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useMarket } from '../../context/MarketContext';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Bell,
  Bot,
  User,
  Shield,
  Activity,
  LogOut,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';

interface NavbarProps {
  onOpenAiAssistant: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAiAssistant }) => {
  const { user, role, mode, setMode, logout } = useAuth();
  const { marketStatus } = useMarket();
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <header className="sticky top-0 z-30 bg-slate-950/90 border-b border-slate-800/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        {/* Left: Branding & Portal Badge */}
        <div className="flex items-center gap-3">
          <Link to={isAdminRoute ? '/admin' : '/'} className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center font-black text-slate-950 text-base shadow-sm">
              M
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-100 tracking-tight text-sm sm:text-base group-hover:text-cyan-400 transition-colors">
                  MacroBex
                </span>
                {isAdminRoute && (
                  <span className="text-[10px] bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-1.5 py-0.2 rounded font-bold uppercase">
                    Admin
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide -mt-0.5 hidden sm:block">
                Smart Mobile Trading
              </p>
            </div>
          </Link>

          {/* Account Mode Switcher Pill */}
          {!isAdminRoute && (
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5 ml-2">
              <button
                onClick={() => setMode('main')}
                className={`px-2 sm:px-2.5 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${
                  mode === 'main'
                    ? 'bg-cyan-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Main Sim
              </button>
              <button
                onClick={() => setMode('demo')}
                className={`px-2 sm:px-2.5 py-1 text-xs font-semibold rounded-md transition cursor-pointer ${
                  mode === 'demo'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Demo 100k
              </button>
            </div>
          )}
        </div>

        {/* Center: Market Status Indicator (Important for Case 3) */}
        <div className="hidden lg:flex items-center gap-2">
          {marketStatus.status === 'healthy' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>Simulated Feed: Healthy</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-semibold animate-pulse">
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              <span>MARKET FEED DELAYED (STALE DATA)</span>
            </div>
          )}
        </div>

        {/* Right: Action Buttons & User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* AI Assistant Drawer Trigger */}
          <button
            onClick={onOpenAiAssistant}
            title="Ask AI Assistant (Evidence-Grounded Q&A)"
            className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 hover:from-cyan-500/25 hover:to-indigo-500/25 border border-cyan-500/30 text-cyan-300 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition shadow-sm"
          >
            <Bot className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">Ask AI</span>
          </button>

          {/* Notifications */}
          <Link
            to="/notifications"
            className="relative p-2 text-slate-400 hover:text-slate-100 rounded-lg hover:bg-slate-800/80 transition"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-cyan-400 rounded-full" />
          </Link>

          {/* Switcher between Admin and Trader App */}
          {role === 'admin' && (
            <Link
              to={isAdminRoute ? '/' : '/admin'}
              className="hidden sm:flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-indigo-500/40 text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 transition"
            >
              <Shield className="w-3.5 h-3.5 text-indigo-400" />
              <span>{isAdminRoute ? 'Trader App' : 'Admin Portal'}</span>
            </Link>
          )}

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-800/80 text-slate-300 hover:text-white cursor-pointer transition"
            >
              <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 font-semibold text-xs">
                {user?.full_name ? user.full_name.charAt(0) : 'U'}
              </div>
              <span className="text-xs font-medium hidden md:inline-block max-w-[100px] truncate text-slate-200">
                {user?.full_name || 'Account'}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {profileOpen && (
              <div
                className="absolute right-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-xl shadow-xl py-1.5 z-50 text-xs"
                onClick={() => setProfileOpen(false)}
              >
                <div className="px-3.5 py-2 border-b border-slate-800">
                  <p className="font-semibold text-slate-100 truncate">{user?.full_name}</p>
                  <p className="text-slate-400 text-[11px] truncate">{user?.email}</p>
                  <div className="mt-1 flex items-center gap-1.5">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 uppercase font-mono">
                      {user?.role}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 uppercase font-mono">
                      {user?.verification_status}
                    </span>
                  </div>
                </div>

                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-3.5 py-2 text-slate-300 hover:text-white hover:bg-slate-800/80 transition"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Profile & Security</span>
                </Link>

                <Link
                  to="/verification"
                  className="flex items-center gap-2 px-3.5 py-2 text-slate-300 hover:text-white hover:bg-slate-800/80 transition"
                >
                  <Shield className="w-3.5 h-3.5 text-slate-400" />
                  <span>Verification Status</span>
                </Link>

                <Link
                  to="/support"
                  className="flex items-center gap-2 px-3.5 py-2 text-slate-300 hover:text-white hover:bg-slate-800/80 transition"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
                  <span>Support Tickets</span>
                </Link>

                {role === 'admin' && (
                  <Link
                    to={isAdminRoute ? '/' : '/admin'}
                    className="flex items-center gap-2 px-3.5 py-2 text-indigo-300 hover:text-white hover:bg-indigo-950/40 transition border-t border-slate-800"
                  >
                    <Shield className="w-3.5 h-3.5 text-indigo-400" />
                    <span>{isAdminRoute ? 'Go to Trader App' : 'Go to Admin Portal'}</span>
                  </Link>
                )}

                <button
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 transition border-t border-slate-800 text-left cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
