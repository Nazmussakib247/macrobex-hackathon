import React, { useState } from 'react';
import { useWallet } from '../../context/WalletContext';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Badge } from '../../components/common/Badge';
import { Alert } from '../../components/common/Alert';
import { formatCurrency, formatDate } from '../../lib/utils';
import {
  ArrowUpFromLine,
  Lock,
  CheckCircle2,
  AlertTriangle,
  Wallet as WalletIcon
} from 'lucide-react';

export const WithdrawalPage: React.FC = () => {
  const { wallet, withdrawals, submitWithdrawal } = useWallet();
  const [amount, setAmount] = useState<string>('1000');
  const [destination, setDestination] = useState<string>('01711-001122');
  const [method, setMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'bank_transfer'>('bkash');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalBal = wallet?.total_balance ?? 10000;
  const reservedBal = wallet?.reserved_balance ?? 3000;
  const availBal = wallet?.available_balance ?? 7000;

  const numAmount = parseFloat(amount) || 0;
  const exceedsAvailable = numAmount > availBal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (numAmount <= 0) {
      setErrorMsg('Withdrawal amount must be greater than 0.');
      return;
    }

    if (exceedsAvailable) {
      setErrorMsg(
        `Withdrawal amount (${formatCurrency(numAmount)}) exceeds your available balance (${formatCurrency(availBal)}). Note: ${formatCurrency(reservedBal)} of your ${formatCurrency(totalBal)} total balance is reserved.`
      );
      return;
    }

    if (!destination.trim()) {
      setErrorMsg('Destination mobile wallet number is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await submitWithdrawal(numAmount, destination.trim(), method);
      setSuccessMsg(
        `Withdrawal request #${res.id} for ${formatCurrency(numAmount)} submitted! ${formatCurrency(numAmount)} has been moved into reserved balance pending admin review.`
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Withdrawal failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Withdraw Virtual Capital</h1>
        <p className="text-xs text-slate-400 mt-1">
          Request virtual funds payout to your destination mobile banking wallet.
        </p>
      </div>

      {/* Balance Context Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="p-3">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Balance</span>
          <div className="text-base font-bold text-slate-200 font-mono mt-0.5">
            {formatCurrency(totalBal)}
          </div>
        </Card>

        <Card className="p-3 border-emerald-500/30">
          <span className="text-[10px] uppercase font-bold text-emerald-400">Max Withdrawable</span>
          <div className="text-base font-bold text-emerald-400 font-mono mt-0.5">
            {formatCurrency(availBal)}
          </div>
        </Card>

        <Card className="p-3">
          <span className="text-[10px] uppercase font-bold text-amber-400">Currently Reserved</span>
          <div className="text-base font-bold text-amber-400 font-mono mt-0.5">
            {formatCurrency(reservedBal)}
          </div>
        </Card>
      </div>

      {/* Error / Warning if exceeding */}
      {exceedsAvailable && (
        <Alert
          type="error"
          title="Withdrawal Exceeds Available Balance"
        >
          You entered <strong>{formatCurrency(numAmount)}</strong>, but only <strong>{formatCurrency(availBal)}</strong> is available.
          The remaining <strong>{formatCurrency(reservedBal)}</strong> is locked in active positions or pending requests.
        </Alert>
      )}

      {successMsg && (
        <Alert type="success" title="Request Queued">
          {successMsg}
        </Alert>
      )}

      {errorMsg && !exceedsAvailable && (
        <Alert type="error" title="Submission Error">
          {errorMsg}
        </Alert>
      )}

      {/* Form Card */}
      <Card className="p-4 sm:p-6 space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-300">
              Select Payout Channel
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['bkash', 'nagad', 'rocket'] as const).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition cursor-pointer ${
                    method === m
                      ? 'border-cyan-500 bg-cyan-500/10 text-slate-100 shadow-sm'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <Input
            label="Destination Account / Mobile Number"
            type="text"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            placeholder="e.g. 01711-001122"
            required
          />

          <div className="space-y-1.5">
            <Input
              label="Withdrawal Amount (BDT)"
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="e.g. 2000"
              error={exceedsAvailable ? 'Amount exceeds available balance' : undefined}
              helperText={`Available for payout: ${formatCurrency(availBal)}`}
              required
            />

            {/* Quick Available Preset */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAmount(availBal.toString())}
                className="text-xs text-cyan-400 hover:underline font-semibold"
              >
                Withdraw Full Available ({formatCurrency(availBal)})
              </button>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
            disabled={exceedsAvailable || numAmount <= 0}
            leftIcon={<ArrowUpFromLine className="w-5 h-5" />}
          >
            Submit Withdrawal Request
          </Button>
        </form>
      </Card>

      {/* User's Withdrawal History */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-100 m-0">Withdrawal History</h2>
        <Card className="p-0 overflow-hidden">
          {withdrawals.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400">No withdrawal requests yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-4">Request ID</th>
                    <th className="py-2.5 px-4">Method</th>
                    <th className="py-2.5 px-4">Destination</th>
                    <th className="py-2.5 px-4 text-right">Amount</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {withdrawals.map(w => (
                    <tr key={w.id} className="hover:bg-slate-850/60">
                      <td className="py-2.5 px-4 text-slate-400">#{w.id}</td>
                      <td className="py-2.5 px-4 uppercase font-sans text-slate-200">{w.payment_method}</td>
                      <td className="py-2.5 px-4 text-slate-300">{w.destination_reference}</td>
                      <td className="py-2.5 px-4 text-right text-amber-300 font-bold">
                        {formatCurrency(w.amount)}
                      </td>
                      <td className="py-2.5 px-4 font-sans">
                        <Badge
                          variant={
                            w.status === 'approved'
                              ? 'success'
                              : w.status === 'pending'
                              ? 'warning'
                              : 'danger'
                          }
                          size="sm"
                        >
                          {w.status}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-4 font-sans text-slate-400 text-[11px]">
                        {formatDate(w.created_at)}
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
