-- MacroBex Database-as-Code Migration 001: Initial Schema
-- Defines the 11 core tables and foundational schema structures.
-- Supabase & PostgreSQL 14+ compatible.

-- Ensure necessary cryptographic extensions
create extension if not exists pgcrypto;

-- 1. PROFILES
-- Directly tied to Supabase Auth users via auth.users(id)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null check (char_length(trim(full_name)) between 1 and 120),
  role text not null default 'user' check (role in ('user', 'admin')),
  account_status text not null default 'active' check (account_status in ('active', 'suspended')),
  verification_status text not null default 'unverified' check (verification_status in ('unverified', 'pending', 'approved', 'rejected', 'resubmission_required')),
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. ASSETS
-- Simulated market tradable assets (Crypto, Commodities, Forex)
create table if not exists public.assets (
  id text primary key,
  symbol text not null unique,
  name text not null,
  current_price numeric(18, 2) not null check (current_price > 0),
  previous_price numeric(18, 2) not null check (previous_price > 0),
  category text not null check (category in ('crypto', 'forex', 'commodities')),
  price_updated_at timestamptz not null default now(),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. WALLETS
-- Stores virtual funds for Main and Demo account modes.
-- available_balance = total_balance - reserved_balance is enforced via a generated stored column.
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  account_type text not null default 'main' check (account_type in ('main', 'demo')),
  total_balance numeric(18, 2) not null default 0.00 check (total_balance >= 0),
  reserved_balance numeric(18, 2) not null default 0.00 check (reserved_balance >= 0),
  available_balance numeric(18, 2) generated always as (total_balance - reserved_balance) stored,
  currency text not null default 'BDT' check (currency = 'BDT'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint wallets_reserved_le_total check (reserved_balance <= total_balance),
  constraint wallets_user_account_unique unique (user_id, account_type)
);

-- 4. TRADES
-- Simulated leveraged/spot trades. Open trades reserve margin balance.
create table if not exists public.trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  asset_id text not null references public.assets(id),
  side text not null check (side in ('buy', 'sell')),
  quantity numeric(18, 8) not null check (quantity > 0),
  entry_price numeric(18, 2) not null check (entry_price > 0),
  closing_price numeric(18, 2),
  status text not null default 'open' check (status in ('open', 'closed', 'cancelled')),
  profit_loss numeric(18, 2) not null default 0.00,
  reserved_amount numeric(18, 2) not null default 0.00 check (reserved_amount >= 0),
  account_type text not null default 'main' check (account_type in ('main', 'demo')),
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trades_closed_state_check check (
    (status = 'open' and closing_price is null and closed_at is null) or
    (status = 'closed' and closing_price is not null and closed_at is not null) or
    (status = 'cancelled' and closed_at is not null)
  )
);

-- 5. TRANSACTIONS
-- Central financial activity ledger with strict idempotency protection.
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('deposit', 'withdrawal', 'trade_reservation', 'trade_release', 'trade_profit', 'trade_loss', 'adjustment')),
  amount numeric(18, 2) not null,
  currency text not null default 'BDT' check (currency = 'BDT'),
  reference text not null,
  status text not null default 'completed' check (status in ('pending', 'completed', 'rejected', 'failed')),
  related_entity_type text check (related_entity_type is null or related_entity_type in ('deposit', 'withdrawal', 'trade', 'admin_adjustment')),
  related_entity_id text,
  idempotency_key text not null unique,
  account_type text not null default 'main' check (account_type in ('main', 'demo')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. DEPOSITS
-- Deposit requests with proof of transfer.
-- NOTE: payment_reference is intentionally NOT globally unique to allow representing Challenge Case 2 duplicate reference submissions.
create table if not exists public.deposits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(18, 2) not null check (amount > 0),
  payment_reference text not null check (char_length(trim(payment_reference)) > 0),
  payment_method text not null check (payment_method in ('bkash', 'nagad', 'rocket', 'bank_transfer')),
  evidence_url text not null default '',
  submitted_amount numeric(18, 2) not null check (submitted_amount > 0),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'resubmission_required')),
  is_duplicate_reference boolean not null default false,
  has_amount_mismatch boolean not null default false,
  is_unclear_evidence boolean not null default false,
  evidence_amount numeric(18, 2),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  reviewer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 7. WITHDRAWALS
-- Withdrawal requests with balance reservation on creation.
create table if not exists public.withdrawals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount numeric(18, 2) not null check (amount > 0),
  destination_reference text not null check (char_length(destination_reference) between 1 and 160),
  payment_method text not null check (payment_method in ('bkash', 'nagad', 'rocket', 'bank_transfer')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'cancelled')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  reviewer_note text,
  account_type text not null default 'main' check (account_type in ('main', 'demo')),
  idempotency_key text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. VERIFICATION SUBMISSIONS
-- Synthetic KYC/Identity verification records.
create table if not exists public.verification_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  identity_type text not null check (identity_type in ('national_id', 'passport', 'driving_license')),
  identity_reference text not null check (char_length(trim(identity_reference)) > 0),
  submitted_data jsonb not null default '{}'::jsonb,
  evidence_url text not null default '',
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'resubmission_required')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewer_note text,
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz
);

-- 9. SUPPORT TICKETS
-- User inquiry tickets linked to financial activity (trades/transactions).
create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null check (char_length(trim(subject)) > 0),
  description text not null check (char_length(trim(description)) > 0),
  status text not null default 'open' check (status in ('open', 'in_review', 'resolved', 'closed')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  related_transaction_id uuid references public.transactions(id) on delete set null,
  related_trade_id uuid references public.trades(id) on delete set null,
  assigned_admin uuid references public.profiles(id) on delete set null,
  admin_response text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. NOTIFICATIONS
-- In-app notifications for deposit, withdrawal, trade, and compliance events.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('deposit_status', 'withdrawal_status', 'trade_status', 'verification_status', 'support_update', 'market_warning', 'system')),
  title text not null,
  message text not null,
  related_entity_type text,
  related_entity_id text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 11. AUDIT LOGS
-- Immutable audit log capturing WHO, WHAT, WHEN, WHICH ENTITY, BEFORE, and AFTER.
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text not null default '',
  actor_role text not null check (actor_role in ('user', 'admin', 'system')),
  action text not null,
  entity_type text not null,
  entity_id text not null,
  previous_state jsonb,
  new_state jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
