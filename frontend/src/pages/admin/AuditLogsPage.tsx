import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { AuditLog } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatDate } from '../../lib/utils';
import {
  ScrollText,
  Filter,
  Eye,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Search,
  ArrowRight
} from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filterRole, setFilterRole] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const fetchLogs = async () => {
    const data = await api.admin.auditLogs();
    setLogs(data);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter(l => {
    const matchesRole = filterRole === 'all' || l.actor_role === filterRole;
    const matchesSearch =
      searchTerm === '' ||
      l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.entity_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.entity_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (l.actor_email && l.actor_email.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">
            Audit Ledger & Incident Reconstruction
          </h1>
          <Badge variant="purple" size="sm">Case 3 Compliance</Badge>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Cryptographic mutation records with before/after state diffs to allow operators to reconstruct incidents.
        </p>
      </div>

      {/* Challenge Case 3 Info Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-300 flex items-start gap-3">
        <Sparkles className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-cyan-300 block mb-0.5">
            Challenge Case 3: Complete Operational Incident Traceability
          </strong>
          When multiple exceptional events occur (e.g. repeated deposit approvals, pending withdrawals, stale feeds),
          this ledger preserves the exact <code className="text-cyan-300 font-mono">previous_state</code> and{' '}
          <code className="text-cyan-300 font-mono">new_state</code> to prove balances were never corrupted.
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
          {['all', 'user', 'admin', 'system'].map(r => (
            <button
              key={r}
              onClick={() => setFilterRole(r)}
              className={`px-3 py-1 text-xs font-semibold rounded-lg capitalize transition cursor-pointer shrink-0 ${
                filterRole === r
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {r} events
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search action or entity..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No audit records found matching criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Audit ID</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Actor</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Target Entity</th>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4 text-center">State Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filtered.map(log => (
                  <tr key={log.id} className="hover:bg-slate-850/60 transition">
                    <td className="py-3 px-4 text-slate-400 font-bold">{log.id}</td>
                    <td className="py-3 px-4 font-sans font-semibold text-cyan-400">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 text-slate-200 font-sans">
                      {log.actor_email || log.actor_id}
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <Badge
                        variant={
                          log.actor_role === 'admin'
                            ? 'purple'
                            : log.actor_role === 'system'
                            ? 'warning'
                            : 'info'
                        }
                        size="sm"
                      >
                        {log.actor_role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-slate-300">
                      {log.entity_type} #{log.entity_id}
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-400 text-[11px]">
                      {formatDate(log.created_at)}
                    </td>
                    <td className="py-3 px-4 text-center font-sans">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setSelectedLog(log)}
                        leftIcon={<Eye className="w-3.5 h-3.5 text-cyan-400" />}
                      >
                        Inspect Diff
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* State Diff Modal for Incident Reconstruction */}
      {selectedLog && (
        <Modal
          isOpen={Boolean(selectedLog)}
          onClose={() => setSelectedLog(null)}
          title={`Audit Event: ${selectedLog.action}`}
          subtitle={`Event ID: ${selectedLog.id} • Target: ${selectedLog.entity_type} #${selectedLog.entity_id}`}
          maxWidth="lg"
          footer={
            <Button variant="secondary" size="sm" onClick={() => setSelectedLog(null)}>
              Close
            </Button>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block text-[10px]">Actor</span>
                <span className="font-semibold text-slate-100">{selectedLog.actor_email || selectedLog.actor_id}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Role</span>
                <span className="font-semibold text-cyan-400 capitalize">{selectedLog.actor_role}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Timestamp</span>
                <span className="text-slate-200">{formatDate(selectedLog.created_at)}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">Action Type</span>
                <span className="font-mono text-emerald-400">{selectedLog.action}</span>
              </div>
            </div>

            {/* State Transition Diff Boxes */}
            <div className="space-y-1.5">
              <span className="font-bold text-slate-200 block text-[11px] uppercase tracking-wider">
                State Transition Diff (Reconstruction Evidence)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Previous State */}
                <div className="p-3 bg-slate-950 rounded-xl border border-rose-500/30 font-mono space-y-1">
                  <div className="flex items-center gap-1 text-rose-400 font-bold text-[11px] font-sans">
                    <span>Previous State</span>
                  </div>
                  <pre className="text-[11px] text-slate-300 overflow-x-auto whitespace-pre-wrap">
                    {selectedLog.previous_state
                      ? JSON.stringify(selectedLog.previous_state, null, 2)
                      : '// No previous state recorded'}
                  </pre>
                </div>

                {/* New State */}
                <div className="p-3 bg-slate-950 rounded-xl border border-emerald-500/30 font-mono space-y-1">
                  <div className="flex items-center gap-1 text-emerald-400 font-bold text-[11px] font-sans">
                    <span>New State Mutated</span>
                  </div>
                  <pre className="text-[11px] text-slate-300 overflow-x-auto whitespace-pre-wrap">
                    {selectedLog.new_state
                      ? JSON.stringify(selectedLog.new_state, null, 2)
                      : '// No new state recorded'}
                  </pre>
                </div>
              </div>
            </div>

            {/* Metadata if present */}
            {selectedLog.metadata && Object.keys(selectedLog.metadata).length > 0 && (
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 font-mono text-[11px]">
                <span className="font-bold text-slate-400 block mb-1 font-sans text-[10px] uppercase">
                  Additional Metadata / Idempotency Reference
                </span>
                <pre className="text-slate-300 whitespace-pre-wrap">
                  {JSON.stringify(selectedLog.metadata, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};
