# Architecture

## Overview

The application is a mobile-first smart trading platform with
user and administrative workflows.

The system uses a React frontend, Supabase services and
PostgreSQL as the primary data store.

## Frontend

- React
- Vite
- Tailwind CSS
- shadcn/ui
- Responsive/mobile-first design

## Backend / Service Layer

- Supabase
- Supabase Auth
- PostgreSQL
- Supabase Realtime
- Edge Functions where secure server-side logic is required

## Authentication

Supabase Auth handles authentication.

Authorization is enforced using roles and database/service-level
permission controls.

## Core Domains

### User
- Profile
- Account status
- Verification status

### Trading
- Assets
- Simulated market prices
- Trades
- Trade status
- Profit/loss

### Wallet
- Total balance
- Available balance
- Reserved balance
- Deposits
- Withdrawals
- Transactions

### Verification
- Verification submissions
- Review status
- Reviewer decisions

### Support
- Support tickets
- Ticket status
- Related activity

### Administration
- User review
- Verification review
- Deposit review
- Withdrawal review
- Trade review
- Asset management
- Operational activity

### Audit

Important user, financial and administrative actions generate
traceable audit events.

## Balance Model

The application keeps financial state separate and explicit.

Conceptually:

Available Balance = Total Balance - Reserved Balance

Balance-changing operations are performed through controlled
service/database logic rather than trusting frontend calculations.

## Idempotency

Financial events use a unique event/reference identifier.

If the same financial event is processed more than once,
the system must not apply the balance change twice.

## Market Data

Market prices are simulated.

The application can update prices through simulated polling
or realtime-style updates.

If the market data becomes stale, the UI must clearly indicate
that the displayed market information is stale.

## AI Assistant

AI is used as an assistance and explanation layer.

Flow:

User Question
→ identify relevant account context
→ retrieve database evidence
→ provide evidence to AI
→ generate explanation

AI does not independently invent financial state.

AI is not responsible for final financial approval or
identity-verification decisions.

## AI Failure Handling

Core workflows must remain usable when the AI service is unavailable.

AI is therefore an optional assistance layer, not a dependency
for core trading, wallet or administrative state changes.

## Security

- Authentication
- Role-based authorization
- Input validation
- Admin-only action protection
- Database/service-level permission enforcement

## Realtime Strategy

Use simulated market updates and realtime/polling mechanisms
where useful.

The chosen approach must be explainable during the demonstration.

## Audit Flow

Important actions:

User/Admin Action
→ Application Logic
→ Database State Change
→ Audit Event

Audit events should contain enough information to reconstruct
important incidents.