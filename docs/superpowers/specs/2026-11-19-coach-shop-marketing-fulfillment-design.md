# Coach Shop Marketing, Trainee Ecosystem & Fulfillment Suite Design Doc

**Date:** 2026-11-19  
**Status:** Approved  
**Topic:** Comprehensive Coach Shop Enhancements: Coupons, Trainee Product Prescriptions, Printable Invoices/Labels, and Inventory & Shipping Settings  

---

## 1. Intent & The Why
The coach shop module currently handles basic product CRUD and order status workflows. However, coaches actively selling to their students and social media followers need:
1. **Marketing & Conversion**: Creating discount codes, special rates for active trainees, and promotional cards with shareable links/QR codes for Instagram and Telegram.
2. **Trainee Ecosystem Integration**: Prescribing supplements and workout gear directly from the trainee dossier (`dossier`) into the student's app with personalized dosage or recommendation notes.
3. **Fulfillment, Inventory & Documents**: Custom shipping fees, gym pickup options, low-stock warnings, and one-click printable official packing slips/invoices and postal shipping labels.

---

## 2. Selected Approach: Approach 2 (Sheet-Based Lightweight Architecture)
We evaluated three approaches:
- **Approach 1 (Multi-Tab Overhaul)**: Adding extra main tabs ("ابزارهای فروش", "کوپن‌ها") alongside "سفارش‌ها" and "کالاها".
- **Approach 2 (Sheet-Based Lightweight - Selected)**: Keeping the 2 primary tabs (`orders` and `products`) uncluttered, while housing coupons, shipping configs, and marketing tools inside accessible Action Sheets/Modals triggered from a header Settings button, order actions, and product card menus. Adding direct prescription triggers in `DossierActionsSheet`.
- **Approach 3 (Separate Sub-Pages in Router)**: Splitting coupons and fulfillment into separate standalone pages in the coach sidebar navigation.

**Why Approach 2:**  
Preserves the streamlined mobile-first layout of `CoachShopConsole`, reduces tab overload, and lets coaches handle marketing and fulfillment settings via fast bottom sheets without losing their place in active orders or catalog management.

---

## 3. Core Decisions & Resolution of Review Findings

1. **Prescription Catalog Scope (Decision: Option B)**:
   - Coaches can prescribe both **their own products/offers** and **official platform products (BioPad catalogue)**.
   - If a prescription contains items from different sellers (e.g. coach's supplement + platform gear), the checkout groups them cleanly by seller so the backend single-vendor rule (`sellerKeys.size > 1`) is satisfied transparently.
2. **Prescription Checkout Flow**:
   - Prescriptions render a dedicated `TraineePrescriptionModal` in the student app.
   - Shows coach recommendations, custom dosage/timing notes, and 1-tap checkout for the items.
3. **Coupon Scoping & Trainee Eligibility**:
   - Coach coupons apply only to products/offers sold by that coach (`seller.coachId === coupon.coachId`).
   - If `traineeOnly: true`, verification checks whether the buyer is a registered trainee of that coach (`db.trainees.some(t => (t.userId === user.id || t.phone === user.phone) && t.coachId === coachId)`).
4. **Gym Pickup Fulfillment Mechanics**:
   - Support `deliveryMethod: 'shipping' | 'pickup'`.
   - When pickup is selected, shipping fee is 0 and mandatory 10-digit postal code check is waived.
5. **Sender Address for Postal Shipping Labels**:
   - `coachShopSettings` stores official postal sender information: `senderName`, `senderPhone`, `senderAddress`, `senderPostalCode`.
   - Populates the Iran Post waybill label automatically on one-click print.
6. **Prescription Lifecycle**:
   - Stored in `db.shopPrescriptions`.
   - Statuses: `'active' | 'ordered' | 'dismissed'`.
   - When a student completes an order for prescribed items, the prescription status updates to `'ordered'`.

---

## 4. Goals, Non-Goals & Anti-Goals

### Goals
- **Coach Discount Coupons (`CoachShopCouponsSheet`)**:
  - Create, view, deactivate, and delete coupon codes.
  - Support percentage (`percent`) and fixed amount (`fixed` in Toman) discounts, expiration dates, min order requirements, and usage caps.
  - Trainee exclusivity flag (`traineeOnly`).
  - Backend validation endpoint: `POST /api/shop/coupons/validate`.
- **Product Sharing & Promo Card (`CoachProductShareModal`)**:
  - Generate copyable web link with UTM/coach referral tag.
  - Visual promo card preview with product image, price, discount badge, and QR code placeholder.
- **Trainee Product Prescription (`TraineeProductPrescribeSheet`)**:
  - Integrated into `DossierActionsSheet.jsx` and trainee dossier view.
  - Coach selects one or more products (coach's products or platform products), adds custom dosage/instructions or notes, and dispatches to trainee.
- **Printable Packing Slip & Postal Shipping Label (`CoachOrderInvoiceSheet`)**:
  - Professional Persian print template matching postal standards (`@media print`).
  - Invoice: Seller info, Buyer address & phone, item breakdown, price, coupon discount, payment status badge.
  - Postal Label: Detachable box label with sender address, recipient address, postal code, and tracking box.
- **Inventory & Shipping Configuration (`CoachShopSettingsSheet`)**:
  - Configure default shipping fee, free shipping threshold (خرید رایگان بالای X تومان), estimated delivery days, gym pickup option, and sender postal details.
  - Low-stock threshold setting with alert badge on products when `stock <= threshold`.

### Non-Goals
- Online bank gateway integration (Stripe/ZarinPal direct settlement) — remaining offline/manual settlement as per current architecture.
- Full multi-warehouse 3PL sync (Digikala seller API or Iran Post automated webhooks).

### Anti-Goals
- Cluttering the main coach panel navigation with multiple new top-level tabs.
- Hardcoded styles or breaking RTL/dark-mode conventions.

---

## 5. Architecture & Technical Specifications

### 5.1 Backend Endpoints (`api/modules/shop/routes.js`)
1. **Coupons**:
   - `GET /api/coach/shop/coupons`: List coach's coupons.
   - `POST /api/coach/shop/coupons`: Create/update a coupon code (`code`, `type`, `value`, `minOrder`, `expiresAt`, `maxUses`, `traineeOnly`).
   - `DELETE /api/coach/shop/coupons/{id}`: Delete coupon.
   - `POST /api/shop/coupons/validate`: Validation returning applied discount amount.
2. **Coach Shop Settings**:
   - `GET /api/coach/shop/settings`: Fetch coach's custom fulfillment & sender settings.
   - `PUT /api/coach/shop/settings`: Save shipping fee, free shipping threshold, gym pickup availability, sender postal details, and low stock threshold.
3. **Prescriptions**:
   - `POST /api/coach/shop/prescriptions`: Prescribe shop products to a trainee with optional note.
   - `GET /api/shop/prescriptions/trainee`: Trainee endpoint fetching active product prescriptions from their coach.
   - `POST /api/shop/prescriptions/dismiss`: Dismiss a prescription card.

### 5.2 Frontend Components (`frontend/src/domains/shop/components/`)
1. **`CoachShopSettingsSheet.jsx`**:
   - Opened from header settings icon in `CoachShopConsole`.
   - Section 1: Shipping & Fulfillment fees + In-Gym Pickup toggle + Sender postal details.
   - Section 2: Coupon management (active coupons list + add coupon dialog).
2. **`CoachOrderInvoiceSheet.jsx`**:
   - Triggered from `OrderDetailDrawer.jsx` ("چاپ فاکتور و برچسب پستی").
   - Pure CSS print preview with `window.print()` trigger.
3. **`CoachProductShareModal.jsx`**:
   - Triggered from product item menu in `CoachShopConsole`.
   - Direct link copy, Telegram/WhatsApp share links, and SVG QR code rendering.
4. **`TraineeProductPrescribeSheet.jsx`**:
   - Triggered from `DossierActionsSheet.jsx` and product card quick actions.
   - Pick trainee, select product(s) (coach's or platform's), add personalized note, and submit.
5. **Low-Stock Alerts in `CoachShopConsole.jsx`**:
   - Visual badge `کمبود موجودی (X عدد باقی‌مانده)` on products where `stock <= lowStockThreshold`.
   - Quick filter chip `out_or_low` in product filters.

---

## 6. Architectural Boundaries & Compliance
- Strictly follow `CLAUDE.md`:
  - Path aliases (`@domains/shop/index.js`, `@shared/*`, `@app/*`, `@views/*`).
  - No cross-layer relative imports.
  - Domain barrel encapsulation in `frontend/src/domains/shop/index.js` (no default export, no wildcard export).
  - All Persian texts formatted with Jalali dates (`persian-date.js`) and Persian numerals (`toPersianDigits`).
  - Tailwind CSS v4 utility classes and `dark:` variants.
  - Windows CRLF compatibility in `api/modules/shop/routes.js`.
  - Update route fixtures and inventory checks if new API routes are registered.

---

## 7. What's Left to the Builder
- Precise layout details of the printable invoice table.
- Exact default expiration period for coupon presets (e.g. 30 days vs 90 days).
- Toast messages and micro-interaction animations.
