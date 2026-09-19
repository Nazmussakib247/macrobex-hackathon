# Data Model

## 1. Profiles

Stores application user information.

Fields:
- id
- email
- full_name
- role
- account_status
- verification_status
- created_at
- updated_at

Roles:
- user
- admin

---

## 2. Assets

Stores simulated tradable assets.

Fields:
- id
- symbol
- name
- current_price
- previous_price
- price_updated_at
- is_active
- created_at
- updated_at

---

## 3. Wallets

Stores virtual account balance.

Fields:
- id
- user_id
- total_balance
- reserved_balance
- currency
- created_at
- updated_at

Concept:

available_balance = total_balance - reserved_balance

Available balance may be derived rather than independently
stored to reduce inconsistent state.

---

## 4. Trades

Stores simulated trades.

Fields:
- id
- user_id
- asset_id
- side
- quantity
- entry_price
- closing_price
- status
- profit_loss
- reserved_amount
- opened_at
- closed_at
- created_at
- updated_at

Possible status:
- open
- closed
- cancelled

Possible side:
- buy
- sell

---

## 5. Transactions

Central financial activity history.

Fields:
- id
- user_id
- type
- amount
- currency
- reference
- status
- related_entity_type
- related_entity_id
- idempotency_key
- created_at
- updated_at

Possible types:
- deposit
- withdrawal
- trade_reservation
- trade_release
- trade_profit
- trade_loss
- adjustment

---

## 6. Deposits

Stores deposit requests.

Fields:
- id
- user_id
- amount
- payment_reference
- payment_method
- evidence_url
- submitted_amount
- status
- reviewed_by
- reviewed_at
- reviewer_note
- created_at
- updated_at

Possible status:
- pending
- approved
- rejected
- resubmission_required

Important:
payment_reference should be checked for duplicate submissions.

---

## 7. Withdrawals

Stores withdrawal requests.

Fields:
- id
- user_id
- amount
- destination_reference
- status
- reviewed_by
- reviewed_at
- reviewer_note
- created_at
- updated_at

Possible status:
- pending
- approved
- rejected
- cancelled

Withdrawal approval must validate available/reserved balance.

---

## 8. Verification Submissions

Stores synthetic verification information.

Fields:
- id
- user_id
- identity_reference
- submitted_data
- evidence_url
- status
- reviewed_by
- reviewer_note
- submitted_at
- reviewed_at

Possible status:
- pending
- approved
- rejected
- resubmission_required

Final identity decision remains with an authorised human reviewer.

---

## 9. Support Tickets

Stores user support requests.

Fields:
- id
- user_id
- subject
- description
- status
- priority
- related_transaction_id
- related_trade_id
- assigned_admin
- admin_response
- created_at
- updated_at

Possible status:
- open
- in_review
- resolved
- closed

---

## 10. Notifications

Stores important user/admin notifications.

Fields:
- id
- user_id
- type
- title
- message
- related_entity_type
- related_entity_id
- is_read
- created_at

Examples:
- deposit_status
- withdrawal_status
- trade_status
- verification_status
- support_update
- market_warning

---

## 11. Audit Logs

Stores important system and administrative events.

Fields:
- id
- actor_id
- actor_role
- action
- entity_type
- entity_id
- previous_state
- new_state
- metadata
- created_at

Examples:
- LOGIN
- TRADE_CREATED
- TRADE_CLOSED
- DEPOSIT_SUBMITTED
- DEPOSIT_APPROVED
- DEPOSIT_REJECTED
- WITHDRAWAL_SUBMITTED
- WITHDRAWAL_APPROVED
- VERIFICATION_APPROVED
- VERIFICATION_REJECTED
- ADMIN_ACTION

Audit records should contain enough information to reconstruct
important incidents.

---

# Core Relationships

profiles 1 ─── 1 wallets

profiles 1 ─── N trades

profiles 1 ─── N transactions

profiles 1 ─── N deposits

profiles 1 ─── N withdrawals

profiles 1 ─── N verification_submissions

profiles 1 ─── N support_tickets

profiles 1 ─── N notifications

profiles 1 ─── N audit_logs

assets 1 ─── N trades

transactions may reference related trades,
deposits or withdrawals.

---

# Critical Integrity Rules

## Balance

available_balance = total_balance - reserved_balance

## Duplicate Financial Event

A financial event must have a unique idempotency key.

If the same event is received again:
- Do not apply the balance change again.
- Record the repeated attempt if appropriate.
- Preserve the original transaction.

## Withdrawal

A withdrawal must not exceed available balance.

## Trade Reservation

Opening a trade may reserve funds.

Closing/cancelling a trade must correctly release
or settle the reserved amount.

## Permissions

Users cannot perform admin-only operations.

Admins can review operational data according to their role.

## Auditability

Important financial and administrative state changes
must create audit records.