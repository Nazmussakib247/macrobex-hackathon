export type UserRole = 'user' | 'admin';
export type AccountStatus = 'active' | 'suspended';
export type VerificationStatus = 'unverified' | 'pending' | 'approved' | 'rejected' | 'resubmission_required';
export type AccountMode = 'main' | 'demo';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  account_status: AccountStatus;
  verification_status: VerificationStatus;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export type AssetCategory = 'crypto' | 'forex' | 'commodities';

export interface Asset {
  id: string;
  symbol: string;
  name: string;
  current_price: number;
  previous_price: number;
  change_24h?: number;
  high_24h?: number;
  low_24h?: number;
  volume_24h?: number;
  category: AssetCategory;
  price_updated_at: string;
  is_active: boolean;
  sparkline?: number[];
  created_at?: string;
  updated_at?: string;
}

export interface Wallet {
  id: string;
  user_id: string;
  total_balance: number;
  reserved_balance: number;
  available_balance: number; // total_balance - reserved_balance
  currency: string; // 'BDT'
  account_type: AccountMode;
  created_at?: string;
  updated_at?: string;
}

export interface ReservedBalanceItem {
  id: string;
  type: 'trade_margin' | 'pending_withdrawal';
  reference: string;
  title: string;
  amount: number;
  created_at: string;
  details?: string;
}

export type TradeSide = 'buy' | 'sell';
export type TradeStatus = 'open' | 'closed' | 'cancelled';

export interface Trade {
  id: string;
  user_id: string;
  asset_id: string;
  asset_symbol: string;
  asset_name: string;
  side: TradeSide;
  quantity: number;
  entry_price: number;
  closing_price: number | null;
  status: TradeStatus;
  profit_loss: number;
  reserved_amount: number;
  account_type: AccountMode;
  opened_at: string;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
}

export type TransactionType =
  | 'deposit'
  | 'withdrawal'
  | 'trade_reservation'
  | 'trade_release'
  | 'trade_profit'
  | 'trade_loss'
  | 'adjustment';

export type TransactionStatus = 'pending' | 'completed' | 'rejected' | 'failed';

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  reference: string;
  status: TransactionStatus;
  related_entity_type?: string;
  related_entity_id?: string;
  idempotency_key: string;
  account_type: AccountMode;
  note?: string;
  created_at: string;
  updated_at: string;
}

export type DepositStatus = 'pending' | 'approved' | 'rejected' | 'resubmission_required';

export interface Deposit {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  amount: number;
  payment_reference: string;
  payment_method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer';
  evidence_url: string;
  submitted_amount: number;
  status: DepositStatus;
  reviewed_by?: string;
  reviewed_at?: string;
  reviewer_note?: string;
  is_duplicate_reference?: boolean;
  has_amount_mismatch?: boolean;
  is_unclear_evidence?: boolean;
  evidence_amount?: number;
  duplicate_reference_group?: string[];
  created_at: string;
  updated_at: string;
}

export type WithdrawalStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export interface Withdrawal {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  amount: number;
  destination_reference: string;
  payment_method: 'bkash' | 'nagad' | 'rocket' | 'bank_transfer';
  status: WithdrawalStatus;
  reviewed_by?: string;
  reviewed_at?: string;
  reviewer_note?: string;
  account_type: AccountMode;
  created_at: string;
  updated_at: string;
}

export interface VerificationSubmission {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  identity_type: 'national_id' | 'passport' | 'driving_license';
  identity_reference: string;
  submitted_data: {
    dob?: string;
    father_name?: string;
    address?: string;
    issue_date?: string;
  };
  evidence_url: string;
  status: VerificationStatus;
  reviewed_by?: string;
  reviewer_note?: string;
  submitted_at: string;
  reviewed_at?: string;
}

export type TicketStatus = 'open' | 'in_review' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface SupportTicket {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  related_transaction_id?: string;
  related_trade_id?: string;
  assigned_admin?: string;
  admin_response?: string;
  created_at: string;
  updated_at: string;
}

export type NotificationType =
  | 'deposit_status'
  | 'withdrawal_status'
  | 'trade_status'
  | 'verification_status'
  | 'support_update'
  | 'market_warning'
  | 'system';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  related_entity_type?: string;
  related_entity_id?: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string;
  actor_email: string;
  actor_role: 'user' | 'admin' | 'system';
  action: string;
  entity_type: string;
  entity_id: string;
  previous_state?: object | null;
  new_state?: object | null;
  metadata?: object;
  created_at: string;
}

export type MarketFeedHealth = 'healthy' | 'stale' | 'unavailable';

export interface MarketStatus {
  status: MarketFeedHealth;
  last_updated: string;
  staleness_seconds: number;
}

export interface AssistantResponse {
  answer: string;
  evidence: {
    total_balance?: number;
    available_balance?: number;
    reserved_balance?: number;
    reservations?: ReservedBalanceItem[];
    relevant_transactions?: string[];
    note?: string;
  };
  model: string;
  timestamp: string;
}
