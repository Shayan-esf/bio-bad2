# Shop Order Offline Payment & Receipt Flow Design Doc

**Date:** 2026-11-19  
**Status:** In Review  
**Topic:** End-to-end multi-step order flow with seller approval, card-to-card payment, receipt upload, and seller verification.

---

## 1. Intent & The Why

In Iranian e-commerce environments, online payment gateways (IPG) are frequently unavailable or inappropriate for custom coaching/supplement multi-vendor transactions. The standard operational model is **Card-to-Card (کارت‌به‌کارت)** with manual verification:
1. Customer registers order request.
2. Seller verifies stock, packaging feasibility, and shipping destination.
3. Seller approves the order, triggering payment instructions for the buyer.
4. Customer transfers funds and uploads proof of payment (فیش / رسید واریزی).
5. Seller inspects the receipt, verifies with bank records, approves, and transitions order into fulfillment/processing.
6. If the receipt is illegible or fraudulent, seller can reject it with a note and request re-upload.

---

## 2. Approaches Considered & Trade-offs

### Option 1 (Selected): Per-Seller Configured Bank Accounts with Order Snapshot
- **Mechanism:**
  - Platform admin configures bank info (Card #, Cardholder Name, IBAN, Bank Name) in Shop Settings.
  - Coaches configure bank info in their Coach Shop Console.
  - When seller approves initial order, current bank account info is snapshotted into `order.sellerBankInfo` to prevent past discrepancies if seller changes card later.
- **Pros:** Fast for buyers, zero friction for sellers upon each order confirmation, accurate audit trail.
- **Cons:** Sellers must set bank card once before their offers can receive approved orders.

### Option 2 (Discarded): Seller Enters Bank Details Per Order Approval
- **Mechanism:** Seller is prompted for card details each time they approve an order.
- **Trade-off:** High repetitive manual effort; prone to typos on mobile.

### Option 3 (Discarded): Single Central Platform Bank Account
- **Mechanism:** All payments go to one central platform account; platform later reconciles with coaches.
- **Trade-off:** Requires multi-party financial settlement engine, accounting overhead, and coach tax liability issues.

---

## 3. Detailed Order State Machine

### 3.1 Order Status Transitions (`order.status`)
```
[User submits in CheckoutSheet]
           │
           ▼
        pending ──(Seller/Admin Rejects)──► cancelled
           │
     (Seller/Admin Approves)
           │
           ▼
    awaiting_payment  ◄──┐
           │             │ (Seller Rejects Receipt)
     (User Uploads)      │
           ▼             │
    receipt_submitted ───┘
           │
     (Seller Confirms Receipt)
           │
           ▼
       processing (payment.status = 'paid')
           │
     (Seller Adds Tracking Code)
           │
           ▼
        shipped
           │
     (Seller Marks Delivered)
           │
           ▼
       delivered
```

### 3.2 Payment Statuses (`order.payment.status`)
- `unpaid`: Order newly created or awaiting initial approval.
- `pending_payment`: Initial order approved; waiting for buyer to pay and upload slip.
- `pending_verification`: Buyer uploaded receipt slip; waiting for seller review.
- `paid`: Seller approved receipt; funds confirmed.
- `refunded`: Order cancelled post-payment and money returned.

---

## 4. Technical Architecture & Component Changes

### 4.1 Backend (`api/modules/shop/routes.js`)
1. **Bank Info in Shop Settings & Coach Profile:**
   - Platform settings in `db.shopSettings.bankInfo = { cardNumber, cardHolder, iban, bankName }`.
   - Coach profile in `db.coaches[id].bankInfo = { cardNumber, cardHolder, iban, bankName }`.
   - Update endpoints for platform and coach settings to support these fields.
2. **Order Schema Enhancements:**
   - `sellerBankInfo`: `{ cardNumber, cardHolder, iban, bankName }` frozen at approval time.
   - `paymentReceipt`: `{ image: string (base64/dataURL or media path), refNumber: string, note: string, submittedAt: string }`.
   - `receiptRejections`: Array of `{ reason: string, rejectedAt: string, rejectedBy: string }`.
3. **Endpoints:**
   - `POST /api/shop/orders/approve-initial`: Transitions `pending` -> `awaiting_payment`, snapshots seller bank details into order.
   - `POST /api/shop/orders/receipt`: Buyer submits receipt image, refNumber, note. Transitions to `receipt_submitted` (and payment status `pending_verification`).
   - `POST /api/shop/orders/verify-receipt`: Seller/admin approves receipt. Transitions to `processing` (payment status `paid`).
   - `POST /api/shop/orders/reject-receipt`: Seller/admin rejects receipt with reason. Reverts status to `awaiting_payment` with feedback note.
   - Existing status routes updated to validate transitions with NEXT_STATUS map.

### 4.2 Frontend Core & State
1. **`frontend/src/domains/shop/lib/order-status.js`**:
   - Add status metadata for `awaiting_payment`, `receipt_submitted`, `processing`.
   - Add labels, icons, and chip styles for all states.
   - Update `canCancelOrder(status)` logic.
2. **`frontend/src/domains/shop/lib/shop-api.js`**:
   - Add API wrappers: `approveShopOrderInitial`, `uploadOrderReceipt`, `verifyOrderReceipt`, `rejectOrderReceipt`.
3. **`frontend/src/views/shop/ShopOrdersView.jsx`**:
   - Order card UI updates for `awaiting_payment`:
     - Bank details card (card number with copy button, cardholder name, bank name, amount).
     - Slip upload form: image dropzone/input, transaction reference number, optional note, submit button.
   - Order card UI for `receipt_submitted`:
     - Displays "رسید ارسال شد" badge with receipt thumbnail and timestamp.
   - Rejection alert: If previous receipt was rejected, show highlighted warning with seller's rejection reason and allow re-upload.
4. **`frontend/src/views/admin/tabs/AdminOrderDrawer.jsx` & `CoachShopConsole.jsx`**:
   - Initial approval button: "تأیید سفارش و درخواست پرداخت".
   - Receipt review panel:
     - Displays buyer's uploaded slip with zoom modal.
     - Displays transaction ref & submission time.
     - Two buttons: "تأیید رسید و شروع پردازش" & "رد فیش".
     - Rejection modal/prompt with reason input.
5. **Admin & Coach Bank Settings**:
   - `AdminShopSettingsPanel.jsx`: Add bank account inputs (Card, IBAN, Cardholder, Bank).
   - `CoachShopConsole.jsx`: Add coach shop bank account editor tab/section.

---

## 5. Verification & Quality Gates
1. Run `npm run test:arch` in `frontend/` (0 boundary/barrel errors).
2. Run `npm --prefix api test` (backend unit & architecture tests pass).
3. Verify route inventory check: `node api/scripts/route-inventory.mjs --check`.
4. Run `npm test` in `frontend/` to ensure no regression.
