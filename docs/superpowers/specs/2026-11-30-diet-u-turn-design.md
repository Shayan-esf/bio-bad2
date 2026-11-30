# Diet U-Turn (دور برگردان) Module Design Doc

## Intent & The Why
When a trainee deviates from their prescribed diet ("cheat meal" or eating high-calorie food), they need a supportive, guilt-free mechanism to log the deviation and receive smart compensatory advice the following morning at 8:00 AM. 
This module, named **دور برگردان** (Diet U-Turn), provides an expandable/inset ("اینشاتی") component in the diet section of the student dossier for coaches (`NutritionPrescriptionSection`) and the trainee's diet view (`DietPlanView`), allowing logging with food dataset search or manual input, tracking today's slip-up count and calories, and displaying past compensatory guidance and archives.

## Goals
1. **Interactive Expandable ("اینشاتی") Card:**
   - Compact summary header with icon, badge, today's metrics (slip count and total calories), and smooth chevron expand/collapse.
   - When tapped ("زد جزئیاتش باز شه"), it smoothly expands to show all controls and logs.
2. **"این ماژول چیست؟" Info Box:**
   - Clear banner stating the compensatory protocol: "هر زمان که در مسیر تغذیه سالم تقلب کردید و خوراکی‌های پرکالری مصرف کردید، می‌توانید با ثبت آن در این بخش، توصیه‌های جبرانی دریافت کنید. این توصیه‌ها فردای روز ثبت، راس ساعت ۸ صبح برای شما ارسال خواهند شد."
3. **Today's Status (وضعیت امروز):**
   - KPI counters: تعداد ثبت‌ها (count), مجموع کالری (total calories).
   - List of items logged today with food name, portion, calories, time, and delete action.
   - Empty state: "هنوز چیزی ثبت نشده است."
4. **New Entry Form (افزودن ثبت جدید):**
   - Subtitle: "ابتدا ماده غذایی را انتخاب کنید، بعد تعداد واحد مصرف‌شده را وارد کنید."
   - Food selection with dual mode:
     a) Live search connected to `FOOD_DATABASE` / calorie dataset (e.g. پیتزا، چیپس، بستنی، نوشابه...).
     b) Manual entry: type any food name and estimated calories per unit.
   - Portion unit counter: controls for increment/decrement units ("۱ واحد", "۲ واحد", ...).
   - Submit button ("ثبت").
5. **Latest U-Turns & Archive (آخرین دوربرگردون‌ها):**
   - Button "مشاهده آرشیو".
   - Cards showing past recommendations and status (scheduled for 8:00 AM next day).
   - Empty state: "فعلاً پیشنهادی ثبت نشده است."
6. **Data Persistence:**
   - Stored in trainee state (`uTurnLogs` / `cheatLogs`) under `useStore` so data persists across sessions and syncs between views.

## Non-Goals & Anti-Goals
- Not punitive or shaming: keep tone encouraging and athletic.
- No heavy external library dependencies; use existing Tailwind v4, Framer Motion, and design tokens.
- No breaking of existing architecture rules or barrel conventions.

## Architecture & File Structure
- Module component: `frontend/src/domains/nutrition/components/u-turn/DietUTurnCard.jsx`
- Pure helper/model: `frontend/src/domains/nutrition/lib/u-turn/diet-u-turn-model.js`
- Export from domain barrel: `frontend/src/domains/nutrition/index.js`
- Mounted in:
  - Coach dossier diet tab: `frontend/src/domains/coaching/features/nutrition-prescriptions/NutritionPrescriptionSection.jsx`
  - Trainee diet page: `frontend/src/views/nutrition/DietPlanView.jsx`
