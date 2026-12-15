# BioPad App Features to Character & Scenario Mapping (`feature-mapping.md`)

> **یادداشت اعتبار، 2026-12-13:** جدول‌های قدیمی زیر مرجع ایده و شخصیت‌اند، نه تأیید جزئیات پیاده‌سازی. برای شرح به‌روز و محدودیت‌های هر قابلیت ابتدا فایل‌های [تمرین](../00-system/product-features/features-training.md)، [تغذیه و سلامت](../00-system/product-features/features-nutrition-health.md)، [مربی](../00-system/product-features/features-coach.md)، [پلتفرم](../00-system/product-features/features-platform.md) و [مدیریت](../00-system/product-features/features-admin.md) را بخوانید. ادعاهای دقیق درباره آفلاین، پردازش روی دستگاه، اشتراک‌گذاری، حریم خصوصی، زمان‌بندی، داده و امکان دسترسی در جدول زیر قبل از استفاده نیاز به تأیید نسخه واقعی دارند؛ نمایش مسیر در کد به‌تنهایی انتشار یا دسترسی عمومی را ثابت نمی‌کند.


## 1. Purpose & Engineering Grounding
This file is a scenario ideation map connecting every feature across `features-training.md`, `features-nutrition-health.md`, `features-coach.md`, and `features-platform.md` with route references (`routes.jsx`), target scenario pillars, lead/supporting characters, and **non-negotiable brand red lines**.

Before writing any scenario in `03-scenarios/`, the AI Scenario Writer **MUST** verify the feature's row below to ensure:
1. The app route is **live** (not commented out or redirected).
2. The exact **official Persian feature name** (`glossary.md`) is used.
3. Every **Red Line** from the landing/content audit is strictly respected.

---

## 2. Pillar 1: Training & Progress Features (`features-training.md`)

| App Feature (Official Persian Name) | Verified App Route(s) | Target Scenario Folder | Primary Character | Supporting Character(s) | Approved Narrative Angle & Visual Proof | Strict Red Lines (NEVER Say or Depict) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **صفحهٔ امروز** (Today Home) | `/home` | `app-features/` | `pady` | `zora` | Opening the app and seeing today's workout, water status, daily note, streak, and 1-tap assistant in one unified card. | Do not claim "100% automated life management". |
| **برنامه و روتین هفتگی** (Plan & Routine) | `/plan`, `/plan/r/:id` | `app-features/` | `pady` | `coach-boff` | Replacing crumpled/wet gym paper routines with an editable weekly schedule, day-swapping, coach sync, and Undo. | Always say **«برنامه / روتین»**; NEVER say «پکیج» or «دوره» (salesy). |
| **جلسهٔ تمرین** (Workout Session) | `/workout` | `app-features/` | `coach-boff` | `pady` | One-tap **«حرکت جایگزین»** when a machine is occupied, quick set/weight logging, and rest timer with device push alert. | Do NOT call it **«تایمر هوشمند»**; say «تایمر استراحت با اعلان روی گوشی». |
| **مربی بینایی** (Vision Pose Coach) | Inside `/workout` (no standalone route) | `anatomy/` & `app-features/` | `coach-boff` | `pady`, `zor` | On-device 33-point skeletal tracking (MediaPipe) measuring joint angles, alerting deviations via voice/haptics, and auto-counting reps. | **NEVER** say «تشخیص خطا/آسیب» or «کاملاً آفلاین». Do not promise on-device-only processing or no video upload without checking the actual implementation and release. |
| **کتابخانهٔ حرکات و نقشهٔ عضلات** (Exercise Library) | `/library`, `/muscles` | `anatomy/` | `coach-boff` | `pady`, `zor` | Interactive muscle map highlighting primary (red) vs. secondary (blue/green) muscles + step-by-step execution clips. | Muscle highlights must be purely educational; never body-shaming or claiming joint-pain cures. |
| **چک‌این باشگاه** (Gym Check-In) | `/checkin` (feature-gated) | `app-features/` | `zora` | `pady` | Generating a digital membership QR card on phone, scanning card barcodes, and reopening the last active club card. | Do NOT claim «پایگاه بارکد ایرانی آفلاین» for gym cards; any shown QR must be a non-sensitive mockup. |
| **آمار و تاریخچه** (Stats & History) | `/stats` | `app-features/` | `coach-boff` | `pady` | Reviewing session volume, sets, and progressive intensity trends over weeks to view progression. | Avoid English «آنالیتیکس»; always use **«آمار و تاریخچه»**. |
| **روند وزن خالص** (Weight Trend) | `/weight-trend` | `app-features/` | `pady` | `zora` | Moving-average algorithm filtering out temporary water/sodium scale spikes so beginners see their true progress slope. | **NEVER** make clinical diagnoses or weight-loss promises («کم کردن X کیلو در Y هفته»). Say: «نوسان رو می‌بینه و علت‌های رایجش رو توضیح می‌ده». |
| **اندازه‌گیری و تعادل ساختاری** (Measurements & Balance) | `/measurements` | `anatomy/` & `app-features/` | `coach-boff` | `zor` | Logging arm, chest, waist, and thigh dimensions alongside Push/Pull structural balance ratios. | **NEVER** claim «پیشگیری قطعی از آسیب». |
| **عکس‌های پیشرفت** (Progress Photos) | `/progress-photos` | `app-features/` | `zora` | `pady` | Comparing poses over time using **Ghost Overlay (لایه هم‌تراز)** with storage and sharing behavior requiring verification. | **NEVER** show real human before/after photos; do not claim unverified encryption—do not claim a storage location without verification. |
| **یادداشت روزانه** (Daily Notes) | `/daily-note` | `challenges/` | `zora` | `pady` | Logging muscle soreness (DOMS) and daily energy to view monthly patterns alongside sleep and training load. | Say «روابط را در کنار هم نشان می‌دهد», **NOT** «کشف رابطه علّی» or clinical stress diagnosis. |
| **هدف، مدال و چالش** (Goals, Badges & Challenges) | `/challenges` | `challenges/` | `zor` | `zora`, `pady` | 7/14/30-day periodic challenges, behavior-based milestone badges, and keeping daily/weekly workout streaks alive. | Refer to the feature under `/challenges`; frame leaderboards as **«رتبه‌بندی در چالش و استمرار»**, NEVER body comparison. |
| **همگام‌سازی آفلاین** (Offline Sync) | App-wide (PWA + Capacitor) | `app-features/` | `coach-boff` | `pady` | Offline and synchronization behavior only after verifying the specific flow. | **NEVER** say «صددرصد آفلاین» or «بدون تضاد داده»; do not promise specific offline or merge behavior without verifying the flow. |

---

## 3. Pillar 2: Nutrition & Health Telemetry Features (`features-nutrition-health.md`)

| App Feature (Official Persian Name) | Verified App Route(s) | Target Scenario Folder | Primary Character | Supporting Character(s) | Approved Narrative Angle & Visual Proof | Strict Red Lines (NEVER Say or Depict) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **کالری‌شمار و درشت‌مغذی‌ها** (Calorie & Macro Tracker) | `/calories`, `/nutrition` | `nutrition/` | `pady` | `coach-boff` | Daily calorie budget based on weight/activity + meal-by-meal protein, carb, and fat progress bars without extreme dieting. | Translate `macro` as **«درشت‌مغذی»** with explanation. **NEVER** use diet-shaming words («چاق», «لاغری سریع», «وزن ایده‌آل»). |
| **اسکنر غذا و بارکد** (Food & Barcode Scanner) | Inside `/calories` | `nutrition/` | `pady` | `coach-boff` | Fast scanning of Iranian product barcodes (`EAN-626`), Open Food Facts lookup, and camera visual meal logging. | Only call the Iranian barcode dataset offline; **NEVER** call the camera food AI «صددرصد آفلاین». |
| **برنامهٔ غذایی هفتگی** (Diet Plan) | `/diet-plan` | `nutrition/` | `pady` | `zora` | Viewing coach-assigned daily meals and swapping hard-to-find foods while preserving macro balance. | Frame as structured meal planning, never medical diet therapy. |
| **پروتئین و تغذیهٔ ورزشی** (Protein & Sports Nutrition) | Inside `/nutrition` | `nutrition/` | `pady` | `atp-buddy`, `coach-boff` | Distributing daily protein targets across meals and explaining simple sports nutrition habits (e.g., casein before sleep). | No supplement miracles or exaggerated muscle-gain guarantees. |
| **پایش آب و هیدراتاسیون** (Water & Hydration) | `/hydration` | `nutrition/` | `pady` | `zora`, `atp-buddy` | Calculating personalized daily water targets from body weight and workout sweat + 1-tap Jug logging widget. | **NEVER** prescribe generic numbers like «۸ لیوان آب»; emphasize personalized calculation from weight & sweat. |
| **پنجرهٔ کافئین** (Caffeine & Sleep Window) | `/caffeine` | `nutrition/` | `zora` | `pady`, `atp-buddy` | Using a caffeine half-life model to calculate the estimated caffeine timing before bedtime before bedtime. | Say «اثر کافئین دیرهنگام بر کیفیت خواب», **NOT** «تداخل دارویی» or pregnancy/cardiac medical advice. |
| **آنالیز انرژی و TDEE** (Adaptive TDEE Analytics) | `/nutrition-analytics` | `nutrition/` | `coach-boff` | `pady` | Estimating daily energy expenditure (`TDEE`) from the athlete's own logged weight and calorie history over weeks. | Explain `TDEE` as **«انرژی مصرفی روزانه»**; say «تخمین از داده‌های خودت», NOT «بهتر از فرمول کتاب‌ها». |
| **پایش خواب** (Sleep Tracking) | `/sleep` | `nutrition/` | `atp-buddy` | `pady` | Syncing sleep duration from Health Connect / smartwatches (or manual input) to view sleep alongside training intensity. | Avoid clinical causality claims («بدهی خواب و اثر قطعی بر ریکاوری»); say «روند خواب را کنار شدت تمرین نشان می‌دهد». |
| **ضربان قلب، HRV و SpO₂** (Heart Telemetry) | `/heart`, `/blood-oxygen` | `nutrition/` | `atp-buddy` | `pady`, `coach-boff` | Displaying resting heart rate, `HRV` (تغییرپذیری ضربان قلب), and `SpO₂` (اشباع اکسیژن خون) trends from wearables. | **ALWAYS** translate `HRV` and `SpO₂` in plain Persian; **NEVER** claim medical health evaluation. |
| **گام، فعالیت و NEAT** (Steps & Activity) | `/steps`, `/fat-burn` | `challenges/` | `pady` | `zor`, `zora` | Separating active workout calories from daily non-exercise movement (`NEAT`) and intensity zones. | Explain `NEAT` in plain Persian («تحرکی که خارج از ساعت تمرین تو طول روز داری»). No guaranteed fat-burn claims. |
| **دمای پوست و سلامت بانوان** (Women's Health) | `/skin-temperature`, `/womens` | `nutrition/` | `zora` | `pady` | Logging wrist sleep temperature trends and tracking cycle phases on a private calendar to adapt workout intensity/volume. | Neutral, respectful tone; **NEVER** say «هورمونی» or «تشخیص زودهنگام التهاب و بیماری». Do not assert storage or sharing behavior without checking the implementation. |

---

## 4. Pillar 3 & 4: Coach Workbench & Platform Features (`features-coach.md` & `features-platform.md`)

| App Feature (Official Persian Name) | Verified App Route(s) | Target Scenario Folder | Primary Character | Supporting Character(s) | Approved Narrative Angle & Visual Proof | Strict Red Lines (NEVER Say or Depict) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **پنل و چت مربی** (Coach Workbench & Chat) | `/coach/trainees`, `/coach` | `app-features/` | `coach-boff` | `pady` | Dedicated trainee dossier, direct routine delivery, and in-app chat (text, image, voice note) replacing messy messengers. | Do not assert exact sharing permissions without verifying the implementation. Never claim «۱۰ پنل مجزا» or «بلادرنگ/real-time». |
| **دستیار هوش مصنوعی بیوپاد** (BioPad AI Coach) | `/assistant` | `app-features/` | `pady` | `atp-buddy`, `coach-boff` | Asking training, nutrition, and recovery questions inside the app connected to personal logged history. | **NEVER** call it «تحلیلگر فیزیولوژیک شخصی» or «مبتنی بر شواهد نه کلیشه». **MUST** state: «جایگزین توصیه مستقیم پزشک نیست». |
| **انتخاب کاراکتر همراه** (Companion Onboarding) | `/companion/onboarding`, `/character-onboarding` | `app-features/` | `pady` | `coach-boff`, `zora` | Selecting and previewing a personal companion character during onboarding to match the athlete's preferred style. | Describe the live preview and selection experience without promising psychological outcomes. |
| **بازار افزودنی‌ها** (Add-ons Marketplace) | `/marketplace`, `/addons` | `app-features/` | `pady` | `coach-boff` | Activating optional modules step-by-step with live component previews and clear hardware requirements (phone-only vs. watch/scale). | Do NOT mention config counts like «۲۲ ماژول»; use **«افزودنی»** and **«فعال‌سازی»** (never «خرید/آنلاک»). |
| **آنبوردینگ و پرسش‌نامه** (Onboarding) | `/onboarding` | `app-features/` | `pady` | `zora` | Answering a few goal, fitness-level, and physical-limitation questions on first launch to build a personalized biometric profile. | Never turn «محدودیت بدنی» into «بیماری»; highlight that users can skip and complete later. |

---

## 5. Strictly Excluded & Unreleased Features (DO NOT GENERATE SCENARIOS)

1. **CNS Battery & Readiness (`/readiness`, `/recovery`):** Currently commented out in `routes.jsx` and redirected to `/`. **Zero scenarios, captions, or UI mockups may reference this feature until activated.**
2. **Internal Admin & B2B Portals (`/admin`, `/gym-portal`):** Keep internal management tools out of public athlete-facing Instagram Reels.
3. **Tuition Pricing Numbers & Discount Percentages:** Never invent toman prices, session fees, or discount percentages in public scenarios.
4. **Real Human Before/After Case Studies:** Never depict real human photos or fabricated transformation case studies.

---

## 6. Approved Persian CTA Bank (Copy-Paste Ready for Part 4)

* **For `anatomy/` Reels:**
  > «می‌خوای زاویه حرکت و عضلات هدف رو دقیق ببینی؟ اپلیکیشن بیوپاد رو از لینک بیو نصب کن و با مربی بینایی فرمت رو چک کن! 📲🦬»
* **For `nutrition/` Reels:**
  > «حساب کردن کالری، پروتئین و آب روزانه برات سخته؟ تو اپلیکیشن بیوپاد همه‌چیز رو ساده و یک‌جا دنبال کن؛ لینک نصب تو بیو پیجه! 📲🐻»
* **For `challenges/` Reels:**
  > «آماده‌ای بدون وقفه زنجیره تمرینت رو بسازی؟ اپلیکیشن بیوپاد رو از لینک بیو نصب کن و چالش امروزت رو استارت بزن! 📲🐯»
* **For `app-features/` Reels:**
  > «برنامه تمرین، ثبت ست‌ها و روند پیشرفتت رو بیار تو جیبت؛ اپلیکیشن بیوپاد رو همین الان از لینک بیو نصب کن! 📲💙»