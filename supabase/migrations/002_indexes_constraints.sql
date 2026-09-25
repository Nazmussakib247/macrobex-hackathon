-- MacroBex Database-as-Code Migration 002: Indexes & Constraints
-- Optimizes query performance, enforces referential speed, and supports duplicate detection.

-- 1. PROFILES INDEXES
create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_verification_idx on public.profiles (verification_status);

-- 2. ASSETS INDEXES
create index if not exists assets_symbol_idx on public.assets (upper(symbol));
create index if not exists assets_active_category_idx on public.assets (is_active, category);
create index if not exists assets_price_updated_idx on public.assets (price_updated_at);

-- 3. WALLETS INDEXES
create index if not exists wallets_user_account_idx on public.wallets (user_id, account_type);

-- 4. TRADES INDEXES
create index if not exists trades_user_account_status_idx on public.trades (user_id, account_type, status, opened_at desc);
create index if not exists trades_asset_idx on public.trades (asset_id);
create index if not exists trades_status_idx on public.trades (status);

-- 5. TRANSACTIONS INDEXES
create index if not exists transactions_user_account_created_idx on public.transactions (user_id, account_type, created_at desc);
create index if not exists transactions_related_entity_idx on public.transactions (related_entity_type, related_entity_id);
create index if not exists transactions_type_status_idx on public.transactions (type, status);

-- 6. DEPOSITS INDEXES
-- Case-insensitive lookup for duplicate payment references (Challenge Case 2)
create index if not exists deposits_reference_upper_idx on public.deposits (upper(payment_reference));
create index if not exists deposits_user_created_idx on public.deposits (user_id, created_at desc);
create index if not exists deposits_status_idx on public.deposits (status);
create index if not exists deposits_duplicate_flag_idx on public.deposits (is_duplicate_reference);

-- 7. WITHDRAWALS INDEXES
create index if not exists withdrawals_user_account_created_idx on public.withdrawals (user_id, account_type, created_at desc);
create index if not exists withdrawals_status_idx on public.withdrawals (status);

-- 8. VERIFICATION SUBMISSIONS INDEXES
create index if not exists verifications_user_submitted_idx on public.verification_submissions (user_id, submitted_at desc);
create index if not exists verifications_status_idx on public.verification_submissions (status);
create index if not exists verifications_reference_idx on public.verification_submissions (upper(identity_reference));

-- 9. SUPPORT TICKETS INDEXES
create index if not exists support_tickets_user_created_idx on public.support_tickets (user_id, created_at desc);
create index if not exists support_tickets_status_priority_idx on public.support_tickets (status, priority);
create index if not exists support_tickets_admin_idx on public.support_tickets (assigned_admin);
create index if not exists support_tickets_trade_idx on public.support_tickets (related_trade_id);
create index if not exists support_tickets_transaction_idx on public.support_tickets (related_transaction_id);

-- 10. NOTIFICATIONS INDEXES
create index if not exists notifications_user_unread_idx on public.notifications (user_id, is_read, created_at desc);

-- 11. AUDIT LOGS INDEXES
create index if not exists audit_logs_entity_created_idx on public.audit_logs (entity_type, entity_id, created_at desc);
create index if not exists audit_logs_actor_created_idx on public.audit_logs (actor_id, created_at desc);
create index if not exists audit_logs_action_idx on public.audit_logs (action, created_at desc);
