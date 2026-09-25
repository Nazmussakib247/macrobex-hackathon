-- MacroBex Database-as-Code Migration 004: Row Level Security (RLS) Policies
-- Enforces row-level isolation between users and grants privileged operations to administrators.

-- 1. ENABLE RLS ON ALL 11 CORE TABLES
alter table public.profiles enable row level security;
alter table public.assets enable row level security;
alter table public.wallets enable row level security;
alter table public.trades enable row level security;
alter table public.transactions enable row level security;
alter table public.deposits enable row level security;
alter table public.withdrawals enable row level security;
alter table public.verification_submissions enable row level security;
alter table public.support_tickets enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;

-- 2. PROFILES POLICIES
create policy "profiles_select_policy" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "profiles_update_policy" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

create policy "profiles_insert_policy" on public.profiles
  for insert with check (id = auth.uid() or public.is_admin());

-- 3. ASSETS POLICIES
-- Public / authenticated users can view market quotes; only admins manage assets
create policy "assets_select_policy" on public.assets
  for select using (true);

create policy "assets_admin_all_policy" on public.assets
  for all using (public.is_admin())
  with check (public.is_admin());

-- 4. WALLETS POLICIES
-- Wallets are strictly readable by their owner or an administrator
create policy "wallets_select_policy" on public.wallets
  for select using (user_id = auth.uid() or public.is_admin());

create policy "wallets_admin_manage_policy" on public.wallets
  for all using (public.is_admin())
  with check (public.is_admin());

-- 5. TRADES POLICIES
create policy "trades_select_policy" on public.trades
  for select using (user_id = auth.uid() or public.is_admin());

create policy "trades_user_insert_policy" on public.trades
  for insert with check (user_id = auth.uid() or public.is_admin());

create policy "trades_user_update_policy" on public.trades
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- 6. TRANSACTIONS POLICIES
-- Financial ledger entries are readable by owner/admin; user insertions guarded
create policy "transactions_select_policy" on public.transactions
  for select using (user_id = auth.uid() or public.is_admin());

create policy "transactions_insert_policy" on public.transactions
  for insert with check (user_id = auth.uid() or public.is_admin());

-- 7. DEPOSITS POLICIES
create policy "deposits_select_policy" on public.deposits
  for select using (user_id = auth.uid() or public.is_admin());

create policy "deposits_user_insert_policy" on public.deposits
  for insert with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null);

create policy "deposits_admin_update_policy" on public.deposits
  for update using (public.is_admin())
  with check (public.is_admin());

-- 8. WITHDRAWALS POLICIES
create policy "withdrawals_select_policy" on public.withdrawals
  for select using (user_id = auth.uid() or public.is_admin());

create policy "withdrawals_user_insert_policy" on public.withdrawals
  for insert with check (user_id = auth.uid() and status = 'pending' and reviewed_by is null);

create policy "withdrawals_admin_update_policy" on public.withdrawals
  for update using (public.is_admin())
  with check (public.is_admin());

-- 9. VERIFICATION SUBMISSIONS POLICIES
create policy "verifications_select_policy" on public.verification_submissions
  for select using (user_id = auth.uid() or public.is_admin());

create policy "verifications_user_insert_policy" on public.verification_submissions
  for insert with check (user_id = auth.uid());

create policy "verifications_admin_update_policy" on public.verification_submissions
  for update using (public.is_admin())
  with check (public.is_admin());

-- 10. SUPPORT TICKETS POLICIES
create policy "tickets_select_policy" on public.support_tickets
  for select using (user_id = auth.uid() or public.is_admin());

create policy "tickets_user_insert_policy" on public.support_tickets
  for insert with check (user_id = auth.uid());

create policy "tickets_update_policy" on public.support_tickets
  for update using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- 11. NOTIFICATIONS POLICIES
create policy "notifications_select_policy" on public.notifications
  for select using (user_id = auth.uid() or public.is_admin());

create policy "notifications_update_policy" on public.notifications
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "notifications_insert_policy" on public.notifications
  for insert with check (user_id = auth.uid() or public.is_admin());

-- 12. AUDIT LOGS POLICIES
-- Users see audit logs related to their own actions; admins see full audit trail
create policy "audit_logs_select_policy" on public.audit_logs
  for select using (actor_id = auth.uid() or public.is_admin());

create policy "audit_logs_insert_policy" on public.audit_logs
  for insert with check (actor_id = auth.uid() or public.is_admin() or auth.uid() is not null);
