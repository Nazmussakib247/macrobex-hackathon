import React, { createContext, useContext, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';
import { useWallet } from './WalletContext';
import { useMarket } from './MarketContext';

interface ChallengeContextType {
  activeCase: number | null;
  isAiOffline: boolean;
  loadCase1: () => Promise<void>;
  loadCase2: () => Promise<void>;
  loadCase3: () => Promise<void>;
  toggleAiOffline: () => void;
  testDuplicateDepositApproval: () => Promise<{ success: boolean; message: string }>;
  resetPlatformState: () => Promise<void>;
}

const ChallengeContext = createContext<ChallengeContextType | undefined>(undefined);

export const ChallengeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeCase, setActiveCase] = useState<number | null>(null);
  const [isAiOffline, setIsAiOffline] = useState<boolean>(false);
  const { switchUser, setMode } = useAuth();
  const { refreshWallet } = useWallet();
  const { toggleStaleFeed, refreshAssets } = useMarket();

  // CASE 1: Balance Explanation
  // Total = 10,000 BDT, Available = 7,000 BDT, Reserved = 3,000 BDT
  const loadCase1 = async () => {
    setActiveCase(1);
    setMode('main');
    await switchUser('usr_tariq_01');
    await refreshWallet();
  };

  // CASE 2: Duplicate Payment Reference & Evidence Mismatch
  // Two accounts submit "BKASH-99482X"
  const loadCase2 = async () => {
    setActiveCase(2);
    // Switch to admin view so evaluator can inspect Deposit Review
    await switchUser('usr_admin_00');
    await refreshWallet();
  };

  // CASE 3: Multi-failure / System Under Pressure
  // Stale market data + Pending withdrawal + Duplicate deposit protection
  const loadCase3 = async () => {
    setActiveCase(3);
    setMode('main');
    await switchUser('usr_tariq_01');
    toggleStaleFeed(true); // Force stale feed banner
    await refreshWallet();
  };

  // Test idempotency: attempts duplicate approval of deposit DEP-098
  const testDuplicateDepositApproval = async () => {
    try {
      // Attempt approval with already processed idempotency key
      await api.admin.reviewDeposit(
        'DEP-098',
        'approved',
        'usr_admin_00',
        'Second approval attempt',
        'dep_approval_DEP-098' // Already in processed keys!
      );
      await refreshWallet();
      return { success: false, message: 'Unsafe: Second approval was permitted!' };
    } catch (e: any) {
      await refreshWallet();
      return {
        success: true,
        message: e.message || 'Idempotency protection successfully blocked duplicate balance credit.',
      };
    }
  };

  const toggleAiOffline = () => {
    setIsAiOffline(prev => !prev);
  };

  const resetPlatformState = async () => {
    api.resetToDefaultScenarios();
    setActiveCase(null);
    setIsAiOffline(false);
    toggleStaleFeed(false);
    setMode('main');
    await switchUser('usr_tariq_01');
    await refreshWallet();
    await refreshAssets();
  };

  return (
    <ChallengeContext.Provider
      value={{
        activeCase,
        isAiOffline,
        loadCase1,
        loadCase2,
        loadCase3,
        toggleAiOffline,
        testDuplicateDepositApproval,
        resetPlatformState,
      }}
    >
      {children}
    </ChallengeContext.Provider>
  );
};

export const useChallenge = () => {
  const context = useContext(ChallengeContext);
  if (!context) throw new Error('useChallenge must be used within a ChallengeProvider');
  return context;
};
