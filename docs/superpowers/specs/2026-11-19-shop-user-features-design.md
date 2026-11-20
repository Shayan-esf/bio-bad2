# Shop User-Side Enhancements Design Doc

**Date:** 2026-11-19  
**Status:** Approved  
**Topic:** Multi-item Cart, Advanced Filters, Coupons, Payment Gateway Simulation, Tracking & Invoices

---

## 1. Intent & The Why

Provide a complete, modern e-commerce user experience for the BioPad fitness store:
1. Users need to purchase multiple items together instead of buying 1 item at a time.
2. Users need to narrow down products using practical filters (in-stock only, price range, tags).
3. Users need to redeem discount coupons at checkout.
4. Users need clear payment choices: Online Payment Gateway (Shaparak simulation) vs. Offline / Card-to-Card.
5. Users need post-purchase utility: one-click postal tracking (`tracking.post.ir`), printable/downloadable invoice, and "Notify when in stock" subscription for out-of-stock items.

---

## 2. Non-Goals (Explicitly excluded by user)
- Reviews & Ratings (نظرات و امتیازها)
- Wishlist / Favorites (علاقه‌مندی‌ها)
- Global bottom navigation / TabBar modifications (ناوبری و کشف)

---

## 3. Architecture & Components

### 3.1 Cart Store & UI (`@domains/shop/hooks/useCartStore.js`, `CartSheet.jsx`)
- Persistent localStorage cart keyed by `biopad_shop_cart`.
- Item structure: `{ productId, offerId, productTitle, image, sellerId, sellerName, sellerType, price, originalPrice, qty, variant, maxStock, shippingCost }`.
- Grouping: Backend requires single seller per order. Cart groups items by `sellerId` and provides checkout action per seller package.
- Floating Cart Button badge on `ShopListingView` and `ProductDetailView` with total item count.
- In `ProductDetailView`: "افزودن به سبد" alongside "خرید مستقیم".

### 3.2 Advanced Catalog Filters (`CatalogFilterSheet.jsx`, `useShopProducts.js`)
- In-stock only toggle (`inStockOnly`).
- Price range (`minPrice`, `maxPrice`).
- Tag filters: multiselect chips based on available taxonomy tags from backend.
- Applied directly in client/server filtering pipeline.

### 3.3 Coupon Validation (`CheckoutSheet.jsx`, `shop-api.js`)
- Dedicated coupon input with apply/remove buttons.
- Connects to `POST /api/shop/coupons/validate`.
- Reflects calculated discount in order summary before submission.

### 3.4 Payment Method Selection (`CheckoutSheet.jsx`)
- Radio options:
  - Online Gateway (پرداخت اینترنتی شتاب / زرین‌پال آزمایشی) -> Instant mock payment modal / transition to paid.
  - Offline (کارت‌به‌کارت / هماهنگی با فروشنده) -> Unpaid order with instructions.

### 3.5 Post-Purchase Utilities (`ShopOrdersView.jsx`, `InvoiceSheet.jsx`)
- One-click Iran Post tracking button opening `https://tracking.post.ir/?id={trackingCode}`.
- Copy button for postal tracking code with toast.
- "مشاهده فاکتور" (Invoice button) opening `InvoiceSheet` displaying official order invoice with print trigger (`window.print()`).
- "موجود شد خبرم کن" on unavailable products saving alert preference with confirmation toast.
