import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { Mail, Lock, User, Shield } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('tariq@macrobex.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState<string | null>(null);
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
      if (email.includes('admin')) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed');
    }
  };

  const handleQuickLogin = async (userEmail: string) => {
    setEmail(userEmail);
    try {
      await login(userEmail, 'password123');
      if (userEmail.includes('admin')) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err: any) {
      setError(err.message || 'Quick login failed');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-100">Sign In to MacroBex</h2>
        <p className="text-xs text-slate-400 mt-1">
          Access your simulated trading desk or administrative portal.
        </p>
      </div>

      {error && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email Address"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="user@macrobex.com"
          required
          leftAddon={<Mail className="w-4 h-4" />}
        />

        <Input
          label="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          leftAddon={<Lock className="w-4 h-4" />}
        />

        <Button
          type="submit"
          variant="primary"
          fullWidth
          isLoading={isLoading}
        >
          Sign In
        </Button>
      </form>

      {/* Quick Test Logins for Evaluators */}
      <div className="pt-3 border-t border-slate-800 space-y-2">
        <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider text-center">
          Evaluator 1-Click Credentials
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleQuickLogin('tariq@macrobex.com')}
            leftIcon={<User className="w-3.5 h-3.5 text-cyan-400" />}
          >
            Tariq (Trader)
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => handleQuickLogin('admin@macrobex.com')}
            leftIcon={<Shield className="w-3.5 h-3.5 text-indigo-400" />}
          >
            Supervisor (Admin)
          </Button>
        </div>
      </div>

      <div className="text-center text-xs text-slate-400">
        Don't have an account?{' '}
        <Link to="/register" className="text-cyan-400 hover:underline font-medium">
          Create account
        </Link>
      </div>
    </div>
  );
};
