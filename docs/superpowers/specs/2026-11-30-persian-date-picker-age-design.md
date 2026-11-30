# Persian Date Picker & Automated Age Calculation Design

**Goal:** Replace the numeric stepper/slider for age in `ProfileFieldEditSheet` with a 3-column scroll wheel picker for Persian Solar Hijri (Shamsi) birth date (Year, Month, Day) matching the requested UI design, and automatically calculate the user's age from their birth date.

## Context & Motivation
Currently in `ProfileFieldEditSheet` under `ProfileBiometricFields.jsx`, when editing `age`, the UI presents a slider and +/- stepper buttons for direct age input (12 to 85 years). Users prefer selecting their Iranian Solar Hijri birth date (e.g. ۱۳۸۵ شهریور ۲۵) using a tactile 3-column wheel picker. The app will calculate the exact age automatically from the birth date and persist both `birthDate` and `age` across the profile store.

## Scope & Requirements
1. **3-Column Persian Wheel Picker Component (`PersianDatePickerWheel.jsx`)**:
   - Location: `frontend/src/shared/ui/pickers/PersianDatePickerWheel.jsx`.
   - Layout: 3 vertical scrolling columns:
     - Year (سال): Persian years from 1320 to current Persian year (e.g. 1405).
     - Month (ماه): 12 Persian months (فروردین to اسفند).
     - Day (روز): 1 to 31 days (adjusted dynamically based on selected month: 31 days for months 1-6, 30 days for 7-11, 29/30 days for month 12).
   - Visual Style:
     - Dark-themed cylinder/wheel look with selection bar highlight in the center (`bg-white/10` or `bg-slate-800/80` with rounded corners).
     - Center selected item highlighted in cyan/sky blue (`text-sky-400 font-black`), surrounding items semi-transparent (`text-white/40` or `text-slate-400`).
     - Touch scroll, mouse drag, mouse wheel, or tap-to-select support.
   - Live Age Feedback:
     - Real-time age display below or above the wheels (e.g. `سن محاسبه‌شده: ۲۵ سال`).
   - Action Button:
     - Full-width blue button («تایید» or «ذخیره تغییرات») to confirm selection.

2. **Integration in `ProfileBiometricFields.jsx` & `ProfileFieldEditSheet.jsx`**:
   - Replace the `fieldKey === 'age'` section with `<PersianDatePickerWheel />`.
   - Initialize picker from `profile.birthDate` if available, or compute initial year from existing `val` (e.g. `currentYear - val`).
   - On change, update both birth date and age.
   - On submit, save `{ birthDate, age }` to profile.

3. **Store & Synchronization in `ProfileSettingsHub.jsx`**:
   - In `ProfileSettingsHub.jsx`, ensure `syncProfileFields` updates both `birthDate` and `age`.
   - Update the row display in `ProfileSettingsHub` to show age and birth date cleanly (e.g., `۲۵ سال` or `۲۵ سال (۱۳۸۵/۰۶/۲۵)`).

4. **Helpers in `persian-date.js`**:
   - `calculateAgeFromJalali(year, month, day, today)`
   - `parseJalaliDate(str)`
   - `getDaysInJalaliMonth(year, month)`
