# SolarReminderCard Redesign & Feature Enhancement Spec

**Author:** Claude Code (Pair Programming with Shayan)  
**Date:** 2026-11-19  
**Status:** Approved  
**Topic:** Specialized, attractive solarium reminder card with collapsible time picker and quick-select runner.

---

## 1. Context & Motivation

In `SolarView.jsx`, the next session schedule section currently renders `SolarReminderCard`. The existing card is minimal: it shows a basic toggle switch and, when turned on, a raw HTML `<input type="time" className="timef" />`.
This presentation has multiple UX shortcomings:
- In Persian RTL and mobile browsers, `<input type="time">` is erratic and visually inconsistent with the rest of the application.
- There are no quick-select presets for common session hours.
- There is no notification lead-time option (e.g. 30 minutes before for skin hydration and lotion application).
- There is no specialized solarium context (melanin cycle, 48h recovery interval, skin prep tips).

## 2. Requirements & Goals

### 2.1 Aesthetic & Solarium Specialty
- High-grade aesthetic with warm amber/gold accents (`#F59E0B`, `rgba(245,158,11,...)`), dark mode theme tokens (`--surface`, `--surface-2`, `--sep`, `--label`, `--label-2`, `--label-3`), and micro-interactions.
- Prominent next-session context, coach pill badge (if assigned), and melanin recovery status (`۴۸ ساعته استراحت پوستی`).
- Collapsible "راهنمای سریع پیش از جلسه" (Skin prep checklist: hydration, UV goggles, SPF lotion).

### 2.2 Collapsible Time Picker ("ساعت باز شونده")
- Tappable display strip showing formatted time (e.g. `۱۸:۰۰` · عصر) with Persian digits and expand/collapse chevron.
- Smooth folding container (`transition-all duration-200 overflow-hidden`).
- Dedicated 24-hour hour stepper (00–23) and minute stepper (00–55 in 5m steps, with +/- single minute fine tuning).
- Quick minute jump buttons (۰۰، ۱۵، ۳۰، ۴۵).

### 2.3 Selection Runners ("کامپوننت رنر انتخاب")
- **Time Slots Runner**: Horizontal scrollable track with standard solar slots:
  - `۱۰:۰۰` (صبحگاهی)
  - `۱۴:۰۰` (ظهر)
  - `۱۷:۳۰` (عصر)
  - `۱۹:۰۰` (غروب)
  - `۲۱:۰۰` (شب)
- **Lead Time Alert Runner**:
  - `۰ دقیقه` (سر وقت)
  - `۱۵ دقیقه قبل`
  - `۳۰ دقیقه قبل` (پیشنهادی سولار جهت جذب لوسیون و آب‌رسانی)
  - `۱ ساعت قبل`
  - `۲ ساعت قبل`
- **Interval Days Runner**:
  - `هر ۲ روز` (۴۸h استاندارد ساخت ملانین)
  - `هر ۳ روز` (۷۲h ریکاوری پوست‌های حساس)
  - `هفتگی` (تثبیت رنگ)

### 2.4 Backward Compatibility & State
- Retain existing prop contracts:
  - `isFa` (boolean, default true)
  - `nextLabel` (string)
  - `reminder` (`{ on: boolean, time: string, leadTime?: number, intervalDays?: number }`)
  - `coachName` (string)
  - `onToggle` (function, invoked with `{ on: boolean }` or patch)
  - `onTimeChange` (function, invoked with `{ time: string, leadTime?: number, intervalDays?: number }` or patch)
- In `solar-model.js`, ensure `solarReminderOf` and `setSolarReminder` support and preserve `leadTime` and `intervalDays`.

---

## 3. Non-Goals
- Changing the underlying native notification push delivery backend (handled by `@app/lib/mobile.js` and Capacitor).
- Modifying other unrelated solar views or shop checkout sheets.
