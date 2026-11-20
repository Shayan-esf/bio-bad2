# Gym Membership Auto-Deduction & Weekly Session History Design Spec

**Author:** Claude Code (Pair Programming with Shayan)  
**Date:** 2026-11-20  
**Status:** In Review  
**Topic:** Automatic session deduction on workout completion, dual remaining/attended stats card, and weekly session history breakdown component.

---

## 1. Context & Problem Statement

Currently:
1. **Auto-Deduction & Expiration Issue**:
   - `DEFAULT_MEMBERSHIP` in `membership-model.js` was hardcoded to `2026-10-01` -> `2026-11-01`. Since today is `2026-11-20`, default cards show as "منقضی" (expired), and workouts logged today are filtered out by `getAttendedWorkouts(S, startDate, endDate)` because `w.d > endDate`.
   - When a user finishes a workout in `finish-flow.jsx`, there is no feedback or explicit auto-deduction linkage informing them that a gym session has been deducted from their active membership.
   - `GymMembershipStatsCard` displayed `۵ از ۱۲ جلسه (۴۲٪)` which conflated attended count with remaining count, leading to ambiguity.

2. **Missing Granular Weekly Breakdown**:
   - `GymMembershipView` only had a simple progress bar in `MembershipAttendanceSection` without a full interactive session history component that breaks down each week (`هفته اول`, `هفته دوم`, `هفته سوم`, `هفته چهارم`, ...) showing exact workouts logged, dates, volumes, sets, and status.

---

## 2. Requirements & Architecture

### 2.1 Dynamic Membership Cycle & Session Deduction
- **Dynamic Active Cycle Helper**:
  - In `membership-model.js`, ensure `DEFAULT_MEMBERSHIP` or demo state provides a current valid rolling 30-day window when uninitialized, so new workouts logged in the app are within bounds and accurately counted.
  - `calculateMembershipStats` returns `attendedCount`, `remainingSessions`, `totalSessions`, `sessionProgressPct`, and `isExpired`.
- **Workout Completion Auto-Deduction (`finish-flow.jsx`)**:
  - When a user completes a workout via `doFinishWorkout`:
    - Check if active gym membership exists (`membershipOf(s)`).
    - If valid and not expired, calculate newly updated remaining sessions.
    - Show a dedicated Persian toast: e.g. `۱ جلسه از اشتراک باشگاه کسر شد (X جلسه باقی‌مانده)`.

### 2.2 Dual Counter in `GymMembershipStatsCard`
- Display both attended and remaining sessions cleanly:
  - e.g.: `۵ جلسه رفته · ۷ جلسه باقی‌مانده (از ۱۲)`
  - Persian digits formatting (`toPersianDigits`).
  - Active color tokens: green for remaining healthy count, amber for low sessions (<= 2), red for 0 sessions.
  - Preserves compact header, QR modal trigger, and direct navigation to `/membership`.

### 2.3 New Weekly Session History Component: `GymMembershipSessionHistory.jsx`
- **Location**: `frontend/src/domains/membership/components/GymMembershipSessionHistory.jsx`
- **Export**: Exported via `@domains/membership/index.js`
- **Integrated in**: `GymMembershipView.jsx`
- **Features**:
  - Computes all weeks from `startDate` to `endDate` (or 4 weekly blocks of the cycle).
  - Persian naming: `هفته اول`, `هفته دوم`, `هفته سوم`, `هفته چهارم`, etc.
  - Per-week metrics:
    - Number of attended sessions (e.g. `۳ جلسه`).
    - Date range formatted in Persian short dates (e.g. `۱ تا ۷ آبان`).
    - Status badge: `تکمیل شده` / `در حال انجام` / `بدون تمرین`.
  - Nested workout item cards:
    - Workout routine name or title.
    - Persian date and weekday name (e.g. `دوشنبه ۲ آبان`).
    - Total volume (kg) and completed sets.
    - Click to inspect workout details in `/history?focus=:id`.
  - Collapsible weeks (accordion behavior or expanded by default for active week).
  - Clean Tailwind CSS v4 + theme variables (`var(--surface)`, `var(--surface-2)`, `var(--sep)`, `var(--label)`, `var(--purple)`, `var(--green)`).

---

## 3. Implementation Steps

1. **Model & Logic updates (`membership-model.js`)**:
   - Ensure demo/default dates default to an active cycle around `todayISO()` when not explicitly customized.
   - Enhance `generateWeeklyAttendance` to include the workout objects belonging to each week (`items: [...]`), not just raw counts.
2. **Auto-Deduction Toast (`finish-flow.jsx`)**:
   - In `doFinishWorkout`, check `membershipOf` and show informative toast if a session was used.
3. **Card UI Refinement (`GymMembershipStatsCard.jsx`)**:
   - Update session badge & text to display both attended and remaining sessions clearly (`۵ رفته · ۷ باقی‌مانده`).
4. **New Component (`GymMembershipSessionHistory.jsx`)**:
   - Build accessible, mobile-first weekly breakdown component with dark mode support.
   - Integrate into `GymMembershipView.jsx` replacing/enhancing the attendance area.
5. **Quality Verification**:
   - Run Vitest tests (`npm test`).
   - Run architectural boundary tests (`npm run test:arch` in `frontend/`).
