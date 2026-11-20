# Admin Coach Freemium & Free Tier Settings Design

## Intent & The Why
Admin needs full, intuitive control over the coach freemium/free tier settings directly in the Admin Panel (under Coaches > Subscriptions & Packages). Specifically, the admin must be able to:
1. Increment/decrement and set the free trainee limit (سقف شاگردان رایگان) per coach from 0 up to any number with easy controls (+ / - steppers and quick presets).
2. Toggle and customize every feature and capability available in the base/free coach tier (e.g. exercise bank, diet bank, solar, video studio, shop, challenges).
3. Customize the marketing/benefit bullet points displayed on the coach panel for the free tier.
4. Ensure the backend and frontend dynamically honor these limits across all coaches immediately upon saving.

## Goals
- Provide a dedicated, prominent "Freemium & Base Plan Settings" card at the top of `AdminCoachPackagesTab.jsx`.
- Offer quick stepper buttons (`+` and `-`) along with direct numeric input and quick-select presets (5, 10, 15, 20, 30, unlimited/no-cap).
- Provide clear toggles for all coach capabilities for the Free tier, syncing with `config.packageFeatures.free`.
- Allow editing the bullet points for the Free tier (`config.planBullets.free`).
- Verify backend endpoint `POST /api/admin/coach-packages/save` and coach trainee limit checks (`api/modules/coach/management.js`) seamlessly handle saving and enforcement.
- Maintain RTL and Tailwind/CSS variables consistent with the existing admin design language.

## Non-Goals
- Changing the athlete/user subscription system (`AdminSubscription.jsx`).
- Creating separate standalone admin tabs when existing subtabs already house package management.

## Approaches Considered
1. **Integrated Freemium Section in Coach Packages Tab (Selected)**:
   Place a prominent, dedicated card at the top of the Coach Packages & Subscriptions tab in the Admin panel. Groups free trainee capacity, free features toggle matrix, and free plan bullets in a unified section. Saves cleanly via `/api/admin/coach-packages/save`.
2. **Dedicated Separate Admin Subtab**:
   Creating a brand new subtab in Coaches tab just for Freemium.
   *Trade-off*: Clutters sub-nav with too many tabs and disconnects freemium limits from PRO limits and festival pricing.

## What's Decided
- Approach 1 selected by user.
- Admin manages this directly inside Admin Panel > Coaches > Packages & Subscriptions (`AdminCoachPackagesTab.jsx`).
- Free trainee limit is easily incremented/decremented (+ / -) or typed directly.
- Free features matrix is clear and easily toggled.
