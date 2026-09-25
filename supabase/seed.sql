-- MacroBex Database-as-Code: Synthetic Demo Seed Data
-- Fully compatible with Supabase Auth and PostgreSQL 14+
-- Pre-configures Challenge Cases 1, 2, and 3.

-- 1. AUTH USERS (Synthetic development identities)
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'auth' and table_name = 'users') then
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_user_meta_data, created_at, updated_at
    )
    values
      ('a0000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@macrobex.com', crypt('AdminPass123!', gen_salt('bf')), now(), '{"full_name": "MacroBex Supervisor"}'::jsonb, now(), now()),
      ('a0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'tariq@macrobex.com', crypt('TraderPass123!', gen_salt('bf')), now(), '{"full_name": "Tariq Hasan"}'::jsonb, now(), now()),
      ('a0000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ayesha@macrobex.com', crypt('TraderPass123!', gen_salt('bf')), now(), '{"full_name": "Ayesha Rahman"}'::jsonb, now(), now())
    on conflict (id) do nothing;
  end if;
end;
$$;

-- 2. USER PROFILES
insert into public.profiles (id, email, full_name, role, account_status, verification_status, phone, created_at, updated_at)
values
  ('a0000000-0000-0000-0000-000000000000', 'admin@macrobex.com', 'MacroBex Supervisor', 'admin', 'active', 'approved', '+880 1911-998877', '2026-01-01 00:00:00+00', '2026-09-19 08:00:00+00'),
  ('a0000000-0000-0000-0000-000000000001', 'tariq@macrobex.com', 'Tariq Hasan', 'user', 'active', 'approved', '+880 1711-001122', '2026-08-15 09:30:00+00', '2026-09-18 14:20:00+00'),
  ('a0000000-0000-0000-0000-000000000002', 'ayesha@macrobex.com', 'Ayesha Rahman', 'user', 'active', 'pending', '+880 1812-334455', '2026-09-01 11:00:00+00', '2026-09-19 06:00:00+00')
on conflict (id) do update set
  role = excluded.role,
  verification_status = excluded.verification_status;

-- 3. ASSETS (Simulated tradable instruments)
insert into public.assets (id, symbol, name, current_price, previous_price, category, price_updated_at, is_active)
values
  ('ast_btc', 'BTC/BDT', 'Bitcoin', 7850000.00, 7720000.00, 'crypto', now(), true),
  ('ast_eth', 'ETH/BDT', 'Ethereum', 412500.00, 418000.00, 'crypto', now(), true),
  ('ast_sol', 'SOL/BDT', 'Solana', 17850.00, 16900.00, 'crypto', now(), true),
  ('ast_gold', 'XAU/BDT', 'Gold (per oz)', 284500.00, 283100.00, 'commodities', now(), true),
  ('ast_oil', 'BRENT/BDT', 'Brent Crude', 9850.00, 10120.00, 'commodities', now(), true),
  ('ast_usdeur', 'EUR/BDT', 'Euro / BDT', 131.25, 130.80, 'forex', now(), true)
on conflict (id) do update set
  current_price = excluded.current_price,
  previous_price = excluded.previous_price,
  price_updated_at = now();

-- 4. WALLETS (CHALLENGE CASE 1: Total = 10,000, Reserved = 3,000, Available = 7,000)
insert into public.wallets (id, user_id, account_type, total_balance, reserved_balance, currency)
values
  -- Tariq's Wallets
  ('10000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'main', 10000.00, 3000.00, 'BDT'),
  ('10000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'demo', 100000.00, 0.00, 'BDT'),
  -- Ayesha's Wallets
  ('10000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000002', 'main', 2500.00, 0.00, 'BDT'),
  ('10000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000002', 'demo', 100000.00, 0.00, 'BDT'),
  -- Admin Wallets
  ('10000000-0000-0000-0000-000000000005', 'a0000000-0000-0000-0000-000000000000', 'main', 0.00, 0.00, 'BDT'),
  ('10000000-0000-0000-0000-000000000006', 'a0000000-0000-0000-0000-000000000000', 'demo', 100000.00, 0.00, 'BDT')
on conflict (user_id, account_type) do update set
  total_balance = excluded.total_balance,
  reserved_balance = excluded.reserved_balance;

-- 5. TRADES (Supports Case 1: 2,000 BDT ETH position margin reservation)
insert into public.trades (
  id, user_id, asset_id, side, quantity, entry_price, closing_price,
  status, profit_loss, reserved_amount, account_type, opened_at, closed_at
)
values
  -- TRD-9021: Open position holding 2,000 BDT margin
  ('c0000000-0000-0000-0000-000000009021', 'a0000000-0000-0000-0000-000000000001', 'ast_eth', 'buy', 0.5, 410000.00, null, 'open', 1250.00, 2000.00, 'main', '2026-09-19 08:15:00+00', null),
  -- TRD-8840: Historical profitable BTC trade
  ('c0000000-0000-0000-0000-000000008840', 'a0000000-0000-0000-0000-000000000001', 'ast_btc', 'buy', 0.02, 7700000.00, 7820000.00, 'closed', 2400.00, 0.00, 'main', '2026-09-18 10:00:00+00', '2026-09-18 16:30:00+00'),
  -- TRD-8715: Historical closed oil trade
  ('c0000000-0000-0000-0000-000000008715', 'a0000000-0000-0000-0000-000000000001', 'ast_oil', 'sell', 10.0, 10100.00, 10190.00, 'closed', -900.00, 0.00, 'main', '2026-09-17 12:00:00+00', '2026-09-17 18:00:00+00')
on conflict (id) do nothing;

-- 6. WITHDRAWALS (Supports Case 1: 1,000 BDT pending withdrawal hold -> Total 2,000 + 1,000 = 3,000 reserved)
insert into public.withdrawals (
  id, user_id, amount, destination_reference, payment_method, status,
  reviewed_by, reviewed_at, reviewer_note, account_type, idempotency_key, created_at
)
values
  -- WD-8042: Pending withdrawal hold of 1,000 BDT
  ('d0000000-0000-0000-0000-000000008042', 'a0000000-0000-0000-0000-000000000001', 1000.00, '01711-001122', 'bkash', 'pending', null, null, null, 'main', 'idem_wd_8042_hold', '2026-09-19 09:40:00+00'),
  -- WD-7910: Completed historical withdrawal
  ('d0000000-0000-0000-0000-000000007910', 'a0000000-0000-0000-0000-000000000001', 1500.00, '01711-001122', 'bkash', 'approved', 'a0000000-0000-0000-0000-000000000000', '2026-09-15 15:10:00+00', 'Virtual payout confirmed and debited from available balance.', 'main', 'idem_wd_7910_completed', '2026-09-15 14:30:00+00')
on conflict (id) do nothing;

-- 7. DEPOSITS (CHALLENGE CASE 2: Duplicate payment reference across two accounts)
insert into public.deposits (
  id, user_id, amount, payment_reference, payment_method, evidence_url,
  submitted_amount, status, is_duplicate_reference, has_amount_mismatch,
  is_unclear_evidence, evidence_amount, reviewed_by, reviewed_at, reviewer_note, created_at
)
values
  -- DEP-101: Tariq submitted BKASH-99482X with blurry screenshot
  ('e0000000-0000-0000-0000-000000000101', 'a0000000-0000-0000-0000-000000000001', 5000.00, 'BKASH-99482X', 'bkash', '/evidence/sample_blurry_slip.png', 5000.00, 'pending', true, false, true, 5000.00, null, null, null, '2026-09-19 07:10:00+00'),
  -- DEP-102: Ayesha submitted same reference BKASH-99482X with amount mismatch (slip shows 2,500)
  ('e0000000-0000-0000-0000-000000000102', 'a0000000-0000-0000-0000-000000000002', 5000.00, 'BKASH-99482X', 'bkash', '/evidence/sample_mismatch_slip.png', 5000.00, 'pending', true, true, false, 2500.00, null, null, null, '2026-09-19 07:35:00+00'),
  -- DEP-098: Tariq approved deposit (Case 3 duplicate approval test target)
  ('e0000000-0000-0000-0000-000000000098', 'a0000000-0000-0000-0000-000000000001', 3000.00, 'NAGAD-55219M', 'nagad', '/evidence/valid_nagad_receipt.png', 3000.00, 'approved', false, false, false, 3000.00, 'a0000000-0000-0000-0000-000000000000', '2026-09-18 11:20:00+00', 'Verified reference and transaction ID with Nagad gateway ledger.', '2026-09-18 11:05:00+00')
on conflict (id) do nothing;

-- 8. TRANSACTIONS (Financial ledger with strict idempotency keys)
insert into public.transactions (
  id, user_id, type, amount, currency, reference, status,
  related_entity_type, related_entity_id, idempotency_key, account_type, note, created_at
)
values
  ('f0000000-0000-0000-0000-000000001001', 'a0000000-0000-0000-0000-000000000001', 'deposit', 10000.00, 'BDT', 'BKASH-88120X', 'completed', 'deposit', 'e0000000-0000-0000-0000-000000000091', 'idem_dep_88120x_1001', 'main', 'Initial verified virtual deposit', '2026-08-15 09:45:00+00'),
  ('f0000000-0000-0000-0000-000000001002', 'a0000000-0000-0000-0000-000000000001', 'trade_reservation', -2000.00, 'BDT', 'TRD-9021', 'completed', 'trade', 'c0000000-0000-0000-0000-000000009021', 'idem_res_trd_9021', 'main', 'Margin reservation for 0.5 ETH Buy position', '2026-09-19 08:15:00+00'),
  ('f0000000-0000-0000-0000-000000001003', 'a0000000-0000-0000-0000-000000000001', 'withdrawal', -1000.00, 'BDT', 'WD-8042', 'pending', 'withdrawal', 'd0000000-0000-0000-0000-000000008042', 'idem_wd_8042_hold', 'main', 'Pending withdrawal hold for bKash destination', '2026-09-19 09:40:00+00'),
  ('f0000000-0000-0000-0000-000000000995', 'a0000000-0000-0000-0000-000000000001', 'trade_profit', 2400.00, 'BDT', 'TRD-8840', 'completed', 'trade', 'c0000000-0000-0000-0000-000000008840', 'idem_pnl_trd_8840', 'main', 'Realized profit from BTC/BDT closed trade', '2026-09-18 16:30:00+00'),
  ('f0000000-0000-0000-0000-000000000990', 'a0000000-0000-0000-0000-000000000001', 'deposit', 3000.00, 'BDT', 'NAGAD-55219M', 'completed', 'deposit', 'e0000000-0000-0000-0000-000000000098', 'idem_dep_nagad_55219m', 'main', 'Deposit approved and credited', '2026-09-18 11:20:00+00')
on conflict (id) do nothing;

-- 9. VERIFICATION SUBMISSIONS (Synthetic KYC records)
insert into public.verification_submissions (
  id, user_id, identity_type, identity_reference, submitted_data,
  evidence_url, status, reviewed_by, reviewer_note, submitted_at, reviewed_at
)
values
  ('b0000000-0000-0000-0000-000000000501', 'a0000000-0000-0000-0000-000000000001', 'national_id', 'NID-1992-8829-1092', '{"dob": "1992-04-12", "father_name": "Rafiqul Hasan", "address": "Khulna Sadar, Khulna", "issue_date": "2016-08-10"}'::jsonb, '/evidence/sample_nid_front.png', 'approved', 'a0000000-0000-0000-0000-000000000000', 'Synthetic NID verified against mock verification ledger.', '2026-08-15 10:00:00+00', '2026-08-15 12:00:00+00'),
  ('b0000000-0000-0000-0000-000000000502', 'a0000000-0000-0000-0000-000000000002', 'passport', 'PASS-BD-8902182', '{"dob": "1995-11-23", "father_name": "Abdur Rahman", "address": "Sonadanga, Khulna", "issue_date": "2021-03-15"}'::jsonb, '/evidence/sample_passport.png', 'pending', null, null, '2026-09-19 06:00:00+00', null)
on conflict (id) do nothing;

-- 10. SUPPORT TICKETS (Connecting support issues to financial activity)
insert into public.support_tickets (
  id, user_id, subject, description, status, priority,
  related_transaction_id, related_trade_id, assigned_admin, admin_response, created_at
)
values
  ('80000000-0000-0000-0000-000000000301', 'a0000000-0000-0000-0000-000000000001', 'Balance explanation inquiry: 10,000 total vs 7,000 available', 'I noticed my account shows 10,000 BDT total balance, but my available balance is only 7,000 BDT. Could you please clarify what is holding the 3,000 BDT difference?', 'open', 'high', 'f0000000-0000-0000-0000-000000001002', 'c0000000-0000-0000-0000-000000009021', null, null, '2026-09-19 10:10:00+00'),
  ('80000000-0000-0000-0000-000000000280', 'a0000000-0000-0000-0000-000000000002', 'Deposit submission query (BKASH-99482X)', 'I deposited 5,000 BDT but made a typo in the screenshot voucher amount showing 2,500. Can you please check?', 'in_review', 'urgent', null, null, 'a0000000-0000-0000-0000-000000000000', 'Case under operator review. Duplicate reference detected and amount mismatch flagged for human decision.', '2026-09-19 08:00:00+00')
on conflict (id) do nothing;

-- 11. NOTIFICATIONS
insert into public.notifications (id, user_id, type, title, message, related_entity_type, related_entity_id, is_read, created_at)
values
  ('90000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'trade_status', 'Trade Executed: ETH/BDT Buy', 'Your order for 0.5 ETH was executed at 410,000 BDT. 2,000 BDT margin has been reserved.', 'trade', 'c0000000-0000-0000-0000-000000009021', false, '2026-09-19 08:15:00+00'),
  ('90000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000001', 'withdrawal_status', 'Withdrawal Pending Review', 'Withdrawal request #WD-8042 of 1,000 BDT is currently pending operator review. 1,000 BDT is held.', 'withdrawal', 'd0000000-0000-0000-0000-000000008042', false, '2026-09-19 09:40:00+00'),
  ('90000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000001', 'verification_status', 'Account Verification Approved', 'Your synthetic identity verification submission has been approved by the compliance team.', 'verification', 'b0000000-0000-0000-0000-000000000501', true, '2026-08-15 12:00:00+00')
on conflict (id) do nothing;

-- 12. AUDIT LOGS (INCIDENT & FINANCIAL RECONSTRUCTION)
insert into public.audit_logs (
  id, actor_id, actor_email, actor_role, action,
  entity_type, entity_id, previous_state, new_state, metadata, created_at
)
values
  ('70000000-0000-0000-0000-000000000901', 'a0000000-0000-0000-0000-000000000001', 'tariq@macrobex.com', 'user', 'WITHDRAWAL_SUBMITTED', 'withdrawal', 'd0000000-0000-0000-0000-000000008042', '{"available_balance": 8000.00, "reserved_balance": 2000.00}'::jsonb, '{"available_balance": 7000.00, "reserved_balance": 3000.00, "withdrawal_amount": 1000.00}'::jsonb, '{"destination": "bKash", "idempotency_key": "idem_wd_8042_hold"}'::jsonb, '2026-09-19 09:40:00+00'),
  ('70000000-0000-0000-0000-000000000895', 'a0000000-0000-0000-0000-000000000001', 'tariq@macrobex.com', 'user', 'TRADE_CREATED', 'trade', 'c0000000-0000-0000-0000-000000009021', '{"available_balance": 10000.00, "reserved_balance": 0.00}'::jsonb, '{"available_balance": 8000.00, "reserved_balance": 2000.00, "margin": 2000.00}'::jsonb, '{"symbol": "ETH/BDT", "side": "buy", "quantity": 0.5}'::jsonb, '2026-09-19 08:15:00+00'),
  ('70000000-0000-0000-0000-000000000870', 'a0000000-0000-0000-0000-000000000000', 'admin@macrobex.com', 'admin', 'DUPLICATE_REFERENCE_FLAGGED', 'deposit', 'e0000000-0000-0000-0000-000000000102', '{"status": "unflagged"}'::jsonb, '{"status": "pending", "flagged_duplicate_group": ["e0000000-0000-0000-0000-000000000101", "e0000000-0000-0000-0000-000000000102"]}'::jsonb, '{"reference": "BKASH-99482X", "reason": "Cross-account duplicate reference detected"}'::jsonb, '2026-09-19 07:36:00+00'),
  ('70000000-0000-0000-0000-000000000850', null, 'system@macrobex.internal', 'system', 'IDEMPOTENCY_PROTECTION_TRIGGERED', 'deposit', 'e0000000-0000-0000-0000-000000000098', '{"total_balance": 10000.00}'::jsonb, '{"total_balance": 10000.00, "rejected_second_credit": 3000.00}'::jsonb, '{"note": "Duplicate approval attempt rejected; balance left unchanged.", "idempotency_key": "idem_dep_nagad_55219m"}'::jsonb, '2026-09-18 11:21:00+00')
on conflict (id) do nothing;
