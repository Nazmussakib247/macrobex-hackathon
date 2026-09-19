import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Alert } from '../../components/common/Alert';
import { formatDate } from '../../lib/utils';
import {
  User,
  Shield,
  Key,
  Smartphone,
  LogOut,
  CheckCircle2,
  Lock,
  Layers
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ProfilePage: React.FC = () => {
  const { user, mode, setMode, logout } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '+880 1711-001122');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Account Profile & Security</h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage your trading identity, account tier, and switch between simulated workspaces.
        </p>
      </div>

      {savedSuccess && (
        <Alert type="success" title="Profile Updated">
          Your account details have been saved successfully.
        </Alert>
      )}

      {/* Account Overview Header */}
      <Card className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-slate-950 font-black text-2xl">
            {user?.full_name ? user.full_name.charAt(0) : 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100 m-0">{user?.full_name}</h2>
              <Badge variant="success" size="sm">{user?.account_status || 'active'}</Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Member since: {user?.created_at ? formatDate(user.created_at) : 'Aug 15, 2026'}
            </p>
          </div>
        </div>

        <Badge variant={user?.verification_status === 'approved' ? 'success' : 'warning'} size="md">
          KYC {user?.verification_status}
        </Badge>
      </Card>

      {/* Account Mode Switcher (Demonstrating Demo vs Main Separation) */}
      <Card className="p-5 space-y-3 border-cyan-500/30">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-cyan-400" />
          <h3 className="font-bold text-slate-100 text-sm">Active Trading Workspace</h3>
        </div>
        <p className="text-xs text-slate-400">
          MacroBex keeps practice demo balances strictly isolated from your main simulated trading ledger.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            onClick={() => setMode('main')}
            className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
              mode === 'main'
                ? 'border-cyan-500 bg-cyan-500/10 text-white shadow-md'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-100">Main Account</span>
              {mode === 'main' && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Virtual BDT with reserved holds, deposit review & withdrawal verification.
            </p>
          </button>

          <button
            onClick={() => setMode('demo')}
            className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
              mode === 'demo'
                ? 'border-purple-500 bg-purple-500/15 text-white shadow-md'
                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-xs text-slate-100">Practice Demo Account</span>
              {mode === 'demo' && <CheckCircle2 className="w-4 h-4 text-purple-400" />}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              100,000 BDT virtual sandbox to practice execution without risk.
            </p>
          </button>
        </div>
      </Card>

      {/* Edit Profile Form */}
      <Card className="p-5 space-y-4">
        <h3 className="font-bold text-slate-100 text-sm">Personal Information</h3>
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Full Legal Name"
            type="text"
            value={fullName}
            onChange={e => setFullName(e.target.value)}
          />

          <Input
            label="Registered Email (Immutable)"
            type="email"
            value={user?.email || ''}
            disabled
          />

          <Input
            label="Phone Number"
            type="text"
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Card>

      {/* Sign Out Action */}
      <div className="pt-2 flex justify-center">
        <Button
          variant="danger"
          size="sm"
          onClick={() => {
            logout();
            navigate('/login');
          }}
          leftIcon={<LogOut className="w-4 h-4" />}
        >
          Sign Out of MacroBex
        </Button>
      </div>
    </div>
  );
};
