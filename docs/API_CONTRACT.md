# API Contract

## Base

/api

All protected endpoints require authentication.

---

# Authentication

## POST /api/auth/register

Create a new user account.

### Request

{
  "email": "user@example.com",
  "password": "********",
  "full_name": "Demo User"
}

### Response

{
  "user_id": "...",
  "message": "Registration successful"
}

---

## POST /api/auth/login

Authenticate a user.

### Request

{
  "email": "user@example.com",
  "password": "********"
}

### Response

{
  "user": {},
  "session": {}
}

---

# Profile

## GET /api/profile

Get the authenticated user's profile.

---

# Assets

## GET /api/assets

Return active simulated assets.

### Response

[
  {
    "id": "...",
    "symbol": "BTC",
    "name": "Bitcoin",
    "current_price": 65000,
    "price_updated_at": "..."
  }
]

---

## GET /api/assets/:id

Return asset details and current simulated market state.

---

# Trading

## POST /api/trades

Create a simulated trade.

### Request

{
  "asset_id": "...",
  "side": "buy",
  "quantity": 0.01
}

### Response

{
  "trade_id": "...",
  "status": "open",
  "entry_price": 65000,
  "reserved_amount": 650
}

### Rules

- Validate user permission.
- Validate asset is active.
- Validate sufficient available balance.
- Reserve required funds.
- Create trade.
- Create transaction/audit event.

---

## GET /api/trades

Return authenticated user's trades.

---

## GET /api/trades/:id

Return trade details.

---

## POST /api/trades/:id/close

Close an active simulated trade.

### Response

{
  "trade_id": "...",
  "status": "closed",
  "closing_price": 65500,
  "profit_loss": 5
}

### Rules

- Only the owner or authorised system action can close the trade.
- Release/settle reserved funds correctly.
- Record transaction.
- Create audit event.

---

# Wallet

## GET /api/wallet

Return the authenticated user's wallet.

### Response

{
  "total_balance": 10000,
  "reserved_balance": 3000,
  "available_balance": 7000,
  "currency": "BDT"
}

---

## GET /api/transactions

Return the user's transaction history.

---

# Deposits

## POST /api/deposits

Submit a virtual deposit request.

### Request

{
  "amount": 5000,
  "payment_reference": "REF-12345",
  "payment_method": "mobile_banking",
  "evidence_url": "..."
}

### Rules

- Validate amount.
- Validate required reference.
- Detect duplicate payment references.
- Create pending deposit.
- Create audit event.

---

## GET /api/deposits

Return user's deposit requests.

---

# Withdrawals

## POST /api/withdrawals

Submit a virtual withdrawal request.

### Request

{
  "amount": 2000,
  "destination_reference": "WALLET-123"
}

### Rules

- Validate available balance.
- Do not allow withdrawal beyond available balance.
- Create pending withdrawal.
- Reserve required amount where appropriate.
- Create audit event.

---

## GET /api/withdrawals

Return user's withdrawal requests.

---

# Verification

## POST /api/verification

Submit synthetic verification information.

### Request

{
  "identity_reference": "SYNTH-001",
  "submitted_data": {},
  "evidence_url": "..."
}

---

## GET /api/verification

Return user's verification status.

---

# Support

## POST /api/support

Create a support ticket.

### Request

{
  "subject": "Balance issue",
  "description": "My available balance is incorrect."
}

---

## GET /api/support

Return user's support tickets.

---

# Notifications

## GET /api/notifications

Return important user notifications.

---

## PATCH /api/notifications/:id/read

Mark notification as read.

---

# AI Assistant

## POST /api/assistant

Ask an account-contextual question.

### Request

{
  "question": "Why is my available balance 7000?"
}

### Internal Flow

1. Identify authenticated user.
2. Retrieve relevant account data.
3. Retrieve relevant transactions/trades/reserved amounts.
4. Build evidence context.
5. Send evidence context to AI.
6. Return an evidence-based explanation.

### Rules

- AI must not invent account information.
- AI should state when required information is unavailable.
- AI does not approve financial transactions.
- AI does not make final identity-verification decisions.

---

# ADMIN API

All endpoints under /api/admin require admin authorization.

---

## GET /api/admin/users

List users for operational review.

---

## GET /api/admin/deposits

List deposit requests requiring review.

---

## GET /api/admin/deposits/:id

Return deposit details and evidence.

---

## POST /api/admin/deposits/:id/review

Review a deposit.

### Request

{
  "decision": "approve",
  "note": "Reference and evidence verified."
}

### Possible decisions

- approve
- reject
- request_resubmission

### Rules

- Admin authorization required.
- Final financial decision belongs to authorised reviewer.
- Record reviewer identity.
- Create audit event.
- Prevent duplicate approval from changing balance twice.

---

## GET /api/admin/withdrawals

List withdrawal requests.

---

## POST /api/admin/withdrawals/:id/review

Review a withdrawal.

### Request

{
  "decision": "approve",
  "note": "Balance verified."
}

### Rules

- Validate available/reserved balance.
- Admin authorization required.
- Record decision.
- Create audit event.

---

## GET /api/admin/verification

List verification submissions.

---

## POST /api/admin/verification/:id/review

Review verification.

### Request

{
  "decision": "approve",
  "note": "Information verified."
}

### Possible decisions

- approve
- reject
- request_resubmission

### Rules

- Admin authorization required.
- Record reviewer.
- Create audit event.

---

## GET /api/admin/trades

Review trading activity.

---

## GET /api/admin/support

Review support tickets.

---

## POST /api/admin/support/:id/respond

Respond to a support ticket.

---

## GET /api/admin/audit-logs

Return operational audit events.

---

# Market Data

## GET /api/market/status

Return simulated market feed status.

### Response

{
  "status": "healthy",
  "last_updated": "..."
}

Possible status:

- healthy
- stale
- unavailable

---

# Error Format

All API errors should follow:

{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message"
  }
}

---

# Authorization

User endpoints:

- Authenticated user only.
- User can access only their own data.

Admin endpoints:

- Admin role required.

Financial actions:

- Must pass server/service-level validation.

---

# Idempotency

Financial state-changing operations must support an idempotency key
or unique event/reference identifier.

If the same financial event is processed again:

- Do not apply the balance change twice.
- Preserve the original financial state.
- Record the repeated attempt when appropriate.
- Maintain an audit trail.

---

# Audit

Important state-changing operations should create an audit event.

Examples:

- LOGIN
- TRADE_CREATED
- TRADE_CLOSED
- DEPOSIT_SUBMITTED
- DEPOSIT_APPROVED
- DEPOSIT_REJECTED
- WITHDRAWAL_SUBMITTED
- WITHDRAWAL_APPROVED
- VERIFICATION_SUBMITTED
- VERIFICATION_APPROVED
- VERIFICATION_REJECTED
- ADMIN_ACTION