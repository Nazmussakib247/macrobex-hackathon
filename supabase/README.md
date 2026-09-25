# MacroBex — Database as Code (PostgreSQL & Supabase)

This directory contains the complete database-as-code layer for the **MacroBex Smart Mobile Trading Platform**. All table schemas, relational constraints, atomic financial functions, idempotency protections, row-level security (RLS) policies, and synthetic seed datasets are versioned as reproducible SQL migrations.

---

## 1. Directory Structure

```text
supabase/
├── migrations/
│   ├── 001_initial_schema.sql       # 11 core tables, data types, constraints, generated columns
│   ├── 002_indexes_constraints.sql  # Performance indexes, case-insensitive duplicate ref search
│   ├── 003_functions_triggers.sql   # Atomic balance ops, idempotency guards, audit logging
│   └── 004_rls_policies.sql         # Row Level Security (RLS) user isolation & admin policies
├── seed.sql                         # Synthetic data pre-configuring Challenge Cases 1, 2, and 3
└── README.md                        # Setup, local execution, and Supabase deployment guide
```

---

## 2. Core Entities (11 Tables)

| # | Table | Purpose | Key Constraints / Design Highlights |
|---|-------|---------|-------------------------------------|
| 1 | `profiles` | User identity & compliance status | Direct foreign key to `auth.users(id)`; admin-guarded role escalation |
| 2 | `assets` | Tradable instruments (Crypto, FX, Commodities) | Non-negative numeric prices; `price_updated_at` for stale-feed detection |
| 3 | `wallets` | Virtual balances for Main & Demo modes | `available_balance = total_balance - reserved_balance` generated stored column; `reserved <= total` check |
| 4 | `trades` | Simulated margin and spot positions | Margin reserved on open, released on close; strict closed-state check |
| 5 | `transactions` | Central financial audit ledger | `idempotency_key UNIQUE`; strict negative/positive flow tracking |
| 6 | `deposits` | Virtual deposit requests & proofs | `payment_reference` is **NOT globally unique** (allows Challenge Case 2 duplicate reference investigation) |
| 7 | `withdrawals` | Virtual payout requests | Balance reservation prevents overdrawing available funds; `idempotency_key UNIQUE` |
| 8 | `verification_submissions` | Synthetic KYC submissions | JSONB payload, human reviewer audit trail |
| 9 | `support_tickets` | User dispute and support tickets | Direct foreign keys to `trades` and `transactions` for financial dispute linkage |
| 10 | `notifications` | User alerts and operational updates | Read/unread state, entity relationship references |
| 11 | `audit_logs` | Append-only security audit log | Captures actor ID, role, action, previous state, new state, and metadata |

---

## 3. Financial Integrity & Business Rules

1. **Balance Equation**:
   $$\text{available\_balance} = \text{total\_balance} - \text{reserved\_balance}$$
   This is computed at the PostgreSQL engine level via a generated stored column (`generated always as (total_balance - reserved_balance) stored`).
2. **Atomic Operations**:
   All balance updates, margin allocations, and payouts are executed within `SECURITY DEFINER` stored functions (`open_simulated_trade`, `close_simulated_trade`, `submit_deposit`, `approve_deposit`, `request_withdrawal`, `approve_withdrawal`, `reject_withdrawal`) using explicit row locking (`FOR UPDATE`).
3. **Strict Idempotency Protection**:
   All financial events require an `idempotency_key`. The `approve_deposit` function explicitly checks against existing processed transactions, preventing double-credits.
4. **Duplicate Reference Detection (Challenge Case 2)**:
   Deposit references are indexed with `upper(payment_reference)`. The `submit_deposit` procedure automatically scans for existing matching references across any account and sets `is_duplicate_reference = true` on both the new and existing submissions.
5. **Human-in-the-Loop Controls**:
   Automated processes never unilaterally verify accounts or approve withdrawals; approvals remain auditable operator actions.

---

## 4. Migration Execution Order

When deploying to a new PostgreSQL or Supabase instance, execute the SQL files in this exact sequence:

1. `migrations/001_initial_schema.sql`
2. `migrations/002_indexes_constraints.sql`
3. `migrations/003_functions_triggers.sql`
4. `migrations/004_rls_policies.sql`
5. *(Optional for demo/testing)* `seed.sql`

---

## 5. Local Setup & Execution

### Option A: Using Supabase CLI (Recommended)

1. **Install Supabase CLI** (if not already installed):
   ```bash
   # Via npm
   npm install -g supabase
   # Or via Scoop (Windows)
   scoop bucket add supabase https://github.com/supabase/scoop-bucket.git
   scoop install supabase
   ```

2. **Initialize and Start Local Supabase**:
   ```bash
   # From the project root
   supabase start
   ```

3. **Apply Migrations and Seed**:
   ```bash
   supabase db reset
   ```
   *Note: `supabase db reset` automatically applies all migrations in `supabase/migrations/` in alphanumeric order and then runs `supabase/seed.sql`.*

4. **Verify Local Status & Connection Details**:
   ```bash
   supabase status
   ```

---

### Option B: Using Standard PostgreSQL (Docker or Local Instance)

1. **Start a PostgreSQL Container**:
   ```bash
   docker run --name macrobex-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15
   ```

2. **Execute Migrations via `psql`**:
   ```bash
   psql -h localhost -U postgres -d postgres -f supabase/migrations/001_initial_schema.sql
   psql -h localhost -U postgres -d postgres -f supabase/migrations/002_indexes_constraints.sql
   psql -h localhost -U postgres -d postgres -f supabase/migrations/003_functions_triggers.sql
   psql -h localhost -U postgres -d postgres -f supabase/migrations/004_rls_policies.sql
   psql -h localhost -U postgres -d postgres -f supabase/seed.sql
   ```

---

## 6. Supabase Cloud Deployment

1. **Create a Project** in [Supabase Dashboard](https://database.new).
2. **Link the Project** via Supabase CLI:
   ```bash
   supabase login
   supabase link --project-ref <your-project-id>
   ```
3. **Push Migrations**:
   ```bash
   supabase db push
   ```
4. **Seed Demo Data**:
   You can run `seed.sql` via the Supabase Dashboard **SQL Editor** or run:
   ```bash
   psql "<DATABASE_URL>" -f supabase/seed.sql
   ```

---

## 7. Environment Variables

Configure the frontend `.env` file (copied from `.env.example`) to connect to Supabase:

```env
# Frontend Environment Configuration
VITE_SUPABASE_URL=https://<your-project-id>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOi...<your-anon-publishable-key>
```

> **CRITICAL SECURITY NOTE**: Never place `SUPABASE_SERVICE_ROLE_KEY` in frontend environment files or client-side code. The browser application must only ever utilize the anonymous/publishable key. Privileged operations are guarded by Row Level Security (RLS) and `public.is_admin()` checks.

---

## 8. Challenge Cases Pre-configured in `seed.sql`

| Challenge Case | Scenario Details | Database Verification Query |
|----------------|------------------|-----------------------------|
| **Case 1: Balance Split** | Tariq Hasan (`a0000000-0000-0000-0000-000000000001`) holds 10,000 BDT total balance with 3,000 BDT reserved (2,000 margin on ETH trade `TRD-9021` + 1,000 pending withdrawal `WD-8042`), leaving 7,000 BDT available. | `SELECT total_balance, reserved_balance, available_balance FROM wallets WHERE user_id = 'a0000000-0000-0000-0000-000000000001' AND account_type = 'main';` |
| **Case 2: Duplicate Deposit Reference** | Tariq and Ayesha Rahman (`a0000000-0000-0000-0000-000000000002`) both submit deposit requests with payment reference `BKASH-99482X`. Tariq's voucher is blurry; Ayesha submitted 5,000 BDT but the slip shows 2,500 BDT. | `SELECT id, user_id, payment_reference, is_duplicate_reference, has_amount_mismatch, is_unclear_evidence FROM deposits WHERE upper(payment_reference) = 'BKASH-99482X';` |
| **Case 3: Idempotency & Audit Trail** | Deposit `DEP-098` (Ref `NAGAD-55219M`) is already approved and recorded with idempotency key `idem_dep_nagad_55219m`. Re-submitting approval is rejected. Complete audit trail allows full incident reconstruction. | `SELECT action, entity_type, entity_id, previous_state, new_state FROM audit_logs ORDER BY created_at DESC;` |
