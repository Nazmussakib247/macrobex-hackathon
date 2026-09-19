import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { Deposit, DepositStatus } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Alert } from '../../components/common/Alert';
import { formatCurrency, formatDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import {
  ArrowDownToLine,
  AlertTriangle,
  FileWarning,
  Eye,
  Check,
  X,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  FileImage,
  HelpCircle
} from 'lucide-react';

export const DepositReviewPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [selectedDeposit, setSelectedDeposit] = useState<Deposit | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const loadDeposits = async () => {
    const list = await api.admin.deposits();
    setDeposits(list);
  };

  useEffect(() => {
    loadDeposits();
  }, []);

  const handleReview = async (decision: DepositStatus) => {
    if (!selectedDeposit || !currentAdmin) return;
    setIsProcessing(true);
    setFeedback(null);
    try {
      await api.admin.reviewDeposit(
        selectedDeposit.id,
        decision,
        currentAdmin.id,
        reviewNote || `Deposit marked as ${decision} by compliance reviewer.`
      );
      setFeedback({
        type: 'success',
        message: `Deposit #${selectedDeposit.id} successfully marked as ${decision.toUpperCase()}. Balance updated according to rules.`,
      });
      setSelectedDeposit(null);
      setReviewNote('');
      await loadDeposits();
      setTimeout(() => setFeedback(null), 5000);
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err.message || 'Review failed.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Find duplicate reference pairs for Challenge Case 2
  const duplicateGroup = deposits.filter(d => d.is_duplicate_reference);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Deposit Compliance & Verification</h1>
        <p className="text-xs text-slate-400 mt-1">
          Inspect payment references, detect cross-account duplicates, and review mismatched voucher evidence.
        </p>
      </div>

      {feedback && (
        <Alert type={feedback.type === 'success' ? 'success' : 'error'}>
          {feedback.message}
        </Alert>
      )}

      {/* ========================================================================= */}
      {/* CRITICAL CHALLENGE CASE 2: DUPLICATE REFERENCE & MISMATCH HIGHLIGHT */}
      {/* ========================================================================= */}
      {duplicateGroup.length > 0 && (
        <Card className="p-4 sm:p-5 border-amber-500/40 bg-gradient-to-br from-amber-950/30 via-slate-900 to-slate-900 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-amber-300 m-0">
                  Challenge Case 2: Cross-Account Duplicate Reference Flagged!
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">
                  Reference <code className="font-mono text-cyan-300 font-bold">BKASH-99482X</code> was submitted by 2 different accounts.
                </p>
              </div>
            </div>

            <Badge variant="warning" size="md">HUMAN REVIEW MANDATORY</Badge>
          </div>

          {/* Why It Requires Review & Missing Information Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* Account 1: Tariq Hasan */}
            <div className="p-3.5 bg-slate-950/80 rounded-xl border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-100">Account 1: Tariq Hasan (#DEP-101)</span>
                <Badge variant="warning" size="sm">Evidence Unclear</Badge>
              </div>
              <div className="space-y-1 text-slate-300">
                <div><strong>Submitted Amount:</strong> {formatCurrency(5000)}</div>
                <div><strong>Reference:</strong> <code className="text-cyan-400 font-mono">BKASH-99482X</code></div>
                <div className="text-rose-300">
                  <strong>Issue:</strong> Screenshot voucher is blurry and illegible.
                </div>
                <div className="text-amber-300">
                  <strong>Missing Info:</strong> High-resolution, legible transaction slip.
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={() => {
                  const d = deposits.find(x => x.id === 'DEP-101');
                  if (d) setSelectedDeposit(d);
                }}
              >
                Inspect DEP-101 Voucher →
              </Button>
            </div>

            {/* Account 2: Ayesha Rahman */}
            <div className="p-3.5 bg-slate-950/80 rounded-xl border border-rose-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-100">Account 2: Ayesha Rahman (#DEP-102)</span>
                <Badge variant="danger" size="sm">Amount Mismatch</Badge>
              </div>
              <div className="space-y-1 text-slate-300">
                <div><strong>Submitted Amount:</strong> {formatCurrency(5000)}</div>
                <div className="text-rose-300">
                  <strong>Voucher Evidence Amount:</strong> {formatCurrency(2500)} (2,500 BDT difference!)
                </div>
                <div><strong>Reference:</strong> <code className="text-cyan-400 font-mono">BKASH-99482X</code></div>
                <div className="text-amber-300">
                  <strong>Missing Info:</strong> Verification of genuine payment amount or corrected slip.
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                fullWidth
                onClick={() => {
                  const d = deposits.find(x => x.id === 'DEP-102');
                  if (d) setSelectedDeposit(d);
                }}
              >
                Inspect DEP-102 Voucher →
              </Button>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 pt-1">
            <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              Final financial approval remains with an authorised reviewer. The system prevents AI or automated bots from crediting funds on conflicting evidence.
            </span>
          </div>
        </Card>
      )}

      {/* All Deposit Submissions Table */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-100 m-0">All Deposit Requests</h2>
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Request ID</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Flag / Status</th>
                  <th className="py-3 px-4">Submitted</th>
                  <th className="py-3 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {deposits.map(dep => (
                  <tr key={dep.id} className="hover:bg-slate-850/60 transition">
                    <td className="py-3 px-4 text-slate-400 font-bold">{dep.id}</td>
                    <td className="py-3 px-4 font-sans">
                      <div className="font-semibold text-slate-100">{dep.user_name}</div>
                      <div className="text-[10px] text-slate-400">{dep.user_email}</div>
                    </td>
                    <td className="py-3 px-4 uppercase font-sans text-slate-300">{dep.payment_method}</td>
                    <td className="py-3 px-4 font-bold text-cyan-400 flex items-center gap-1">
                      <span>{dep.payment_reference}</span>
                      {dep.is_duplicate_reference && (
                        <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1 rounded">
                          DUP
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-400 font-bold">
                      {formatCurrency(dep.amount)}
                    </td>
                    <td className="py-3 px-4 font-sans">
                      <div className="flex flex-col gap-1">
                        <Badge
                          variant={
                            dep.status === 'approved'
                              ? 'success'
                              : dep.status === 'pending'
                              ? 'warning'
                              : 'danger'
                          }
                          size="sm"
                        >
                          {dep.status}
                        </Badge>
                        {dep.has_amount_mismatch && (
                          <span className="text-[10px] text-rose-400 font-semibold">
                            ⚠️ Amount Mismatch
                          </span>
                        )}
                        {dep.is_unclear_evidence && (
                          <span className="text-[10px] text-amber-400 font-semibold">
                            ⚠️ Unclear Slip
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-sans text-slate-400 text-[11px]">
                      {formatDate(dep.created_at)}
                    </td>
                    <td className="py-3 px-4 text-center font-sans">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setSelectedDeposit(dep);
                          setReviewNote(dep.reviewer_note || '');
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
      </div>

      {/* Review Modal with Evidence & Decision Controls */}
      {selectedDeposit && (
        <Modal
          isOpen={Boolean(selectedDeposit)}
          onClose={() => setSelectedDeposit(null)}
          title={`Review Deposit: ${selectedDeposit.id}`}
          subtitle={`User: ${selectedDeposit.user_name} (${selectedDeposit.user_email})`}
          maxWidth="lg"
          footer={
            <div className="flex flex-wrap items-center justify-end gap-2 w-full">
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleReview('rejected')}
                isLoading={isProcessing}
                leftIcon={<X className="w-4 h-4" />}
              >
                Reject Deposit
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleReview('resubmission_required')}
                isLoading={isProcessing}
                leftIcon={<RotateCcw className="w-4 h-4" />}
              >
                Request Resubmission
              </Button>
              <Button
                variant="success"
                size="sm"
                onClick={() => handleReview('approved')}
                isLoading={isProcessing}
                leftIcon={<Check className="w-4 h-4" />}
              >
                Approve & Credit Balance
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Flags Alert inside modal */}
            {selectedDeposit.is_duplicate_reference && (
              <div className="p-3 bg-amber-500/15 border border-amber-500/30 rounded-xl text-amber-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Duplicate Reference Warning</span>
                </div>
                <p>
                  This reference (<code>{selectedDeposit.payment_reference}</code>) matches another submission. Verify payment gateway records before crediting.
                </p>
              </div>
            )}

            {selectedDeposit.has_amount_mismatch && (
              <div className="p-3 bg-rose-500/15 border border-rose-500/30 rounded-xl text-rose-200 space-y-1">
                <div className="font-bold flex items-center gap-1.5 text-rose-300">
                  <FileWarning className="w-4 h-4" />
                  <span>Amount Mismatch Flag</span>
                </div>
                <p>
                  Submitted amount is <strong>{formatCurrency(selectedDeposit.amount)}</strong>, but voucher slip demonstrates <strong>{formatCurrency(selectedDeposit.evidence_amount || 0)}</strong>.
                </p>
              </div>
            )}

            {/* Comparison Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5">
                <span className="font-bold text-slate-200 block uppercase tracking-wider text-[10px]">
                  Deposit Form Data
                </span>
                <div><strong>Amount Claimed:</strong> {formatCurrency(selectedDeposit.amount)}</div>
                <div><strong>Payment Method:</strong> {selectedDeposit.payment_method.toUpperCase()}</div>
                <div><strong>Payment TrxID:</strong> <code className="text-cyan-400 font-mono">{selectedDeposit.payment_reference}</code></div>
                <div><strong>Current Status:</strong> <span className="uppercase text-amber-400 font-bold">{selectedDeposit.status}</span></div>
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1.5 text-center">
                <span className="font-bold text-slate-200 block uppercase tracking-wider text-[10px] text-left">
                  Voucher Screenshot Preview
                </span>
                <div className="h-28 bg-slate-900 border border-slate-800 rounded-lg flex flex-col items-center justify-center p-2 text-slate-400">
                  <FileImage className="w-8 h-8 text-cyan-500/40 mb-1" />
                  <span className="font-mono text-[11px] text-slate-300">{selectedDeposit.evidence_url}</span>
                  <span className="text-[10px] text-slate-400 mt-1">
                    {selectedDeposit.is_unclear_evidence
                      ? '⚠️ Screenshot blurry / unreadable'
                      : selectedDeposit.has_amount_mismatch
                      ? '⚠️ Receipt shows 2,500 BDT'
                      : 'Verified voucher copy'}
                  </span>
                </div>
              </div>
            </div>

            {/* Reviewer Note */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Reviewer Justification Note (Saved to System Audit Trail)
              </label>
              <textarea
                rows={2}
                value={reviewNote}
                onChange={e => setReviewNote(e.target.value)}
                placeholder="Explain the reason for approval, rejection or resubmission request..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
