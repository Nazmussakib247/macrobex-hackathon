# MacroBex — Smart Mobile Trading Platform

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_%26_Database-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

> **MacroBex AI Hackathon Project**  
> A mobile-first, smart simulated trading platform with comprehensive user workflows, an administrative back-office, atomic financial balance guarantees, and verifiable audit trails.

---

## 1. Project Overview

**MacroBex** is a smart mobile-first simulated trading and financial operations platform designed for retail traders and compliance operators. Built to address real-world fintech challenges, the platform simulates trading across crypto, commodities, and foreign exchange using virtual funds, while providing complete transparency and auditability.

The application features:
- A responsive, mobile-first trading interface with interactive candlestick charts, live simulated order execution, and wallet management.
- An operator back-office for human-in-the-loop compliance (KYC review, deposit/withdrawal authorization, duplicate payment reference investigation, and dispute resolution).
- Strict database-enforced financial invariants, deterministic idempotency guards, and incident reconstruction via audit logs.
- An evidence-grounded AI Assistant drawer that explains account balances and holds directly from transactional records without hallucinating financial states.

> [!NOTE]
> **Simulation Scope**: This platform uses virtual funds and simulated market prices. No real-money transactions, live broker integrations, or production KYC gateways are involved.

---

## 2. Key Features

### Trader Experience (Mobile-First)
- **Account Segmentation**: Strict isolation between **Main Simulated Account** and **Practice Demo Account** (pre-funded with 100,000 BDT virtual funds).
- **Simulated Trading**: Market orders with dynamic margin reservation (5% margin for positions > 20,000 BDT), real-time PnL computation, and position closure.
- **Interactive Technical Charts**: Real-time candlestick charting powered by TradingView's `lightweight-charts`.
- **Transparent Wallet Model**: Clear separation between `total_balance`, `reserved_balance`, and `available_balance`.
- **Payment & Verification Workflows**: Virtual deposit submission (bKash, Nagad, Rocket, Bank Transfer) with receipt upload, withdrawal requests, and tiered synthetic identity verification.
- **Contextual AI Assistant**: Slide-out assistant drawer grounded in account evidence, with an offline graceful fallback.

### Administrative & Compliance Operations
- **User & KYC Review**: Operator verification decisions with identity document inspection.
- **Deposit Review & Duplicate Detection**: Automated cross-account detection of identical payment references, flagging blurry slips and amount discrepancies for human decision.
- **Withdrawal Management**: Review and disbursement workflows with atomic reserve-and-release mechanics.
- **Support Dispute Integration**: Customer support tickets directly linked to specific trades and transactions for rapid incident investigation.
- **Incident Audit Trail**: Structured event logging capturing actor identity, action type, before/after JSON snapshots, and metadata.

### Evaluator Challenge Cases (Pre-Configured)
The platform includes built-in scenarios and an interactive **Evaluator Toolbar** to demonstrate three critical challenge scenarios:
1. **Challenge Case 1 (Balance Explanation)**: Tariq Hasan holds 10,000 BDT total balance, with 3,000 BDT reserved (2,000 BDT margin on an open ETH trade + 1,000 BDT pending withdrawal hold), leaving exactly 7,000 BDT available. The AI assistant and UI explain the exact delta.
2. **Challenge Case 2 (Duplicate Payment Reference)**: Two separate accounts submit the same payment reference (`BKASH-99482X`). One submission features a blurry slip; the other features an amount mismatch (5,000 BDT submitted vs. 2,500 BDT on the receipt). Both submissions are preserved and highlighted for operator review.
3. **Challenge Case 3 (Idempotency & Stale Feed Guard)**: Demonstrates protection against duplicate deposit approvals (idempotency key violation), visual alerts when market price feeds exceed staleness thresholds, and full audit reconstruction.

---

## 3. System Architecture & Workflow

### High-Level Architecture

```mermaid
flowchart TD
    subgraph Client ["Frontend (Vite + React 19 + Tailwind CSS)"]
        UI["Mobile-First UI / Pages"]
        State["Context Providers (Auth, Wallet, Market, Challenge)"]
        Service["API Service Layer (lib/api.ts)"]
        LocalStore["Reactive Local Storage Fallback"]
    end

    subgraph Supabase ["Supabase Backend as a Service"]
        Auth["Supabase Auth (JWT)"]
        RPC["PostgreSQL Stored Procedures (Security Definer)"]
        RLS["Row Level Security (RLS) Engine"]
        DB[(PostgreSQL 15 Engine)]
    end

    UI --> State
    State --> Service
    Service -->|Online Mode| Auth
    Service -->|Online Mode| RPC
    Service -->|Offline / Demo Mode| LocalStore
    RPC --> RLS
    RLS --> DB
```

### Financial Balance & Reservation Workflow

```mermaid
sequenceDiagram
    autonumber
    actor User as Trader
    participant API as Service Layer
    participant DB as PostgreSQL Wallets
    participant Ledger as Transactions Ledger
    participant Audit as Audit Log

    User->>API: Place Buy Order / Request Withdrawal
    API->>DB: Lock Wallet Row (FOR UPDATE)
    Note over DB: Verify available_balance >= required_amount
    DB->>DB: Increment reserved_balance<br/>(available_balance automatically decreases)
    API->>Ledger: Insert Transaction (status: pending, idempotency_key: unique)
    API->>Audit: Record Audit Event (TRADE_CREATED / WITHDRAWAL_SUBMITTED)
    API-->>User: Success Notification & Updated Available Balance
```

---

## 4. Technologies & Tools

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React 19 (`react`, `react-dom`) | Component-driven UI rendering |
| **Language** | TypeScript 5.x | End-to-end type safety and contract integrity |
| **Build & Tooling** | Vite 8.3 (`@vitejs/plugin-react`) | High-speed ESM development and production bundling |
| **Styling** | Tailwind CSS v4 (`@tailwindcss/vite`) | Utility-first, mobile-responsive dark fintech theme |
| **Charts** | Lightweight Charts 5.2 | Financial candlestick and market data visualization |
| **Icons** | Lucide React | Clean, consistent icons across user and admin navigation |
| **Routing** | React Router DOM 7.18 | Client-side routing with nested layouts and route guards |
| **Database** | PostgreSQL 15 | Relational database, generated stored columns, ACID transactions |
| **BaaS / Platform** | Supabase (`@supabase/supabase-js`) | Authentication, Row Level Security, RPC stored procedures |
| **Code Quality** | ESLint 10, TypeScript-ESLint | Static analysis and code quality assurance |

---

## 5. Project Structure

```text
000_hackathon/
├── docs/                               # Architecture and specification documents
│   ├── API_CONTRACT.md                 # Endpoints, payloads, and response contracts
│   ├── ARCHITECTURE.md                 # Technical system architecture and design principles
│   ├── DATA_MODEL.md                   # Relational entities, attributes, and constraints
│   ├── PROGRESS.md                     # Development changelog and implementation status
│   ├── PROJECT_CONTEXT.md              # Hackathon scope and challenge scenario definitions
│   └── REQUIREMENTS.md                 # Functional requirements and priority tiers
├── frontend/                           # React + Vite application
│   ├── src/
│   │   ├── components/                 # Reusable UI components
│   │   │   ├── ai-assistant/           # Evidence-grounded AI Assistant drawer
│   │   │   ├── charts/                 # Candlestick chart component
│   │   │   ├── common/                 # Badges, Buttons, Cards, Inputs, Modals, Stats
│   │   │   └── navigation/             # Navbar, Sidebar, BottomNav, ChallengeBar
│   │   ├── context/                    # Auth, Wallet, Market, and Challenge contexts
│   │   ├── layouts/                    # AppLayout (User), AdminLayout, AuthLayout
│   │   ├── lib/                        # API client, Supabase config, mock data, market helpers
│   │   ├── pages/
│   │   │   ├── admin/                  # 9 Back-office operator review pages
│   │   │   ├── auth/                   # Login and Registration pages
│   │   │   └── user/                   # 14 User pages (Trading, Wallet, KYC, Support)
│   │   ├── types/                      # TypeScript definitions matching DATA_MODEL.md
│   │   ├── App.tsx                     # Route hierarchy configuration
│   │   └── main.tsx                    # React application entry point
│   ├── package.json                    # Frontend dependencies and npm scripts
│   ├── tsconfig.json                   # TypeScript project configuration
│   └── vite.config.ts                  # Vite build and Tailwind plugin configuration
├── supabase/                           # Database-as-Code layer
│   ├── migrations/
│   │   ├── 001_initial_schema.sql      # 11 Core tables, types, constraints, generated columns
│   │   ├── 002_indexes_constraints.sql # Lookup, composite, and duplicate detection indexes
│   │   ├── 003_functions_triggers.sql  # Atomic balance procedures, triggers, audit logging
│   │   └── 004_rls_policies.sql        # Row Level Security isolation policies
│   ├── seed.sql                        # Synthetic demo data pre-configuring Challenge Cases 1-3
│   └── README.md                       # Dedicated database deployment guide
├── .env.example                        # Template for environment variables
└── README.md                           # Master project documentation (this file)
```

---

## 6. Installation & Setup

### Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended)
- **Package Manager**: `npm` (v9+) or `yarn` / `pnpm`
- **Git**: Installed and configured
- *(Optional for database deployment)*: [Docker Desktop](https://www.docker.com/) or [Supabase CLI](https://supabase.com/docs/guides/cli)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd 000_hackathon
```

### 2. Install Frontend Dependencies
```bash
cd frontend
npm install
```

---

## 7. Environment Variables

The project includes an `.env.example` file in the root directory. To run against a live Supabase backend, create a `.env` file in the project root:

```bash
# In project root
cp .env.example .env
```

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Optional | Supabase project HTTPS URL | `https://xyzcompany.supabase.co` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Optional | Supabase public anonymous API key (`anon` key) | `eyJhbGciOi...` |

> [!IMPORTANT]
> **Hybrid Persistence Design**: If `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are left blank, MacroBex automatically boots into a **high-fidelity local simulation mode** powered by `localStorage`. All routes, trading simulations, evaluator challenge scenarios, and admin workflows operate seamlessly without requiring a live cloud database.
>
> **Security Guard**: Never expose the Supabase `service_role` secret key in client environment variables. The client application only uses the public publishable key.

---

## 8. Database Setup & Migrations

All database structures are version-controlled inside [`supabase/migrations/`](file:///e:/000_hackathon/supabase/migrations).

### Core Tables (11 Entities)
1. `profiles`: User accounts, KYC status, and application roles (`user` or `admin`).
2. `assets`: Tradable instruments with real-time simulated pricing and timestamp checks.
3. `wallets`: Total and reserved balances; `available_balance` is a generated stored column:
   $$\text{available\_balance} = \text{total\_balance} - \text{reserved\_balance}$$
4. `trades`: Open and closed simulated trade orders with margin reservation.
5. `transactions`: Append-only ledger with unique `idempotency_key` constraint.
6. `deposits`: Deposit requests with indexed `payment_reference` supporting cross-account duplicate detection.
7. `withdrawals`: Payout requests with atomic balance holds.
8. `verification_submissions`: KYC identity references, JSON document metadata, and review states.
9. `support_tickets`: Dispute resolution tickets linked directly to transaction or trade records.
10. `notifications`: Alert logs for trade executions, status updates, and compliance notes.
11. `audit_logs`: Immutable security log capturing actor, entity, before/after states, and metadata.

### Applying Migrations Locally (Supabase CLI)
```bash
# Start local Supabase containers (requires Docker)
supabase start

# Apply all migrations in order and seed demo data
supabase db reset
```

### Applying Migrations via Standard PostgreSQL (Docker / psql)
```bash
# Execute migrations in alphanumeric sequence
psql -h localhost -U postgres -d postgres -f supabase/migrations/001_initial_schema.sql
psql -h localhost -U postgres -d postgres -f supabase/migrations/002_indexes_constraints.sql
psql -h localhost -U postgres -d postgres -f supabase/migrations/003_functions_triggers.sql
psql -h localhost -U postgres -d postgres -f supabase/migrations/004_rls_policies.sql

# Seed synthetic demo data
psql -h localhost -U postgres -d postgres -f supabase/seed.sql
```

*For complete details, refer to the [Supabase Database README](file:///e:/000_hackathon/supabase/README.md).*

---

## 9. Running the Project Locally

### Start Development Server
```bash
cd frontend
npm run dev
```
The application will launch at `http://localhost:5173`.

### Demo User Accounts
When running in local simulation mode or seeded database mode, use the following pre-configured credentials (or use the **Evaluator Toolbar** at the top of the screen to switch roles instantly):

| Role | Email | Password | Pre-configured State |
|---|---|---|---|
| **Trader (User)** | `tariq@macrobex.com` | `TraderPass123!` | 10,000 BDT total balance, 3,000 BDT reserved (Case 1), open ETH trade |
| **Trader (User)** | `ayesha@macrobex.com` | `TraderPass123!` | 2,500 BDT balance, pending deposit with voucher mismatch (Case 2) |
| **Administrator** | `admin@macrobex.com` | `AdminPass123!` | Full access to Back-Office review queues and audit logs |

---

## 10. Build & Production Deployment

### Production Build
To validate TypeScript compilation and create an optimized production bundle:
```bash
cd frontend
npm run build
```
Build outputs are generated in `frontend/dist/`.

### Preview Production Build
```bash
cd frontend
npm run preview
```

### Static Host Deployment (Vercel / Netlify / Cloudflare Pages)
- **Build Command**: `cd frontend && npm install && npm run build` (or configure root directory as `frontend`)
- **Output Directory**: `frontend/dist`
- **Environment Variables**: Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in your hosting dashboard.
- **SPA Routing**: The host must redirect all non-file requests to `/index.html` (e.g., standard `_redirects` or `vercel.json` rewrite rule).

---

## 11. API & Service Overview

The frontend service layer in [`frontend/src/lib/api.ts`](file:///e:/000_hackathon/frontend/src/lib/api.ts) exposes clean, asynchronous boundaries matching the specification in [`docs/API_CONTRACT.md`](file:///e:/000_hackathon/docs/API_CONTRACT.md):

```text
POST   /api/auth/login                  # Authenticate user and retrieve session
POST   /api/auth/register               # Provision profile and default wallets
GET    /api/wallet                      # Retrieve total, reserved, and available balances
GET    /api/trades/active               # Retrieve open positions with unrealized PnL
POST   /api/trades                      # Execute simulated trade and lock margin
POST   /api/trades/:id/close            # Close trade, realize PnL, and release margin
POST   /api/deposits                    # Submit deposit with payment reference & slip
POST   /api/withdrawals                 # Submit withdrawal with balance reservation
POST   /api/verification/submit         # Submit KYC synthetic identity documents
GET    /api/admin/deposits              # Retrieve pending deposits with duplicate warnings
POST   /api/admin/deposits/:id/approve  # Idempotent deposit approval and balance credit
GET    /api/admin/audit-logs            # Structured incident and financial audit trail
```

---

## 12. Security & Integrity Controls

- **Database-Enforced Invariants**: Balance reservation constraints (`reserved_balance <= total_balance`, `available_balance >= 0`) are evaluated by PostgreSQL CHECK constraints and generated columns, not client code.
- **Atomic Operations with Row Locking**: All balance-mutating procedures execute inside `SECURITY DEFINER` functions using `SELECT ... FOR UPDATE` locks to prevent race conditions.
- **Idempotency Protection**: Every financial event requires a unique idempotency key. Repeating an approved deposit transaction is rejected at the database level without modifying balances.
- **Row Level Security (RLS)**: PostgreSQL policies isolate traders to their own data rows (`auth.uid() = user_id`). Back-office procedures require `public.is_admin()` verification.
- **Auditable Non-Repudiation**: State transitions (e.g., trade creation, deposit review, withdrawal approval) record immutable audit logs with `actor_id`, `actor_role`, previous state, and new state.

---

## 13. UI Preview & Screenshots

| Trader Dashboard | Technical Chart & Trading |
|:---:|:---:|
| ![Trader Dashboard Placeholder](https://placehold.co/600x340/111827/38BDF8?text=Trader+Dashboard+UI) | ![Trading Screen Placeholder](https://placehold.co/600x340/111827/38BDF8?text=Candlestick+Chart+%26+Order+Form) |

| Admin Deposit Review (Duplicate Flag) | AI Assistant Balance Explanation |
|:---:|:---:|
| ![Admin Deposit Review Placeholder](https://placehold.co/600x340/111827/F87171?text=Admin+Duplicate+Reference+Review) | ![AI Assistant Drawer Placeholder](https://placehold.co/600x340/111827/34D399?text=Evidence-Grounded+AI+Assistant) |

---

## 14. Roadmap & Future Improvements

- [ ] **Automated Test Suite**: End-to-end integration tests using Playwright for core financial journeys (deposit approval, margin call, position closure).
- [ ] **Route-Level Code Splitting**: Implement dynamic `React.lazy()` chunking for administrative views to reduce initial JavaScript bundle size.
- [ ] **Live WebSockets**: Transition simulated market polling to Supabase Realtime channels for live order book updates.
- [ ] **Advanced Order Types**: Add simulated Stop-Loss and Take-Profit automated limit triggers.
- [ ] **Multi-Currency Support**: Expand virtual currency ledger beyond BDT to support USD and EUR simulated accounts.

---

## 15. Troubleshooting

### 1. `npm` Execution Errors on Windows PowerShell
- **Issue**: Running chained commands like `npm install && npm run dev` fails in Windows PowerShell with syntax errors.
- **Solution**: PowerShell requires a semicolon `;` instead of `&&`:
  ```powershell
  npm install; npm run dev
  ```
- Or run `npm.cmd` explicitly if system path resolution defaults to PowerShell execution policy wrappers.

### 2. Large JavaScript Chunk Advisory during `npm run build`
- **Issue**: Vite warns that `dist/assets/index-*.js` exceeds 500 kB.
- **Explanation**: This is an informational advisory caused by bundling comprehensive user views, 9 admin pages, and charting libraries into a single build chunk for hackathon zero-latency demonstration. It does not prevent compilation or deployment.

### 3. Application Shows Mock Data Instead of Supabase Data
- **Issue**: Application runs in local fallback mode despite creating a Supabase project.
- **Solution**: Ensure your `.env` file contains valid `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` values and does not contain placeholder strings. Restart the Vite development server after editing `.env`.

---

## 16. Contributors

- **MacroBex AI Hackathon Engineering Team**

---

## 17. License

This project is licensed under the [MIT License](https://opensource.org/licenses/MIT).
