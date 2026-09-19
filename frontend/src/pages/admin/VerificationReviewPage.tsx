import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { VerificationSubmission, VerificationStatus } from '../../types';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { formatDate } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { FileCheck2, Check, X, RotateCcw, Eye, Shield } from 'lucide-react';

export const VerificationReviewPage: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const [submissions, setSubmissions] = useState<VerificationSubmission[]>([]);
  const [selectedSub, setSelectedSub] = useState<VerificationSubmission | null>(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadSubmissions = async () => {
    const list = await api.admin.verifications();
    setSubmissions(list);
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  const handleReview = async (decision: 'approved' | 'rejected' | 'resubmission_required') => {
    if (!selectedSub || !currentAdmin) return;
    setIsProcessing(true);
    try {
      await api.admin.reviewVerification(
        selectedSub.id,
        decision,
        currentAdmin.id,
        reviewNote || `Status set to ${decision} by compliance reviewer.`
      );
      setFeedback(`Submission #${selectedSub.id} has been ${decision.toUpperCase()}.`);
      setSelectedSub(null);
      setReviewNote('');
      await loadSubmissions();
      setTimeout(() => setFeedback(null), 4000);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Identity & KYC Review Queue</h1>
        <p className="text-xs text-slate-400 mt-1">
          Inspect synthetic user identity submissions and record authorised reviewer decisions.
        </p>
      </div>

      {feedback && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs rounded-xl">
          {feedback}
        </div>
      )}

      {/* Submissions Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Document Type</th>
                <th className="py-3 px-4">ID Reference</th>
                <th className="py-3 px-4">Submitted Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {submissions.map(sub => (
                <tr key={sub.id} className="hover:bg-slate-850/60 transition">
                  <td className="py-3 px-4 font-sans">
                    <div className="font-semibold text-slate-100">{sub.user_name}</div>
                    <div className="text-[11px] text-slate-400">{sub.user_email}</div>
                  </td>

                  <td className="py-3 px-4 font-sans capitalize text-slate-300">
                    {sub.identity_type.replace('_', ' ')}
                  </td>

                  <td className="py-3 px-4 font-bold text-cyan-400">{sub.identity_reference}</td>

                  <td className="py-3 px-4 font-sans text-slate-400 text-[11px]">
                    {formatDate(sub.submitted_at)}
                  </td>

                  <td className="py-3 px-4 font-sans">
                    <Badge
                      variant={
                        sub.status === 'approved'
                          ? 'success'
                          : sub.status === 'pending'
                          ? 'warning'
                          : 'danger'
                      }
                      size="sm"
                    >
                      {sub.status}
                    </Badge>
                  </td>

                  <td className="py-3 px-4 text-center font-sans">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSelectedSub(sub);
                        setReviewNote(sub.reviewer_note || '');
                      }}
                      leftIcon={<Eye className="w-3.5 h-3.5 text-cyan-400" />}
                    >
                      Inspect & Decide
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Side-by-Side Review Modal */}
      {selectedSub && (
        <Modal
          isOpen={Boolean(selectedSub)}
          onClose={() => setSelectedSub(null)}
          title={`Review KYC: ${selectedSub.user_name}`}
          subtitle={`Submission ID #${selectedSub.id} • Reference: ${selectedSub.identity_reference}`}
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
                Reject KYC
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
                Approve Identity
              </Button>
            </div>
          }
        >
          <div className="space-y-4 text-xs">
            {/* Side-by-Side Inspection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Submitted Metadata */}
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <span className="font-bold text-slate-200 block text-[11px] uppercase tracking-wider">
                  Submitted Information
                </span>
                <div className="space-y-1 text-slate-300">
                  <div><strong>Name:</strong> {selectedSub.user_name}</div>
                  <div><strong>Document:</strong> {selectedSub.identity_type.toUpperCase()}</div>
                  <div><strong>ID Number:</strong> <span className="font-mono text-cyan-400">{selectedSub.identity_reference}</span></div>
                  <div><strong>Father:</strong> {selectedSub.submitted_data.father_name || 'N/A'}</div>
                  <div><strong>Address:</strong> {selectedSub.submitted_data.address || 'N/A'}</div>
                </div>
              </div>

              {/* Evidence Document Preview */}
              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-center">
                <span className="font-bold text-slate-200 block text-[11px] uppercase tracking-wider text-left">
                  Uploaded Document Scan
                </span>
                <div className="h-28 bg-slate-900 border border-slate-800 rounded-lg flex flex-col items-center justify-center p-2 text-slate-400">
                  <Shield className="w-8 h-8 text-cyan-500/50 mb-1" />
                  <span className="font-mono text-[11px] text-slate-300">{selectedSub.evidence_url}</span>
                  <span className="text-[10px] text-slate-400 mt-1">Synthetic Identity Scan Preview</span>
                </div>
              </div>
            </div>

            {/* Reviewer Note Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Reviewer Decision Note (Will be saved to audit trail)
              </label>
              <textarea
                rows={2}
                value={reviewNote}
                onChange={e => setReviewNote(e.target.value)}
                placeholder="State the rationale for approval, rejection, or required resubmission details..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
