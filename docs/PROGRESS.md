# MacroBex Development & Architecture Progress

## 1. Database-as-Code Implementation (Completed)

A complete PostgreSQL / Supabase Database-as-Code layer has been built in `supabase/` matching `docs/DATA_MODEL.md` and `docs/API_CONTRACT.md`.

### Migration Files
1. **`supabase/migrations/001_initial_schema.sql`**:
   - Creates extensions (`pgcrypto`).
   - Creates the 11 core tables: `profiles`, `assets`, `wallets`, `trades`, `transactions`, `deposits`, `withdrawals`, `verification_submissions`, `support_tickets`, `notifications`, and `audit_logs`.
   - Data types: `UUID` primary keys (`gen_random_uuid()`), financial values stored in high-precision `NUMERIC(18, 2)`, trade quantities in `NUMERIC(18, 8)`. No floating-point types for monetary values.
   - Enforces wallet invariant: `available_balance` is a generated stored column (`total_balance - reserved_balance`).
   - Enforces CHECK constraints: `total_balance >= 0`, `reserved_balance >= 0`, `reserved_balance <= total_balance`, `current_price > 0`.
   - `deposits.payment_reference` is intentionally not globally unique, enabling detection and review of cross-account duplicate reference submissions.

2. **`supabase/migrations/002_indexes_constraints.sql`**:
   - Fast lookup indexes across user IDs, account modes, and chronological timestamps.
   - Case-insensitive functional index `deposits_reference_upper_idx on public.deposits(upper(payment_reference))` to power duplicate reference detection for Challenge Case 2.
   - Stale market feed lookup index `assets_price_updated_idx` on `public.assets(price_updated_at)`.
   - Ledger integrity and idempotency key indexes on `transactions(idempotency_key)` and `withdrawals(idempotency_key)`.
   - Entity-level audit trail indexing on `audit_logs(entity_type, entity_id, created_at desc)`.

3. **`supabase/migrations/003_functions_triggers.sql`**:
   - `set_updated_at()` trigger for automated timestamp updates across all mutable tables.
   - `handle_new_user()` trigger on `auth.users` to automatically initialize user profiles and both Main (0 BDT) and Demo (100,000 BDT) wallets.
   - `guard_profile_update()` trigger preventing non-admin users from escalating roles or mutating verification statuses.
   - Atomic stored procedures with `SECURITY DEFINER` and row-level locking (`FOR UPDATE`):
     - `submit_deposit()`: Scans and flags duplicate payment references across accounts; detects slip amount mismatches.
     - `approve_deposit()`: Enforces admin role, atomic balance credit, transaction idempotency, and state guards against double-approvals.
     - `reject_deposit()`: Rejection and resubmission workflows with reason capture and user notification.
     - `request_withdrawal()`: Verifies available balance and reserves funds atomically without overdrawing.
     - `approve_withdrawal()`: Admin disbursement, balance deduction, and hold settlement.
     - `reject_withdrawal()`: Rejection with automated release of reserved funds back to available balance.
     - `open_simulated_trade()`: Dynamic margin calculation, wallet reservation, and trade ledger registration.
     - `close_simulated_trade()`: Market price settlement, PnL realization, margin release, and wallet updates.
     - `detect_stale_assets()`: Evaluates asset feed staleness based on configurable time thresholds.
     - `log_audit()`: High-fidelity structured audit logging capturing previous state, new state, and metadata.

4. **`supabase/migrations/004_rls_policies.sql`**:
   - Enables Row Level Security (RLS) across all 11 core tables.
   - Users are strictly isolated to their own rows (`auth.uid() = user_id` or `auth.uid() = id`).
   - Privileged operations (financial approval, KYC decisioning, asset price administration) are restricted to operators verified by `public.is_admin()`.
   - Ledger tables (`transactions`, `audit_logs`) are append-only to guarantee non-repudiation.

5. **`supabase/seed.sql`**:
   - Pre-seeds synthetic demo accounts:
     - Admin: `admin@macrobex.com` (`a0000000-0000-0000-0000-000000000000`)
     - Tariq Hasan: `tariq@macrobex.com` (`a0000000-0000-0000-0000-000000000001`)
     - Ayesha Rahman: `ayesha@macrobex.com` (`a0000000-0000-0000-0000-000000000002`)
   - Pre-configures all three hackathon challenge cases:
     - **Challenge Case 1**: Tariq's Main wallet has Total: 10,000 BDT, Reserved: 3,000 BDT (2,000 margin on open trade `TRD-9021` + 1,000 hold on pending withdrawal `WD-8042`), Available: 7,000 BDT.
     - **Challenge Case 2**: Duplicate payment reference `BKASH-99482X` submitted by both Tariq (blurry voucher) and Ayesha (5,000 BDT submitted vs 2,500 BDT slip voucher). Both preserved and flagged.
     - **Challenge Case 3**: Deposit `DEP-098` already processed with idempotency key `idem_dep_nagad_55219m`; complete audit trail for state reconstruction; stale feed query helper.

6. **`supabase/README.md`**:
   - Complete documentation of architecture, local setup via Supabase CLI and Docker PostgreSQL, migration order, and cloud deployment.

---

## 2. Frontend Status

- **UI & Routes**: 16 user pages, 9 admin pages, responsive navigation, dark fintech design theme.
- **Client Architecture**: Modular React components, TypeScript interfaces matching the database schema, context providers for Auth, Wallet, Market, and Evaluator Challenge controls.
- **Persistence Boundary**: `frontend/src/lib/api.ts` provides local reactive simulation for offline/browser-only demonstrations and seamlessly switches to Supabase when `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are configured.

---

## 3. Remaining Tasks & Handoff Notes

1. **Supabase Integration Testing**: Connect a live Supabase project by populating `.env` and verify end-to-end data flow with the generated schema.
2. **Automated Backend Integration Tests**: Add integration tests verifying RLS policy denial when regular users attempt admin endpoints or other users' resources.
3. **Route-level Code Splitting**: Optimize the 503 kB initial bundle size using dynamic `React.lazy()` imports for admin views.
