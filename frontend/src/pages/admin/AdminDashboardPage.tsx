import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { StatCard } from '../../components/common/StatCard';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  ArrowDownToLine,
  ArrowUpFromLine,
  FileCheck2,
  Activity,
  ScrollText,
  AlertTriangle,
  ShieldCheck,
  Radio,
  ChevronRight
} from 'lucide-react';
import { Deposit, VerificationSubmission, AuditLog, Profile } from '../../types';

export const AdminDashboardPage: React.FC = () => {
  const [users, setUsers] = useState<Profile[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [verifications, setVerifications] = useState<VerificationSubmission[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = async () => {
      const [u, d, v, a] = await Promise.all([
        api.admin.users(),
        api.admin.deposits(),
        api.admin.verifications(),
        api.admin.auditLogs(),
      ]);
      setUsers(u);
      setDeposits(d);
      setVerifications(v);
      setAuditLogs(a);
    };
    loadData();
  }, []);

  const pendingDeposits = deposits.filter(d => d.status === 'pending');
  const duplicateDeposits = pendingDeposits.filter(d => d.is_duplicate_reference);
  const pendingKYC = verifications.filter(v => v.status === 'pending');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Operations Supervisor Dashboard</h1>
          <p className="text-xs text-slate-400 mt-1">
            System overview, compliance queues, and real-time operational reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="purple" size="md">HUMAN REVIEW AUTHORITY</Badge>
        </div>
      </div>

      {/* Challenge Case 2 Alert Banner if duplicate references are pending */}
      {duplicateDeposits.length > 0 && (
        <div className="bg-amber-500/15 border border-amber-500/40 rounded-xl p-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 text-xs">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-amber-300">
                Challenge Case 2: Duplicate Payment Reference Alert!
              </h2>
              <p className="text-slate-200 mt-0.5">
                <strong>{duplicateDeposits.length} deposit requests</strong> share duplicate payment reference{' '}
                <code className="font-mono text-cyan-300">BKASH-99482X</code> with blurred evidence and amount mismatch.
                Review is required before any financial credit.
              </p>
            </div>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => navigate('/admin/deposits')}
            className="shrink-0"
          >
            Review Case 2 →
          </Button>
        </div>
      )}

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Total Registered Traders"
          value={users.length.toString()}
          subtitle="Simulated user profiles"
          icon={<Users className="w-4 h-4 text-cyan-400" />}
          onClick={() => navigate('/admin/users')}
          actionText="Review Users"
        />

        <StatCard
          title="Pending Deposits"
          value={pendingDeposits.length.toString()}
          subtitle={`${duplicateDeposits.length} duplicate ref flagged`}
          icon={<ArrowDownToLine className="w-4 h-4 text-amber-400" />}
          onClick={() => navigate('/admin/deposits')}
          actionText="Inspect Queue"
        />

        <StatCard
          title="Pending Identity KYC"
          value={pendingKYC.length.toString()}
          subtitle="Verification queue"
          icon={<FileCheck2 className="w-4 h-4 text-purple-400" />}
          onClick={() => navigate('/admin/verification')}
          actionText="Inspect KYC"
        />

        <StatCard
          title="Audit Trail Records"
          value={auditLogs.length.toString()}
          subtitle="Traceable incident log"
          icon={<ScrollText className="w-4 h-4 text-emerald-400" />}
          onClick={() => navigate('/admin/audit-logs')}
          actionText="Audit Ledger"
        />
      </div>

      {/* Operational Actions Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card
          hoverEffect
          onClick={() => navigate('/admin/deposits')}
          className="p-4 space-y-2 border-amber-500/30"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-100 text-sm">Deposit Reviews</span>
            <Badge variant="warning" size="sm">{pendingDeposits.length} Action Needed</Badge>
          </div>
          <p className="text-xs text-slate-400">
            Compare vouchers, check duplicate payment references, and approve/reject with idempotency protection.
          </p>
        </Card>

        <Card
          hoverEffect
          onClick={() => navigate('/admin/verification')}
          className="p-4 space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-100 text-sm">Identity KYC Reviews</span>
            <Badge variant="info" size="sm">{pendingKYC.length} Pending</Badge>
          </div>
          <p className="text-xs text-slate-400">
            Side-by-side synthetic National ID / Passport inspection with reviewer notes.
          </p>
        </Card>

        <Card
          hoverEffect
          onClick={() => navigate('/admin/audit-logs')}
          className="p-4 space-y-2"
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-100 text-sm">System Audit Trail</span>
            <Badge variant="success" size="sm">Active</Badge>
          </div>
          <p className="text-xs text-slate-400">
            Chronological reconstruction of financial events, state mutations, and operator decisions (Case 3).
          </p>
        </Card>
      </div>

      {/* Recent Operational Audit Logs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-cyan-400" />
            <h2 className="text-sm font-semibold text-slate-100 m-0">Recent System Events</h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/admin/audit-logs')}
          >
            All Audit Records →
          </Button>
        </div>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-4">Event ID</th>
                  <th className="py-2.5 px-4">Action</th>
                  <th className="py-2.5 px-4">Actor</th>
                  <th className="py-2.5 px-4">Target</th>
                  <th className="py-2.5 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {auditLogs.slice(0, 5).map(log => (
                  <tr key={log.id} className="hover:bg-slate-850/60">
                    <td className="py-2.5 px-4 text-slate-400">{log.id}</td>
                    <td className="py-2.5 px-4 font-sans font-semibold text-cyan-400">
                      {log.action}
                    </td>
                    <td className="py-2.5 px-4 text-slate-300 font-sans">{log.actor_email || log.actor_id}</td>
                    <td className="py-2.5 px-4 text-slate-400 font-sans">
                      {log.entity_type} #{log.entity_id}
                    </td>
                    <td className="py-2.5 px-4 font-sans text-slate-400 text-[11px]">
                      {formatDate(log.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
