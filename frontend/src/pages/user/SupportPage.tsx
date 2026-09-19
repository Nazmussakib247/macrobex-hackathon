import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { SupportTicket } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { formatDate } from '../../lib/utils';
import { LifeBuoy, MessageSquare, Plus, CheckCircle2, Clock } from 'lucide-react';

export const SupportPage: React.FC = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [showNewModal, setShowNewModal] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [relatedTx, setRelatedTx] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadTickets = async () => {
    if (!user) return;
    const list = await api.support.list(user.id);
    setTickets(list);
  };

  useEffect(() => {
    loadTickets();
  }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    try {
      const newTck = await api.support.create(
        user.id,
        subject,
        description,
        relatedTx || undefined,
        undefined,
        priority
      );
      setFeedback(`Support ticket #${newTck.id} opened! Assigned to operations queue.`);
      setShowNewModal(false);
      setSubject('');
      setDescription('');
      setRelatedTx('');
      await loadTickets();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Customer Support Desk</h1>
          <p className="text-xs text-slate-400 mt-1">
            Open inquiries connected directly to your transactions or account activity.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={() => setShowNewModal(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          New Ticket
        </Button>
      </div>

      {feedback && (
        <Alert type="success" title="Ticket Created">
          {feedback}
        </Alert>
      )}

      {/* New Ticket Form (inline or expand) */}
      {showNewModal && (
        <Card className="p-5 border-cyan-500/40 space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="font-bold text-slate-100 text-sm">Create New Support Case</h3>
            <button
              onClick={() => setShowNewModal(false)}
              className="text-slate-400 hover:text-white text-xs"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <Input
              label="Subject / Topic"
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Balance explanation for TX-1002"
              required
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Detailed Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Describe your question or issue with relevant details..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Related Reference / Transaction ID (Optional)"
                type="text"
                value={relatedTx}
                onChange={e => setRelatedTx(e.target.value)}
                placeholder="e.g. TX-1002, BKASH-99482X"
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">Priority</label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowNewModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSubmitting}
              >
                Submit Ticket
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tickets List */}
      <div className="space-y-3">
        {tickets.length === 0 ? (
          <Card className="p-8 text-center text-xs text-slate-400">
            You have no open support tickets.
          </Card>
        ) : (
          tickets.map(ticket => (
            <Card key={ticket.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-100 text-sm">{ticket.subject}</span>
                    <Badge
                      variant={
                        ticket.status === 'resolved'
                          ? 'success'
                          : ticket.status === 'in_review'
                          ? 'warning'
                          : 'info'
                      }
                      size="sm"
                    >
                      {ticket.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{ticket.description}</p>
                </div>

                <span className="text-[10px] text-slate-400 font-mono">#{ticket.id}</span>
              </div>

              {ticket.related_transaction_id && (
                <div className="text-[11px] text-cyan-400 font-mono bg-slate-950/60 p-2 rounded-lg inline-block">
                  Connected Activity: {ticket.related_transaction_id}
                </div>
              )}

              {/* Admin response if available */}
              {ticket.admin_response && (
                <div className="p-3 bg-indigo-950/30 border border-indigo-500/30 rounded-xl space-y-1 text-xs">
                  <span className="font-semibold text-indigo-300 block">Operator Response:</span>
                  <p className="text-slate-200">{ticket.admin_response}</p>
                </div>
              )}

              <div className="text-[10px] text-slate-400 border-t border-slate-800/80 pt-2 flex justify-between">
                <span>Opened: {formatDate(ticket.created_at)}</span>
                <span className="capitalize">Priority: {ticket.priority}</span>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
