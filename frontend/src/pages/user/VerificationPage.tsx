import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { VerificationSubmission } from '../../types';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { formatDate } from '../../lib/utils';
import {
  ShieldCheck,
  FileCheck2,
  Clock,
  AlertTriangle,
  Upload,
  UserCheck,
  CheckCircle2
} from 'lucide-react';

export const VerificationPage: React.FC = () => {
  const { user } = useAuth();
  const [submission, setSubmission] = useState<VerificationSubmission | null>(null);
  const [idType, setIdType] = useState<'national_id' | 'passport' | 'driving_license'>('national_id');
  const [idNumber, setIdNumber] = useState('NID-1992-8829-1092');
  const [fatherName, setFatherName] = useState('Rafiqul Hasan');
  const [address, setAddress] = useState('Khulna Sadar, Khulna');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const fetchVer = async () => {
      if (!user) return;
      const res = await api.verification.get(user.id);
      setSubmission(res);
    };
    fetchVer();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSubmitting(true);
    try {
      const res = await api.verification.submit(
        user.id,
        idType,
        idNumber,
        { father_name: fatherName, address },
        '/evidence/sample_id_front.png'
      );
      setSubmission(res);
      setSuccessMsg('Synthetic KYC documents submitted for compliance review.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const status = submission?.status || user?.verification_status || 'unverified';

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Identity & KYC Verification</h1>
        <p className="text-xs text-slate-400 mt-1">
          Synthetic identity compliance status. Review decisions are conducted by authorised human operators.
        </p>
      </div>

      {successMsg && (
        <Alert type="success" title="Submission Received">
          {successMsg}
        </Alert>
      )}

      {/* Status Summary Banner */}
      <Card className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border-slate-800">
        <div className="flex items-center gap-3">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center ${
              status === 'approved'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : status === 'pending'
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
            }`}
          >
            {status === 'approved' ? (
              <ShieldCheck className="w-6 h-6" />
            ) : status === 'pending' ? (
              <Clock className="w-6 h-6" />
            ) : (
              <AlertTriangle className="w-6 h-6" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100 m-0">
                {status === 'approved'
                  ? 'Identity Fully Verified'
                  : status === 'pending'
                  ? 'Verification Pending Review'
                  : 'Action Required: Resubmission'}
              </h2>
              <Badge
                variant={status === 'approved' ? 'success' : status === 'pending' ? 'warning' : 'danger'}
                size="sm"
              >
                {status}
              </Badge>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {status === 'approved'
                ? 'Synthetic KYC documents confirmed by compliance administrator.'
                : status === 'pending'
                ? 'Your submission is queued for operator comparison against synthetic records.'
                : 'Reviewer requested updated identity documentation.'}
            </p>
          </div>
        </div>
      </Card>

      {/* If Approved, show verified card details */}
      {status === 'approved' && submission && (
        <Card className="p-5 space-y-3 bg-slate-950/60">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Verified Credentials</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Document Type</span>
              <span className="font-semibold text-slate-200 capitalize">
                {submission.identity_type.replace('_', ' ')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Document Number</span>
              <span className="font-mono font-bold text-cyan-400">{submission.identity_reference}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Approved Timestamp</span>
              <span className="text-slate-300">
                {submission.reviewed_at ? formatDate(submission.reviewed_at) : 'Aug 15, 2026'}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Reviewer Note</span>
              <span className="text-emerald-400 font-medium">
                {submission.reviewer_note || 'Approved by compliance officer.'}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Submission Form (Shown if not approved or if testing resubmission) */}
      {status !== 'approved' && (
        <Card className="p-4 sm:p-6 space-y-4">
          <h3 className="text-sm font-bold text-slate-100">Submit Synthetic Verification Data</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Identity Document Type</label>
              <select
                value={idType}
                onChange={e => setIdType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="national_id">National ID Card (NID)</option>
                <option value="passport">Passport</option>
                <option value="driving_license">Driving License</option>
              </select>
            </div>

            <Input
              label="Document Identification Number"
              type="text"
              value={idNumber}
              onChange={e => setIdNumber(e.target.value)}
              placeholder="e.g. NID-1992-8829-1092"
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Father's Name"
                type="text"
                value={fatherName}
                onChange={e => setFatherName(e.target.value)}
              />
              <Input
                label="Present Address"
                type="text"
                value={address}
                onChange={e => setAddress(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">Document Front Scan / Photo</label>
              <div className="border border-dashed border-slate-800 rounded-xl p-4 bg-slate-950/60 text-center space-y-1.5">
                <Upload className="w-5 h-5 text-slate-400 mx-auto" />
                <p className="text-xs text-slate-300 font-mono">/evidence/sample_id_front.png</p>
                <p className="text-[11px] text-slate-400">Attached synthetic identity file for review.</p>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={isSubmitting}
            >
              Submit Documents for Review
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
};
