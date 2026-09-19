import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Wallet, ReservedBalanceItem, Transaction, Deposit, Withdrawal } from '../types';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';

interface WalletContextType {
  wallet: Wallet | null;
  reservedItems: ReservedBalanceItem[];
  transactions: Transaction[];
  deposits: Deposit[];
  withdrawals: Withdrawal[];
  isLoading: boolean;
  refreshWallet: () => Promise<void>;
  submitDeposit: (
    amount: number,
    payment_reference: string,
    payment_method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer',
    evidence_url?: string
  ) => Promise<Deposit>;
  submitWithdrawal: (
    amount: number,
    destination_reference: string,
    payment_method?: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer'
  ) => Promise<Withdrawal>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const WalletProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, mode } = useAuth();
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [reservedItems, setReservedItems] = useState<ReservedBalanceItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshWallet = useCallback(async () => {
    if (!user) return;
    try {
      const [w, resItems, txs, deps, wds] = await Promise.all([
        api.wallet.get(user.id, mode),
        api.wallet.getReservedBreakdown(user.id),
        api.wallet.getTransactions(user.id, mode),
        api.deposits.list(user.id),
        api.withdrawals.list(user.id, mode),
      ]);
      setWallet(w);
      setReservedItems(resItems);
      setTransactions(txs);
      setDeposits(deps);
      setWithdrawals(wds);
    } catch (e) {
      console.error('Failed to load wallet state', e);
    } finally {
      setIsLoading(false);
    }
  }, [user, mode]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  const submitDeposit = async (
    amount: number,
    payment_reference: string,
    payment_method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer',
    evidence_url?: string
  ) => {
    if (!user) throw new Error('User not authenticated');
    const res = await api.deposits.create(user.id, amount, payment_reference, payment_method, evidence_url);
    await refreshWallet();
    return res;
  };

  const submitWithdrawal = async (
    amount: number,
    destination_reference: string,
    payment_method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer' = 'bkash'
  ) => {
    if (!user) throw new Error('User not authenticated');
    const res = await api.withdrawals.create(user.id, amount, destination_reference, payment_method, mode);
    await refreshWallet();
    return res;
  };

  return (
    <WalletContext.Provider
      value={{
        wallet,
        reservedItems,
        transactions,
        deposits,
        withdrawals,
        isLoading,
        refreshWallet,
        submitDeposit,
        submitWithdrawal,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error('useWallet must be used within a WalletProvider');
  return context;
};
