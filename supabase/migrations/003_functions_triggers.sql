-- MacroBex Database-as-Code Migration 003: Functions & Triggers
-- Implements business logic, atomic balance transitions, idempotency guards, and audit trail generation.

-- 1. UPDATED_AT TRIGGER FUNCTION
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Apply updated_at triggers
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger assets_set_updated_at before update on public.assets for each row execute function public.set_updated_at();
create trigger wallets_set_updated_at before update on public.wallets for each row execute function public.set_updated_at();
create trigger trades_set_updated_at before update on public.trades for each row execute function public.set_updated_at();
create trigger transactions_set_updated_at before update on public.transactions for each row execute function public.set_updated_at();
create trigger deposits_set_updated_at before update on public.deposits for each row execute function public.set_updated_at();
create trigger withdrawals_set_updated_at before update on public.withdrawals for each row execute function public.set_updated_at();
create trigger support_tickets_set_updated_at before update on public.support_tickets for each row execute function public.set_updated_at();

-- 2. SUPABASE AUTH USER PROVISIONING TRIGGER
-- Automatically creates a user profile and default wallets (main = 0, demo = 100,000) upon signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
begin
  v_full_name := coalesce(new.raw_user_meta_data ->> 'full_name', 'MacroBex Trader');
  if char_length(trim(v_full_name)) = 0 then
    v_full_name := 'MacroBex Trader';
  end if;

  insert into public.profiles (id, email, full_name, role, account_status, verification_status)
  values (new.id, coalesce(new.email, ''), v_full_name, 'user', 'active', 'unverified')
  on conflict (id) do nothing;

  insert into public.wallets (user_id, account_type, total_balance, reserved_balance, currency)
  values
    (new.id, 'main', 0.00, 0.00, 'BDT'),
    (new.id, 'demo', 100000.00, 0.00, 'BDT')
  on conflict (user_id, account_type) do nothing;

  return new;
end;
$$;

-- Trigger attached to auth.users (if auth schema exists)
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'auth' and table_name = 'users') then
    drop trigger if exists on_auth_user_created on auth.users;
    create trigger on_auth_user_created
      after insert on auth.users
      for each row execute function public.handle_new_user();
  end if;
end;
$$;

-- 3. ROLE AUTHORIZATION HELPER
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- 4. PROFILE SECURITY GUARD
-- Prevents ordinary users from escalating their own role or changing compliance status
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() and (
    new.role is distinct from old.role or
    new.account_status is distinct from old.account_status or
    new.verification_status is distinct from old.verification_status or
    new.email is distinct from old.email
  ) then
    raise exception 'Protected profile fields (role, account_status, verification_status) may only be changed by an administrator.';
  end if;
  return new;
end;
$$;

create trigger profiles_guard_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- 5. AUDIT LOGGING HELPER
create or replace function public.log_audit(
  p_action text,
  p_entity_type text,
  p_entity_id text,
  p_previous jsonb default null,
  p_new jsonb default null,
  p_metadata jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor_id uuid;
  v_actor_email text := 'system@macrobex.internal';
  v_actor_role text := 'system';
  v_audit_id uuid;
begin
  v_actor_id := auth.uid();

  if v_actor_id is not null then
    select coalesce(email, ''), role
    into v_actor_email, v_actor_role
    from public.profiles
    where id = v_actor_id;
  end if;

  insert into public.audit_logs (
    actor_id, actor_email, actor_role, action,
    entity_type, entity_id, previous_state, new_state, metadata
  )
  values (
    v_actor_id, v_actor_email, v_actor_role, p_action,
    p_entity_type, p_entity_id, p_previous, p_new, p_metadata
  )
  returning id into v_audit_id;

  return v_audit_id;
end;
$$;

-- 6. DEPOSIT SUBMISSION (Supports Challenge Case 2 Duplicate Reference Detection)
create or replace function public.submit_deposit(
  p_amount numeric,
  p_payment_reference text,
  p_payment_method text,
  p_evidence_url text default '',
  p_evidence_amount numeric default null,
  p_is_unclear_evidence boolean default false
)
returns public.deposits
language plpgsql
security definer
set search_path = public
as $$
declare
  v_clean_ref text;
  v_is_duplicate boolean := false;
  v_has_mismatch boolean := false;
  v_deposit public.deposits;
begin
  if auth.uid() is null then
    raise exception 'Authentication required to submit deposit';
  end if;

  if p_amount <= 0 then
    raise exception 'Deposit amount must be strictly positive';
  end if;

  v_clean_ref := upper(trim(p_payment_reference));
  if char_length(v_clean_ref) = 0 then
    raise exception 'Payment reference cannot be empty';
  end if;

  -- Challenge Case 2: Detect duplicate payment reference across accounts
  if exists (select 1 from public.deposits where upper(payment_reference) = v_clean_ref) then
    v_is_duplicate := true;
    -- Flag all existing submissions with this reference
    update public.deposits
    set is_duplicate_reference = true
    where upper(payment_reference) = v_clean_ref;
  end if;

  -- Check for amount mismatch against evidence
  if p_evidence_amount is not null and p_evidence_amount <> p_amount then
    v_has_mismatch := true;
  end if;

  insert into public.deposits (
    user_id, amount, payment_reference, payment_method, evidence_url,
    submitted_amount, status, is_duplicate_reference, has_amount_mismatch,
    is_unclear_evidence, evidence_amount
  )
  values (
    auth.uid(), p_amount, v_clean_ref, p_payment_method, coalesce(p_evidence_url, ''),
    p_amount, 'pending', v_is_duplicate, v_has_mismatch,
    p_is_unclear_evidence, coalesce(p_evidence_amount, p_amount)
  )
  returning * into v_deposit;

  -- Record audit trail
  perform public.log_audit(
    case when v_is_duplicate then 'DEPOSIT_SUBMITTED_DUPLICATE_FLAGGED' else 'DEPOSIT_SUBMITTED' end,
    'deposit',
    v_deposit.id::text,
    null,
    to_jsonb(v_deposit),
    jsonb_build_object('reference', v_clean_ref, 'duplicate_detected', v_is_duplicate, 'amount_mismatch', v_has_mismatch)
  );

  return v_deposit;
end;
$$;

-- 7. ATOMIC DEPOSIT APPROVAL (Supports Challenge Case 3 Idempotency Guard)
create or replace function public.approve_deposit(
  p_deposit_id uuid,
  p_idempotency_key text,
  p_reviewer_note text default 'Deposit verified and credited'
)
returns public.deposits
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deposit public.deposits;
  v_old_deposit jsonb;
  v_wallet public.wallets;
  v_old_wallet jsonb;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Only administrators can approve deposits.';
  end if;

  -- Challenge Case 3: Check transaction idempotency key
  if exists (select 1 from public.transactions where idempotency_key = p_idempotency_key) then
    raise exception 'IDEMPOTENCY_VIOLATION: Financial transaction with key % already processed.', p_idempotency_key;
  end if;

  -- Lock deposit row
  select * into v_deposit
  from public.deposits
  where id = p_deposit_id
  for update;

  if not found then
    raise exception 'Deposit not found';
  end if;

  if v_deposit.status <> 'pending' then
    raise exception 'INVALID_STATE: Deposit is % and cannot be approved again.', v_deposit.status;
  end if;

  v_old_deposit := to_jsonb(v_deposit);

  -- Lock wallet row
  select * into v_wallet
  from public.wallets
  where user_id = v_deposit.user_id and account_type = 'main'
  for update;

  if not found then
    raise exception 'User main wallet not found';
  end if;

  v_old_wallet := to_jsonb(v_wallet);

  -- Apply balance credit atomically
  update public.wallets
  set total_balance = total_balance + v_deposit.amount
  where id = v_wallet.id;

  -- Update deposit status
  update public.deposits
  set
    status = 'approved',
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    reviewer_note = p_reviewer_note
  where id = p_deposit_id
  returning * into v_deposit;

  -- Create idempotent transaction record
  insert into public.transactions (
    user_id, type, amount, currency, reference, status,
    related_entity_type, related_entity_id, idempotency_key, account_type, note
  )
  values (
    v_deposit.user_id, 'deposit', v_deposit.amount, 'BDT',
    v_deposit.payment_reference, 'completed', 'deposit',
    v_deposit.id::text, p_idempotency_key, 'main',
    'Deposit approved by administrator: ' || coalesce(p_reviewer_note, '')
  );

  -- Notify user
  insert into public.notifications (user_id, type, title, message, related_entity_type, related_entity_id)
  values (
    v_deposit.user_id, 'deposit_status', 'Deposit Approved',
    'Your deposit of ' || v_deposit.amount::text || ' BDT (Ref: ' || v_deposit.payment_reference || ') has been approved and credited.',
    'deposit', v_deposit.id::text
  );

  -- Audit log
  perform public.log_audit(
    'DEPOSIT_APPROVED',
    'deposit',
    v_deposit.id::text,
    v_old_deposit,
    to_jsonb(v_deposit),
    jsonb_build_object(
      'idempotency_key', p_idempotency_key,
      'wallet_before', v_old_wallet,
      'credited_amount', v_deposit.amount
    )
  );

  return v_deposit;
end;
$$;

-- 8. DEPOSIT REJECTION
create or replace function public.reject_deposit(
  p_deposit_id uuid,
  p_reviewer_note text,
  p_resubmission_required boolean default false
)
returns public.deposits
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deposit public.deposits;
  v_old_deposit jsonb;
  v_target_status text;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Only administrators can reject deposits.';
  end if;

  select * into v_deposit
  from public.deposits
  where id = p_deposit_id
  for update;

  if not found then
    raise exception 'Deposit not found';
  end if;

  if v_deposit.status <> 'pending' then
    raise exception 'Deposit is % and cannot be rejected.', v_deposit.status;
  end if;

  v_old_deposit := to_jsonb(v_deposit);
  v_target_status := case when p_resubmission_required then 'resubmission_required' else 'rejected' end;

  update public.deposits
  set
    status = v_target_status,
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    reviewer_note = p_reviewer_note
  where id = p_deposit_id
  returning * into v_deposit;

  -- Notify user
  insert into public.notifications (user_id, type, title, message, related_entity_type, related_entity_id)
  values (
    v_deposit.user_id, 'deposit_status',
    case when p_resubmission_required then 'Deposit Resubmission Required' else 'Deposit Rejected' end,
    'Your deposit request has been reviewed: ' || p_reviewer_note,
    'deposit', v_deposit.id::text
  );

  perform public.log_audit(
    case when p_resubmission_required then 'DEPOSIT_RESUBMISSION_REQUIRED' else 'DEPOSIT_REJECTED' end,
    'deposit',
    v_deposit.id::text,
    v_old_deposit,
    to_jsonb(v_deposit),
    jsonb_build_object('reviewer_note', p_reviewer_note)
  );

  return v_deposit;
end;
$$;

-- 9. WITHDRAWAL REQUEST (Atomic Balance Reservation)
create or replace function public.request_withdrawal(
  p_amount numeric,
  p_destination_reference text,
  p_payment_method text,
  p_account_type text,
  p_idempotency_key text
)
returns public.withdrawals
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wallet public.wallets;
  v_old_wallet jsonb;
  v_withdrawal public.withdrawals;
begin
  if auth.uid() is null then
    raise exception 'Authentication required for withdrawal';
  end if;

  if p_amount <= 0 then
    raise exception 'Withdrawal amount must be strictly positive';
  end if;

  if exists (select 1 from public.withdrawals where idempotency_key = p_idempotency_key) then
    raise exception 'IDEMPOTENCY_VIOLATION: Withdrawal request % already submitted.', p_idempotency_key;
  end if;

  -- Lock wallet
  select * into v_wallet
  from public.wallets
  where user_id = auth.uid() and account_type = p_account_type
  for update;

  if not found then
    raise exception 'Wallet not found for account type %', p_account_type;
  end if;

  -- Critical financial rule: cannot exceed available balance
  if v_wallet.available_balance < p_amount then
    raise exception 'INSUFFICIENT_AVAILABLE_BALANCE: Available % BDT is less than requested % BDT.',
      v_wallet.available_balance, p_amount;
  end if;

  v_old_wallet := to_jsonb(v_wallet);

  -- Atomically reserve balance (available_balance automatically decreases)
  update public.wallets
  set reserved_balance = reserved_balance + p_amount
  where id = v_wallet.id;

  insert into public.withdrawals (
    user_id, amount, destination_reference, payment_method, status,
    account_type, idempotency_key
  )
  values (
    auth.uid(), p_amount, p_destination_reference, p_payment_method, 'pending',
    p_account_type, p_idempotency_key
  )
  returning * into v_withdrawal;

  -- Log pending transaction
  insert into public.transactions (
    user_id, type, amount, currency, reference, status,
    related_entity_type, related_entity_id, idempotency_key, account_type, note
  )
  values (
    auth.uid(), 'withdrawal', -p_amount, 'BDT',
    v_withdrawal.id::text, 'pending', 'withdrawal',
    v_withdrawal.id::text, p_idempotency_key, p_account_type,
    'Withdrawal hold reserved for ' || p_payment_method || ' to ' || p_destination_reference
  );

  perform public.log_audit(
    'WITHDRAWAL_SUBMITTED',
    'withdrawal',
    v_withdrawal.id::text,
    null,
    to_jsonb(v_withdrawal),
    jsonb_build_object(
      'reserved_amount', p_amount,
      'wallet_before', v_old_wallet,
      'destination', p_destination_reference
    )
  );

  return v_withdrawal;
end;
$$;

-- 10. WITHDRAWAL APPROVAL (Atomic Debit & Release)
create or replace function public.approve_withdrawal(
  p_withdrawal_id uuid,
  p_reviewer_note text default 'Withdrawal approved and disbursed'
)
returns public.withdrawals
language plpgsql
security definer
set search_path = public
as $$
declare
  v_withdrawal public.withdrawals;
  v_old_withdrawal jsonb;
  v_wallet public.wallets;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Only administrators can approve withdrawals.';
  end if;

  select * into v_withdrawal
  from public.withdrawals
  where id = p_withdrawal_id
  for update;

  if not found or v_withdrawal.status <> 'pending' then
    raise exception 'Withdrawal not found or already processed';
  end if;

  v_old_withdrawal := to_jsonb(v_withdrawal);

  -- Lock wallet
  select * into v_wallet
  from public.wallets
  where user_id = v_withdrawal.user_id and account_type = v_withdrawal.account_type
  for update;

  -- Deduct from total and release reserved balance
  update public.wallets
  set
    total_balance = total_balance - v_withdrawal.amount,
    reserved_balance = reserved_balance - v_withdrawal.amount
  where id = v_wallet.id;

  update public.withdrawals
  set
    status = 'approved',
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    reviewer_note = p_reviewer_note
  where id = p_withdrawal_id
  returning * into v_withdrawal;

  -- Mark transaction completed
  update public.transactions
  set status = 'completed', note = 'Disbursed: ' || coalesce(p_reviewer_note, '')
  where related_entity_type = 'withdrawal' and related_entity_id = p_withdrawal_id::text;

  -- Notify user
  insert into public.notifications (user_id, type, title, message, related_entity_type, related_entity_id)
  values (
    v_withdrawal.user_id, 'withdrawal_status', 'Withdrawal Approved',
    'Your withdrawal of ' || v_withdrawal.amount::text || ' BDT to ' || v_withdrawal.destination_reference || ' has been approved.',
    'withdrawal', v_withdrawal.id::text
  );

  perform public.log_audit(
    'WITHDRAWAL_APPROVED',
    'withdrawal',
    v_withdrawal.id::text,
    v_old_withdrawal,
    to_jsonb(v_withdrawal),
    jsonb_build_object('reviewer_note', p_reviewer_note)
  );

  return v_withdrawal;
end;
$$;

-- 11. WITHDRAWAL REJECTION (Release Reserved Balance)
create or replace function public.reject_withdrawal(
  p_withdrawal_id uuid,
  p_reviewer_note text
)
returns public.withdrawals
language plpgsql
security definer
set search_path = public
as $$
declare
  v_withdrawal public.withdrawals;
  v_old_withdrawal jsonb;
  v_wallet public.wallets;
begin
  if not public.is_admin() then
    raise exception 'Unauthorized: Only administrators can reject withdrawals.';
  end if;

  select * into v_withdrawal
  from public.withdrawals
  where id = p_withdrawal_id
  for update;

  if not found or v_withdrawal.status <> 'pending' then
    raise exception 'Withdrawal not found or already processed';
  end if;

  v_old_withdrawal := to_jsonb(v_withdrawal);

  -- Lock wallet and release reservation back into available
  select * into v_wallet
  from public.wallets
  where user_id = v_withdrawal.user_id and account_type = v_withdrawal.account_type
  for update;

  update public.wallets
  set reserved_balance = reserved_balance - v_withdrawal.amount
  where id = v_wallet.id;

  update public.withdrawals
  set
    status = 'rejected',
    reviewed_by = auth.uid(),
    reviewed_at = now(),
    reviewer_note = p_reviewer_note
  where id = p_withdrawal_id
  returning * into v_withdrawal;

  update public.transactions
  set status = 'rejected', note = 'Rejected: ' || coalesce(p_reviewer_note, '')
  where related_entity_type = 'withdrawal' and related_entity_id = p_withdrawal_id::text;

  -- Notify user
  insert into public.notifications (user_id, type, title, message, related_entity_type, related_entity_id)
  values (
    v_withdrawal.user_id, 'withdrawal_status', 'Withdrawal Rejected',
    'Your withdrawal of ' || v_withdrawal.amount::text || ' BDT was rejected. Held funds have been released: ' || p_reviewer_note,
    'withdrawal', v_withdrawal.id::text
  );

  perform public.log_audit(
    'WITHDRAWAL_REJECTED',
    'withdrawal',
    v_withdrawal.id::text,
    v_old_withdrawal,
    to_jsonb(v_withdrawal),
    jsonb_build_object('reviewer_note', p_reviewer_note)
  );

  return v_withdrawal;
end;
$$;

-- 12. SIMULATED TRADE CREATION (Margin Reservation)
create or replace function public.open_simulated_trade(
  p_asset_id text,
  p_side text,
  p_quantity numeric,
  p_account_type text,
  p_idempotency_key text
)
returns public.trades
language plpgsql
security definer
set search_path = public
as $$
declare
  v_asset public.assets;
  v_wallet public.wallets;
  v_margin numeric(18, 2);
  v_trade public.trades;
begin
  if auth.uid() is null then
    raise exception 'Authentication required to open trade';
  end if;

  if p_quantity <= 0 then
    raise exception 'Trade quantity must be greater than zero';
  end if;

  if p_side not in ('buy', 'sell') then
    raise exception 'Trade side must be buy or sell';
  end if;

  select * into v_asset
  from public.assets
  where id = p_asset_id and is_active = true
  for share;

  if not found then
    raise exception 'Active asset % not found', p_asset_id;
  end if;

  -- 5% margin for positions above 20,000 BDT nominal value, else 100%
  v_margin := round(
    case
      when v_asset.current_price * p_quantity > 20000 then v_asset.current_price * p_quantity * 0.05
      else v_asset.current_price * p_quantity
    end, 2
  );

  select * into v_wallet
  from public.wallets
  where user_id = auth.uid() and account_type = p_account_type
  for update;

  if not found then
    raise exception 'Wallet not found';
  end if;

  if v_wallet.available_balance < v_margin then
    raise exception 'INSUFFICIENT_FUNDS: Available balance % BDT cannot cover required margin % BDT',
      v_wallet.available_balance, v_margin;
  end if;

  -- Reserve margin
  update public.wallets
  set reserved_balance = reserved_balance + v_margin
  where id = v_wallet.id;

  insert into public.trades (
    user_id, asset_id, side, quantity, entry_price, status,
    reserved_amount, account_type, opened_at
  )
  values (
    auth.uid(), p_asset_id, p_side, p_quantity, v_asset.current_price, 'open',
    v_margin, p_account_type, now()
  )
  returning * into v_trade;

  insert into public.transactions (
    user_id, type, amount, currency, reference, status,
    related_entity_type, related_entity_id, idempotency_key, account_type, note
  )
  values (
    auth.uid(), 'trade_reservation', -v_margin, 'BDT',
    v_trade.id::text, 'completed', 'trade',
    v_trade.id::text, p_idempotency_key, p_account_type,
    'Margin reservation for ' || p_side || ' ' || p_quantity::text || ' ' || v_asset.symbol
  );

  perform public.log_audit(
    'TRADE_CREATED',
    'trade',
    v_trade.id::text,
    null,
    to_jsonb(v_trade),
    jsonb_build_object('margin', v_margin, 'symbol', v_asset.symbol)
  );

  return v_trade;
end;
$$;

-- 13. SIMULATED TRADE CLOSURE (Settlement & Release)
create or replace function public.close_simulated_trade(
  p_trade_id uuid
)
returns public.trades
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trade public.trades;
  v_old_trade jsonb;
  v_asset public.assets;
  v_wallet public.wallets;
  v_closing_price numeric(18, 2);
  v_pnl numeric(18, 2);
begin
  select * into v_trade
  from public.trades
  where id = p_trade_id and user_id = auth.uid()
  for update;

  if not found or v_trade.status <> 'open' then
    raise exception 'Open trade % not found for caller', p_trade_id;
  end if;

  v_old_trade := to_jsonb(v_trade);

  select * into v_asset
  from public.assets
  where id = v_trade.asset_id
  for share;

  v_closing_price := v_asset.current_price;

  v_pnl := round(
    case
      when v_trade.side = 'buy' then (v_closing_price - v_trade.entry_price) * v_trade.quantity
      else (v_trade.entry_price - v_closing_price) * v_trade.quantity
    end, 2
  );

  select * into v_wallet
  from public.wallets
  where user_id = auth.uid() and account_type = v_trade.account_type
  for update;

  -- Release margin and credit/debit PnL
  update public.wallets
  set
    reserved_balance = reserved_balance - v_trade.reserved_amount,
    total_balance = total_balance + v_pnl
  where id = v_wallet.id;

  update public.trades
  set
    status = 'closed',
    closing_price = v_closing_price,
    profit_loss = v_pnl,
    closed_at = now()
  where id = p_trade_id
  returning * into v_trade;

  -- Release transaction
  insert into public.transactions (
    user_id, type, amount, currency, reference, status,
    related_entity_type, related_entity_id, idempotency_key, account_type, note
  )
  values (
    auth.uid(), 'trade_release', v_trade.reserved_amount, 'BDT',
    v_trade.id::text, 'completed', 'trade',
    v_trade.id::text, 'release_' || v_trade.id::text, v_trade.account_type,
    'Margin released from closed position'
  );

  -- PnL transaction
  if v_pnl <> 0 then
    insert into public.transactions (
      user_id, type, amount, currency, reference, status,
      related_entity_type, related_entity_id, idempotency_key, account_type, note
    )
    values (
      auth.uid(), case when v_pnl > 0 then 'trade_profit' else 'trade_loss' end,
      v_pnl, 'BDT', v_trade.id::text, 'completed', 'trade',
      v_trade.id::text, 'pnl_' || v_trade.id::text, v_trade.account_type,
      'Settled simulated PnL'
    );
  end if;

  perform public.log_audit(
    'TRADE_CLOSED',
    'trade',
    v_trade.id::text,
    v_old_trade,
    to_jsonb(v_trade),
    jsonb_build_object('closing_price', v_closing_price, 'profit_loss', v_pnl)
  );

  return v_trade;
end;
$$;

-- 14. STALE MARKET FEED DETECTOR (Challenge Case 3 Helper)
create or replace function public.detect_stale_assets(
  p_threshold_seconds int default 60
)
returns table (
  asset_id text,
  symbol text,
  name text,
  current_price numeric(18, 2),
  price_updated_at timestamptz,
  seconds_since_update numeric,
  is_stale boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    id as asset_id,
    symbol,
    name,
    current_price,
    price_updated_at,
    round(extract(epoch from (now() - price_updated_at))::numeric, 1) as seconds_since_update,
    (extract(epoch from (now() - price_updated_at)) > p_threshold_seconds) as is_stale
  from public.assets;
$$;

-- Explicitly configure execution privileges
revoke all on function public.submit_deposit from public;
revoke all on function public.approve_deposit from public;
revoke all on function public.reject_deposit from public;
revoke all on function public.request_withdrawal from public;
revoke all on function public.approve_withdrawal from public;
revoke all on function public.reject_withdrawal from public;
revoke all on function public.open_simulated_trade from public;
revoke all on function public.close_simulated_trade from public;
revoke all on function public.detect_stale_assets from public;

grant execute on function public.submit_deposit to authenticated;
grant execute on function public.approve_deposit to authenticated;
grant execute on function public.reject_deposit to authenticated;
grant execute on function public.request_withdrawal to authenticated;
grant execute on function public.approve_withdrawal to authenticated;
grant execute on function public.reject_withdrawal to authenticated;
grant execute on function public.open_simulated_trade to authenticated;
grant execute on function public.close_simulated_trade to authenticated;
grant execute on function public.detect_stale_assets to authenticated, anon;
