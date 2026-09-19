import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWallet } from '../../context/WalletContext';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { formatCurrency, formatDate } from '../../lib/utils';
import { ReceiptText, Filter, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { TransactionType } from '../../types';

export const TransactionsPage: React.FC = () => {
  const { mode } = useAuth();
  const { transactions } = useWallet();
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchRef, setSearchRef] = useState<string>('');

  const filtered = transactions.filter(t => {
    const matchesType = selectedType === 'all' || t.type === selectedType;
    const matchesRef =
      searchRef === '' ||
      t.reference.toLowerCase().includes(searchRef.toLowerCase()) ||
      t.idempotency_key.toLowerCase().includes(searchRef.toLowerCase());
    return matchesType && matchesRef;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 m-0">Transaction Ledger</h1>
            <Badge variant="info" size="sm">{mode.toUpperCase()} ACCOUNT</Badge>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete financial history with cryptographic idempotency references and transaction types.
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <Filter className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
          {[
            { id: 'all', label: 'All' },
            { id: 'deposit', label: 'Deposits' },
            { id: 'withdrawal', label: 'Withdrawals' },
            { id: 'trade_reservation', label: 'Margin Holds' },
            { id: 'trade_release', label: 'Margin Releases' },
            { id: 'trade_profit', label: 'Profits' },
            { id: 'trade_loss', label: 'Losses' },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setSelectedType(item.id)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer shrink-0 ${
                selectedType === item.id
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchRef}
          onChange={e => setSearchRef(e.target.value)}
          placeholder="Filter by ref / idempotency..."
          className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 w-full sm:w-56"
        />
      </div>

      {/* Ledger Table */}
      <Card className="p-0 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400">
            No transactions found for the selected filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Transaction ID</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Reference</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Idempotency Key</th>
                  <th className="py-3 px-4">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filtered.map(tx => {
                  const isCredit = tx.amount > 0;
                  return (
                    <tr key={tx.id} className="hover:bg-slate-850/60 transition">
                      <td className="py-3 px-4 text-slate-400 font-bold">{tx.id}</td>
                      <td className="py-3 px-4 font-sans font-medium capitalize text-slate-200">
                        {tx.type.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-slate-300">{tx.reference}</td>
                      <td
                        className={`py-3 px-4 text-right font-bold text-sm ${
                          isCredit ? 'text-emerald-400' : 'text-slate-200'
                        }`}
                      >
                        {isCredit ? '+' : ''}
                        {formatCurrency(tx.amount)}
                      </td>
                      <td className="py-3 px-4 font-sans">
                        <Badge
                          variant={
                            tx.status === 'completed'
                              ? 'success'
                              : tx.status === 'pending'
                              ? 'warning'
                              : 'danger'
                          }
                          size="sm"
                        >
                          {tx.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px] truncate max-w-[140px]">
                        {tx.idempotency_key}
                      </td>
                      <td className="py-3 px-4 font-sans text-[11px] text-slate-400">
                        {formatDate(tx.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
};
