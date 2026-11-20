# Admin Shop E-Commerce Complete Suite Design Doc

**Date:** 2026-11-19  
**Status:** Approved  
**Topic:** Comprehensive Admin Features for E-Commerce & Online Store Management

## 1. Intent & The Why
The existing shop system supports multi-vendor catalog management and basic order status changes. However, running a real production e-commerce store requires end-to-end operational capabilities: printing official packing invoices and shipping waybills for warehouses, exporting order data for logistics/accounting in Excel, quick batch inventory updates without opening modals, discount coupons with cart validation, multi-image product galleries, chronological filtering, and handling order cancellations/refunds with payment audit trails.

## 2. Core Functional Requirements

### 2.1 Printable Invoice & Shipping Label (`AdminOrderInvoiceSheet.jsx`)
- Professional Persian invoice matching Iranian e-commerce standards with `@media print` CSS rules.
- Contains:
  - Header: Logo / "پیش‌فاکتور و رسید سفارش", Order #, Persian date (Jalali).
  - Seller & Buyer info: Full name, phone, province, city, 10-digit postal code, exact delivery address.
  - Line items: Row #, product title, flavor/variant, qty, unit price, line total.
  - Financials: Subtotal, shipping cost, coupon discount, final paid/payable total.
  - Shipping Label / Waybill (برچسب پستی): Detachable printable postal box label with sender, recipient, and postal barcode placeholder.
- Action: Direct one-click print (`window.print()`).

### 2.2 Order Data CSV/Excel Export (`exportOrdersCsv`)
- One-click export button in `AdminShopTab.jsx` adhering to active order filters (status, search, date range).
- Prepend UTF-8 BOM (`﻿`) to ensure Microsoft Excel opens Persian characters without mojibake.
- Columns: شماره سفارش, تاریخ, نام خریدار, شماره موبایل, استان, شهر, نشانی پستی, کد پستی, نام فروشنده, وضعیت سفارش, وضعیت پرداخت, کد رهگیری, اقلام, مبلغ کل (تومان), یادداشت ادمین.

### 2.3 Quick Inline Stock & Price Edit
- In `AdminShopTab.jsx` products list, directly adjust stock and price for platform direct sales without launching the full modal.
- Includes quick-save button with loading indicator and toast feedback.

### 2.4 Shop Coupon System
- Admin management under Shop settings/coupons:
  - Create coupon: `code` (e.g. `OFF50`), `discountType` (`percent` | `fixed`), `discountValue`, `minOrderAmount`, `maxDiscount`, `expiresAt`, `usageLimit`, `active`.
  - Validate endpoint `POST /api/shop/coupons/validate`.
  - Storefront integration in `CheckoutSheet.jsx`: coupon input field, validation, discount line item, final total reduction.
  - Backend integration in `POST /api/shop/orders`: verifies coupon authenticity, computes discount, attaches coupon metadata to order record.

### 2.5 Multi-Image Product Gallery
- Support `images: string[]` in product schema and `normalizeProduct`.
- In `AdminProductModal.jsx`: multi-image manager (add URL, preview thumbnails, remove, mark as primary image).
- Backward compatible with existing single `image` string.

### 2.6 Order Date Range Filter
- Date range filtering in `AdminShopTab.jsx`:
  - `all` (همه زمان‌ها)
  - `today` (امروز)
  - `week` (۷ روز گذشته)
  - `month` (۳۰ روز گذشته)

### 2.7 Cancellation & Refund Workflow
- In `AdminOrderDrawer.jsx`:
  - When setting order status to `cancelled` or payment status to `refunded`, prompt for cancellation reason, refund amount, refund IBAN/card number, and transaction reference.
  - Persist under `order.refundDetails = { reason, amount, iban, refNumber, date }`.
  - Visible in order details drawer and invoice summary.

## 3. Architectural Invariants
- Adhere strictly to `boundaries.test.js` and `domain-barrels.test.js`.
- Cross-domain imports go through barrels (`@domains/shop/index.js`).
- Backend routes under `api/modules/shop/routes.js` follow existing patterns and maintain route inventory.
