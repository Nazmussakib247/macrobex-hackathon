# MacroBex AI Hackathon — Requirements & MVP

## Priority A — Core MVP

### Authentication & Authorization
- User registration/login
- Admin login
- Account status
- Verification status
- Role-based access control
- Admin-only operations must be protected

### Market & Trading
- Asset listing
- Asset details
- Simulated market movement
- Demo account with virtual funds
- Buy/sell simulated trades
- Active trades
- Completed trades
- Entry price
- Closing price
- Profit/loss
- Trading history

### Wallet
- Total balance
- Available balance
- Reserved balance
- Transaction history
- Deposit request
- Withdrawal request
- Payment/reference information
- Transaction status

### Admin Operations
- User review
- Verification review
- Deposit review
- Withdrawal review
- Trade review
- Asset review/control
- Support review
- Operational activity review
- Audit/event history

### Challenge Case 1
The system must explain the difference between total balance
and available balance using actual transaction/reserved-amount evidence.

If evidence is unavailable, the system must say so.

### Challenge Case 2
The system must identify duplicate payment references
and mismatched or unclear evidence.

The admin must be able to see:
- What requires review
- Why it requires review
- Available evidence
- Missing information

Final financial/identity decisions remain with an authorised human reviewer.

### Challenge Case 3
The system must safely handle:
- Duplicate deposit approval
- Pending withdrawal
- Stale market data
- Incorrect balance report

Requirements:
- Duplicate deposit must not update balance twice
- Withdrawal state must remain correct
- Stale market data must be clearly communicated
- Balance must remain correct
- Audit information must allow incident reconstruction

---

## Priority B — Secondary MVP

### Verification
- User submits verification information
- Pending state
- Admin review
- Approve
- Reject
- Resubmission

### Support
- Create support case
- View support status
- Admin review
- Connect support case with relevant activity

### Notifications
- Deposit status
- Withdrawal status
- Trade status
- Verification status

---

## Priority C — Polish

Only implement after Priority A and B are working:

- Advanced charts
- Advanced filtering
- Animations
- Extra profile features
- Additional dashboards
- Non-essential customization

---

## Development Rule

A working core flow is more important than a large number of incomplete features.

Priority order:

1. Correctness
2. Core user flow
3. Core admin flow
4. Challenge cases
5. Reliability
6. Auditability
7. Security/permissions
8. Usability
9. Visual polish