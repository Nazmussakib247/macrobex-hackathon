# MacroBex AI Hackathon — Project Context

## Project Goal

Build a working smart mobile trading application with an administrative
system that connects the major user and operational flows logically.

The application must be demonstrable and explainable.

## Simulation Scope

- Market data will be simulated.
- Funds will be virtual.
- Identity information will be synthetic.
- Payment information will be synthetic.
- No real-money transaction is required.
- No live broker execution is required.
- No production KYC connection is required.

## User Side

The user should be able to:

- Register and login
- View profile and account status
- View verification status
- Explore assets
- View simulated market movement
- Use a demo account with virtual funds
- Place simulated trades
- View active and completed trades
- Understand entry price, closing price, result and profit/loss
- Understand available balance
- Understand reserved balance
- View transaction history
- Submit deposit requests
- Submit withdrawal requests
- Submit verification information
- Use support functionality
- Receive useful status notifications
- Ask contextual questions about their own account/activity

## Admin Side

The admin should be able to:

- Review users
- Review verification submissions
- Review deposit requests
- Review withdrawal requests
- Review trade records
- Review payment/reference evidence
- Detect duplicate references
- Detect mismatched information
- Review inconsistent verification information
- Connect support cases with relevant transactions/activity
- Record reviewer decisions
- Communicate status
- Control/review assets
- Review operational activity
- Reconstruct important incidents through audit information

## Critical Challenge Cases

### Case 1 — Balance Explanation

Example:

Total balance = 10,000 BDT
Available balance = 7,000 BDT

The application must explain where the remaining
3,000 BDT is based on transaction/reserved-amount evidence.

If required information is unavailable, the system must clearly say so.

### Case 2 — Duplicate Payment Reference

Two accounts submit the same payment reference.

One evidence screenshot is unclear.
Another evidence amount does not match the submitted amount.

The admin system must show:

- What requires review
- Why it requires review
- Available evidence
- Missing information

Final financial and identity decisions remain with an authorised human reviewer.

### Case 3 — Multiple Failures

The system must handle:

- Duplicate deposit approval
- Pending withdrawal
- Stale market feed
- Incorrect balance report

The system must:

- Prevent the duplicate deposit from changing the balance twice
- Keep withdrawal state correct
- Clearly communicate stale market data
- Protect balance correctness
- Allow the operator to reconstruct what happened

## Reliability Requirements

- Duplicate financial events must not affect balance twice.
- Demo and simulated main-account balances must remain separate.
- Restricted operations require permission.
- AI service failure must not break essential workflows.
- Transactions, admin actions and system events must be traceable.

## Technical Requirements

### Frontend

- Responsive
- Mobile-first
- Clear state changes
- Reusable components

### Backend

Provide APIs or a service layer for:

- Users
- Wallet
- Trades
- Verification
- Admin operations

### Data

Use logical entities/tables/collections and relationships.

### Realtime

Use simulated updates, polling or a WebSocket-style approach.

The chosen approach must be explainable.

### Security

- Authentication
- Authorization
- Validation
- Admin-only action protection

## AI Principle

AI may:

- Explain account/activity information
- Extract information
- Detect/explain inconsistencies
- Assist review prioritization

AI must NOT make the final financial approval
or identity-verification decision.

## Development Principle

Prioritize:

1. Correctness
2. Working MVP
3. Challenge-case handling
4. Reliability
5. Auditability
6. Usability
7. Visual polish

Do not build unnecessary features before the core flows work.