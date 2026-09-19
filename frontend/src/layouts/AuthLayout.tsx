import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ChallengeBar } from '../components/navigation/ChallengeBar';
import { Shield, Sparkles } from 'lucide-react';

export const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased">
      <ChallengeBar />

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-6">
          {/* Brand Header */}
          <div className="text-center space-y-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center font-black text-slate-950 text-xl shadow-lg">
                M
              </div>
              <span className="text-2xl font-bold tracking-tight text-white">MacroBex</span>
            </Link>
            <p className="text-xs text-slate-400">
              Smart Mobile Trading Platform — Northern University Hackathon
            </p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-2xl backdrop-blur-md">
            <Outlet />
          </div>

          {/* Safe Simulation Badge */}
          <div className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <Shield className="w-3.5 h-3.5 text-cyan-400" />
            <span>Virtual Environment. Simulated Market & Funds.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
