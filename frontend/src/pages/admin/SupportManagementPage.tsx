import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { SupportTicket, TicketStatus } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { LifeBuoy, MessageSquare, CheckCircle2, Eye, Link2 } from 'lucide-react';

export const SupportManagementPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [status, setStatus] = useState<'in_review' | 'resolved' | 'closed'>('resolved');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadTickets = async () => {
    const list = await api.admin.support();
    setTickets(list);
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleRespond = async () => {
    if (!selectedTicket || !currentAdmin) return;
    setIsProcessing(true);
    try {
      await api.admin.respondSupport(
        selectedTicket.id,
        adminResponse,
        status,
        currentAdmin.id
      );
      setFeedback(`Response sent for Ticket #${selectedTicket.id}. Status updated to ${status.toUpperCase()}.`);
      setSelectedTicket(null);
      setAdminResponse('');
      await loadTickets();
      setTimeout(() => setFeedback(null), 4000);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Support Ticket Queue</h1>
        <p className="text-xs text-slate-400 mt-1">
          Review customer inquiries, correlate with ledger transactions, and dispatch operator replies.
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl">
          {feedback}
        </div>
      )}

      {/* Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Ticket ID</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Connected Activity</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {tickets.map(tck => (
                <tr key={tck.id} className="hover:bg-slate-850/60 transition">
                  <td className="py-3 px-4 text-slate-400">#{tck.id}</td>
                  <td className="py-3 px-4 font-sans">
                    <div className="font-semibold text-slate-100">{tck.user_name}</div>
                    <div className="text-[10px] text-slate-400">{tck.user_email}</div>
                  </td>
                  <td className="py-3 px-4 font-sans font-medium text-slate-200 max-w-[200px] truncate">
                    {tck.subject}
                  </td>
                  <td className="py-3 px-4 text-cyan-400">
                    {tck.related_transaction_id || tck.related_trade_id || '—'}
                  </td>
                  <td className="py-3 px-4 font-sans">
                    <Badge
                      variant={
                        tck.priority === 'urgent'
                          ? 'danger'
                          : tck.priority === 'high'
                          ? 'warning'
                          : 'neutral'
                      }
                      size="sm"
                    >
                      {tck.priority}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-sans">
                    <Badge
                      variant={
                        tck.status === 'resolved'
                          ? 'success'
                          : tck.status === 'in_review'
                          ? 'warning'
                          : 'info'
                      }
                      size="sm"
                    >
                      {tck.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-center font-sans">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedTicket(tck);
                        setAdminResponse(tck.admin_response || '');
                        setStatus(tck.status === 'open' ? 'in_review' : tck.status);
                      }}
                      leftIcon={<Eye className="w-3.5 h-3.5 text-cyan-400" />}
                    >
                      Respond
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Response Modal */}
      {selectedTicket && (
        <Modal
          isOpen={Boolean(selectedTicket)}
          onClose={() => setSelectedTicket(null)}
          title={`Ticket #${selectedTicket.id}: ${selectedTicket.subject}`}
          subtitle={`User: ${selectedTicket.user_name} (${selectedTicket.user_email})`}
          maxWidth="md"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedTicket(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleRespond}
                isLoading={isProcessing}
                leftIcon={<MessageSquare className="w-4 h-4" />}
              >
                Send Response & Update Status
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5">
              <span className="font-bold text-slate-200 block text-[11px]">User Description:</span>
              <p className="text-slate-300 leading-relaxed">{selectedTicket.description}</p>
              {selectedTicket.related_transaction_id && (
                <div className="pt-2 text-cyan-400 font-mono text-[11px] flex items-center gap-1">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Linked Activity: {selectedTicket.related_transaction_id}</span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Set Ticket Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="open">Open</option>
                <option value="in_review">In Review</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Operator Response / Resolution
              </label>
              <textarea
                rows={3}
                value={adminResponse}
                onChange={e => setAdminResponse(e.target.value)}
                placeholder="Write your explanation or resolution to the customer..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                required
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
