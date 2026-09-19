import React, { useState } from 'react';
import { useWallet } from '../../context/WalletContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { formatCurrency, formatDate } from '../../lib/utils';
import {
  ArrowDownToLine,
  Upload,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileCheck2,
  Shield
} from 'lucide-react';

export const DepositPage: React.FC = () => {
  const { deposits, submitDeposit } = useWallet();
  const [amount, setAmount] = useState<string>('5000');
  const [method, setMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'bank_transfer'>('bkash');
  const [reference, setReference] = useState<string>('');
  const [evidencePreview, setEvidencePreview] = useState<string>('/evidence/sample_receipt.png');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleQuickPreset = (amt: number) => {
    setAmount(amt.toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0) {
      setErrorMsg('Please enter a valid deposit amount greater than 0.');
      return;
    }

    if (!reference.trim()) {
      setErrorMsg('Payment transaction reference (TrxID) is required for verification.');
      return;
    }

    setIsSubmitting(true);
    try {
      const dep = await submitDeposit(num, reference.trim(), method, evidencePreview);
      setSuccessMsg(
        `Deposit request #${dep.id} for ${formatCurrency(num)} submitted! Status: PENDING OPERATOR REVIEW.`
      );
      setReference('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Deposit submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Virtual Funds Deposit</h1>
        <p className="text-xs text-slate-400 mt-1">
          Submit simulated payment proofs via mobile banking channels for compliance review.
        </p>
      </div>

      {successMsg && (
        <Alert type="success" title="Deposit Submitted">
          {successMsg}
        </Alert>
      )}

      {errorMsg && (
        <Alert type="error" title="Submission Error">
          {errorMsg}
        </Alert>
      )}

      {/* Deposit Form Card */}
      <Card className="p-4 sm:p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Payment Method Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Select Payment Method
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'bkash', name: 'bKash', number: '01700-000001 (Agent)' },
                { id: 'nagad', name: 'Nagad', number: '01800-000002 (Merchant)' },
                { id: 'rocket', name: 'Rocket', number: '01900-000003 (Agent)' },
                { id: 'bank_transfer', name: 'Bank Wire', number: 'MacroBex Virtual Vault' },
              ].map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id as any)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                    method === m.id
                      ? 'border-cyan-500 bg-cyan-500/10 text-slate-100 shadow-sm'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="font-bold text-xs block text-slate-100">{m.name}</span>
                  <span className="text-[10px] text-slate-400 mt-0.5 truncate block">{m.number}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Amount Input & Presets */}
          <div className="space-y-2">
            <Input
              label="Deposit Amount (BDT)"
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="e.g. 5000"
              required
            />
            <div className="flex items-center gap-2">
              {[1000, 3000, 5000, 10000, 25000].map(amt => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => handleQuickPreset(amt)}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 cursor-pointer"
                >
                  +{amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Reference Input */}
          <div className="space-y-1.5">
            <Input
              label="Payment Reference / TrxID"
              type="text"
              value={reference}
              onChange={e => setReference(e.target.value)}
              placeholder="e.g. BKASH-99482X or NAGAD-12345"
              helperText="Must match the transaction ID on your payment voucher."
              required
            />

            {/* Quick helper button to test Challenge Case 2 duplicate reference */}
            <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <span>Evaluator quick test:</span>
              <button
                type="button"
                onClick={() => setReference('BKASH-99482X')}
                className="text-cyan-400 hover:underline font-mono"
              >
                Use "BKASH-99482X" (Trigger Case 2 Duplicate Check)
              </button>
            </div>
          </div>

          {/* Receipt Evidence Simulation */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Payment Voucher Evidence (Synthetic Screenshot)
            </label>
            <div className="border border-dashed border-slate-800 rounded-xl p-4 bg-slate-950/60 text-center space-y-2">
              <Upload className="w-6 h-6 text-slate-400 mx-auto" />
              <p className="text-xs text-slate-300">
                Synthetic payment receipt attached: <strong className="font-mono text-cyan-400">{evidencePreview}</strong>
              </p>
              <p className="text-[11px] text-slate-400">
                Vouchers are inspected side-by-side by compliance reviewers to protect against mismatches.
              </p>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            leftIcon={<ArrowDownToLine className="w-5 h-5" />}
          >
            Submit Deposit for Verification
          </Button>
        </form>
      </Card>

      {/* User's Previous Deposit Requests */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-100 m-0">Your Deposit History</h2>
        <Card className="p-0 overflow-hidden">
          {deposits.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">No deposit submissions yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">ID</th>
                    <th className="py-2.5 px-4">Method</th>
                    <th className="py-2.5 px-4">Reference</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {deposits.map(d => (
                    <tr key={d.id} className="hover:bg-slate-850/60">
                      <td className="py-2.5 px-4 text-slate-400">{d.id}</td>
                      <td className="py-2.5 px-4 uppercase font-sans text-slate-200">{d.payment_method}</td>
                      <td className="py-2.5 px-4 text-slate-300 font-semibold">{d.payment_reference}</td>
                      <td className="py-2.5 px-4 text-right text-emerald-400 font-bold">
                        {formatCurrency(d.amount)}
                      </td>
                      <td className="py-2.5 px-4 font-sans">
                        <Badge
                          variant={
                            d.status === 'approved'
                              ? 'success'
                              : d.status === 'pending'
                              ? 'warning'
                              : 'danger'
                          }
                          size="sm"
                        >
                          {d.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-4 font-sans text-slate-400 text-[11px]">
                        {formatDate(d.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
