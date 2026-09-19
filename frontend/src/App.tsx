import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Context Providers
import { AuthProvider } from './context/AuthContext';
import { MarketProvider } from './context/MarketContext';
import { WalletProvider } from './context/WalletContext';
import { ChallengeProvider } from './context/ChallengeContext';

// Layouts
import { AppLayout } from './layouts/AppLayout';
import { AdminLayout } from './layouts/AdminLayout';
import { AuthLayout } from './layouts/AuthLayout';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Core User Pages (16 total)
import { DashboardPage } from './pages/user/DashboardPage';
import { MarketsPage } from './pages/user/MarketsPage';
import { AssetDetailPage } from './pages/user/AssetDetailPage';
import { TradePage } from './pages/user/TradePage';
import { ActiveTradesPage } from './pages/user/ActiveTradesPage';
import { TradeHistoryPage } from './pages/user/TradeHistoryPage';
import { WalletPage } from './pages/user/WalletPage';
import { TransactionsPage } from './pages/user/TransactionsPage';
import { DepositPage } from './pages/user/DepositPage';
import { WithdrawalPage } from './pages/user/WithdrawalPage';
import { VerificationPage } from './pages/user/VerificationPage';
import { SupportPage } from './pages/user/SupportPage';
import { NotificationsPage } from './pages/user/NotificationsPage';
import { ProfilePage } from './pages/user/ProfilePage';

// Admin Pages (9 total)
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { UserReviewPage } from './pages/admin/UserReviewPage';
import { VerificationReviewPage } from './pages/admin/VerificationReviewPage';
import { DepositReviewPage } from './pages/admin/DepositReviewPage';
import { WithdrawalReviewPage } from './pages/admin/WithdrawalReviewPage';
import { TradeReviewPage } from './pages/admin/TradeReviewPage';
import { SupportManagementPage } from './pages/admin/SupportManagementPage';
import { AssetControlPage } from './pages/admin/AssetControlPage';
import { AuditLogsPage } from './pages/admin/AuditLogsPage';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <MarketProvider>
          <WalletProvider>
            <ChallengeProvider>
              <Routes>
                {/* Auth Routes */}
                <Route element={<AuthLayout />}>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                </Route>

                {/* Core User Routes (16 Pages) */}
                <Route element={<AppLayout />}>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/markets" element={<MarketsPage />} />
                  <Route path="/markets/:id" element={<AssetDetailPage />} />
                  <Route path="/trade" element={<TradePage />} />
                  <Route path="/trades/active" element={<ActiveTradesPage />} />
                  <Route path="/trades/history" element={<TradeHistoryPage />} />
                  <Route path="/wallet" element={<WalletPage />} />
                  <Route path="/transactions" element={<TransactionsPage />} />
                  <Route path="/deposit" element={<DepositPage />} />
                  <Route path="/withdraw" element={<WithdrawalPage />} />
                  <Route path="/verification" element={<VerificationPage />} />
                  <Route path="/support" element={<SupportPage />} />
                  <Route path="/notifications" element={<NotificationsPage />} />
                  <Route path="/profile" element={<ProfilePage />} />
                </Route>

                {/* Admin Management Routes (9 Pages) */}
                <Route element={<AdminLayout />}>
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="/admin/users" element={<UserReviewPage />} />
                  <Route path="/admin/verification" element={<VerificationReviewPage />} />
                  <Route path="/admin/deposits" element={<DepositReviewPage />} />
                  <Route path="/admin/withdrawals" element={<WithdrawalReviewPage />} />
                  <Route path="/admin/trades" element={<TradeReviewPage />} />
                  <Route path="/admin/support" element={<SupportManagementPage />} />
                  <Route path="/admin/assets" element={<AssetControlPage />} />
                  <Route path="/admin/audit-logs" element={<AuditLogsPage />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </ChallengeProvider>
          </WalletProvider>
        </MarketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;