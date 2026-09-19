import React, { useState } from 'react';
import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ChallengeBar } from '../components/navigation/ChallengeBar';
import { Navbar } from '../components/navigation/Navbar';
import { AiAssistantDrawer } from '../components/ai-assistant/AiAssistantDrawer';
import {
  ShieldAlert,
  Users,
  FileCheck2,
  ArrowDownToLine,
  ArrowUpFromLine,
  Activity,
  LifeBuoy,
  Sliders,
  ScrollText,
  Lock,
  ArrowLeft,
  LayoutDashboard
} from 'lucide-react';
import { Button } from '../components/common/Button';

export const AdminLayout: React.FC = () => {
  const { role, user, toggleRole } = useAuth();
  const [aiAssistantOpen, setAiAssistantOpen] = useState(false);
  const navigate = useNavigate();

  const adminNavItems = [
    { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/admin/users', label: 'User Review', icon: Users },
    { to: '/admin/verification', label: 'KYC Verification', icon: FileCheck2 },
    { to: '/admin/deposits', label: 'Deposit Review (Case 2)', icon: ArrowDownToLine },
    { to: '/admin/withdrawals', label: 'Withdrawal Review', icon: ArrowUpFromLine },
    { to: '/admin/trades', label: 'Trade Activity', icon: Activity },
    { to: '/admin/support', label: 'Support Queue', icon: LifeBuoy },
    { to: '/admin/assets', label: 'Market Control', icon: Sliders },
    { to: '/admin/audit-logs', label: 'Audit Logs (Case 3)', icon: ScrollText },
  ];

  // RBAC Permission Check
  if (role !== 'admin') {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <ChallengeBar />
        <Navbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />
        <div className="flex-1 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-slate-900 border border-rose-500/40 rounded-2xl p-6 text-center space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-400">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-100">403 — Restricted Operation</h2>
              <p className="text-xs text-slate-400">
                You are currently signed in as <strong>{user?.email}</strong> with role <strong>USER</strong>.
                Administrative controls require elevated permissions.
              </p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row gap-2 justify-center">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate('/')}
                leftIcon={<ArrowLeft className="w-4 h-4" />}
              >
                Back to Trading Desk
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={toggleRole}
                leftIcon={<ShieldAlert className="w-4 h-4" />}
              >
                Switch to Admin Role
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      <ChallengeBar />
      <Navbar onOpenAiAssistant={() => setAiAssistantOpen(true)} />

      {/* Admin Top Operator Banner */}
      <div className="bg-indigo-950/70 border-b border-indigo-500/30 px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-indigo-200">
            <ShieldAlert className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>
              <strong>SUPERVISOR CONSOLE:</strong> Human reviewer decisions are recorded in the audit trail.
            </span>
          </div>
          <Link
            to="/"
            className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 cursor-pointer"
          >
            <span>Return to User App</span> →
          </Link>
        </div>
      </div>

      {/* Main Admin Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto pb-8">
        {/* Admin Navigation Sidebar */}
        <aside aria-label="Admin Navigation" className="w-64 shrink-0 bg-slate-950/60 border-r border-slate-800/80 p-3 hidden md:flex flex-col text-xs">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-indigo-400">
            Operations & Compliance
          </div>
          <nav className="space-y-1 mt-1 flex-1">
            {adminNavItems.map(item => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg transition-colors font-medium cursor-pointer ${
                      isActive
                        ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/35 font-semibold'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        {/* Admin Page View */}
        <main className="flex-1 min-w-0 p-3.5 sm:p-6 overflow-y-auto">
          {/* Mobile Admin Nav Strip */}
          <div className="md:hidden mb-4 overflow-x-auto pb-2 flex gap-1.5 scrollbar-none">
            {adminNavItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  `shrink-0 text-xs px-3 py-1.5 rounded-lg border transition ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : 'bg-slate-900 text-slate-300 border-slate-800'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <Outlet />
        </main>
      </div>

      <AiAssistantDrawer
        isOpen={aiAssistantOpen}
        onClose={() => setAiAssistantOpen(false)}
      />
    </div>
  );
};
