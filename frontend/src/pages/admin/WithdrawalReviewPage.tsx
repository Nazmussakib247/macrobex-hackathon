import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Withdrawal } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { ArrowUpFromLine, Check, X, Eye, ShieldCheck, AlertCircle } from 'lucide-react';

export const WithdrawalReviewPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [selectedWd, setSelectedWd] = useState<Withdrawal | null>(null);
  const [reviewerNote, setReviewerNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadWithdrawals = async () => {
    const list = await api.admin.withdrawals();
    setWithdrawals(list);
  };

  useEffect(() => {
    loadWithdrawals();
  }, []);

  const handleReview = async (decision: 'approved' | 'rejected') => {
    if (!selectedWd || !currentAdmin) return;
    setIsProcessing(true);
    try {
      await api.admin.reviewWithdrawal(
        selectedWd.id,
        decision,
        currentAdmin.id,
        reviewerNote || `Withdrawal ${decision} by operator.`
      );
      setFeedback(`Withdrawal #${selectedWd.id} has been ${decision.toUpperCase()}. Balance updated accordingly.`);
      setSelectedWd(null);
      setReviewerNote('');
      await loadWithdrawals();
      setTimeout(() => setFeedback(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Review failed');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Withdrawal Request Authorisation</h1>
        <p className="text-xs text-slate-400 mt-1">
          Review virtual payouts, validate reserved balances, and authorise payout transactions.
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
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Destination</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Submitted Date</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {withdrawals.map(wd => (
                <tr key={wd.id} className="hover:bg-slate-850/60 transition">
                  <td className="py-3 px-4 text-slate-400 font-bold">#{wd.id}</td>
                  <td className="py-3 px-4 font-sans">
                    <div className="font-semibold text-slate-100">{wd.user_name}</div>
                    <div className="text-[10px] text-slate-400">{wd.user_email}</div>
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    <span className="uppercase text-[10px] bg-slate-800 px-1 py-0.5 rounded text-slate-400 mr-1.5 font-sans">
                      {wd.payment_method}
                    </span>
                    {wd.destination_reference}
                  </td>
                  <td className="py-3 px-4 text-right text-amber-300 font-bold">
                    {formatCurrency(wd.amount)}
                  </td>
                  <td className="py-3 px-4 font-sans">
                    <Badge
                      variant={
                        wd.status === 'approved'
                          ? 'success'
                          : wd.status === 'pending'
                          ? 'warning'
                          : 'danger'
                      }
                      size="sm"
                    >
                      {wd.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-sans text-slate-400 text-[11px]">
                    {formatDate(wd.created_at)}
                  </td>
                  <td className="py-3 px-4 text-center font-sans">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedWd(wd);
                        setReviewerNote(wd.reviewer_note || '');
                      }}
                      leftIcon={<Eye className="w-3.5 h-3.5 text-cyan-400" />}
                    >
                      Inspect
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Review Modal */}
      {selectedWd && (
        <Modal
          isOpen={Boolean(selectedWd)}
          onClose={() => setSelectedWd(null)}
          title={`Review Withdrawal: #${selectedWd.id}`}
          subtitle={`User: ${selectedWd.user_name}`}
          maxWidth="md"
          footer={
            <div className="flex items-center justify-end gap-2 w-full">
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleReview('rejected')}
                isLoading={isProcessing}
                leftIcon={<X className="w-4 h-4" />}
              >
                Reject (Release Hold)
              </Button>
              <Button
                variant="success"
                size="sm"
                onClick={() => handleReview('approved')}
                isLoading={isProcessing}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Approve & Debit Settled
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Withdrawal Amount:</span>
                <span className="font-mono font-bold text-amber-300 text-sm">
                  {formatCurrency(selectedWd.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Destination:</span>
                <span className="font-mono text-slate-100">
                  {selectedWd.payment_method.toUpperCase()} • {selectedWd.destination_reference}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Held in Reserved Balance:</span>
                <span className="font-semibold text-emerald-400">Yes (Locked on submission)</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Authorisation Note (Logged to Audit Trail)
              </label>
              <textarea
                rows={2}
                value={reviewerNote}
                onChange={e => setReviewerNote(e.target.value)}
                placeholder="Confirmation details..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
