# Coach PRO Subscription via Card-to-Card Payment Flow

## Intent & The Why
Online payment gateways for Coach PRO subscription are temporarily disabled. Coaches need a reliable, friction-free way to upgrade to PRO by transferring funds card-to-card, submitting their payment slip/receipt screenshot, tracking review status, and having admin verify the transaction to activate PRO.

## Goals
1. **Coach PRO Payment Modal**: When clicking "شروع اشتراک PRO", open a modal showing platform card/bank details, pricing (monthly vs half-year), copy-to-clipboard buttons, image upload for receipt, reference number, and notes.
2. **Pending Request State for Coach**: When a coach submits a receipt, show an informative banner on `CoachPackagesPage` indicating pending verification, with receipt preview and option to cancel if needed.
3. **Admin Verification Queue**: In `AdminCoachPackagesTab`, add a dedicated tab/section for "درخواست‌های واریز PRO" displaying all pending, approved, and rejected requests with receipt image viewer, coach info, amount, and approve/reject actions.
4. **Instant Activation on Admin Approval**: When approved, immediately upgrade the coach to PRO (calculating expiry date, quotas, logging subscription event), update request status to approved, and save.
5. **Admin Bank Settings**: Allow admin to configure platform bank details (`bankName`, `cardNumber`, `cardHolder`, `shabaNumber`) for coach PRO payments in `db.coachPackageConfig.bankInfo`.

## Non-Goals
- Automated banking webhook reconciliation (manual review by admin).
- Re-enabling online gateway at this stage.

## Approaches Considered
1. **Direct chat/Telegram handover**: Coach contacts support via Telegram. (Too manual, leaves no in-app record or pending state).
2. **Dedicated Card-to-Card Request Pipeline (Selected)**: Structured request with receipt upload, admin approval queue, bank configuration, and atomic subscription activation upon approval.

## Backend Architecture
- **Storage**: `db.coachSubscriptionRequests = []` in database.
- **Coach Endpoints**:
  - `POST /api/coach/subscription/request-pro`: Submit slip (`cycle`, `amount`, `receiptImage`, `refNumber`, `note`).
  - `GET /api/coach/subscription/my-request`: Current active/pending request.
  - `POST /api/coach/subscription/cancel-request`: Cancel a pending request.
- **Admin Endpoints**:
  - `GET /api/admin/coach-subscriptions/requests`: List all subscription payment requests.
  - `POST /api/admin/coach-subscriptions/review`: Approve or reject (`requestId`, `action`, `rejectReason`). Approving upgrades coach to PRO.
  - `POST /api/admin/coach-packages/bank-info`: Update platform bank details in `coachPackageConfig.bankInfo`.
