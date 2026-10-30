# P5-ادامه: ماژولار کردن باقی‌مانده‌ی `src/views` + جداسازی بیزنس‌لاجیک از ویوها

## Context

فاز P5 قبلی شش ویو بزرگ را شکست، اما ۳۱ فایل هنوز بالای ۸۰۰ خط هستند و ratchet (`src/tests/architecture/view-size.test.js`, CAP=800, allow-list ۳۱ Entry) فقط اجازه‌ی کاهش می‌دهد. درخواست کاربر: کامپوننت‌های درون‌صفحه‌ای را بیرون بکش و بیزنس‌لاجیک را از `views/` جدا کن. بسیاری از غول‌ها **تک‌decl** هستند (AiAssistantView 1934 خط، CoachTraineesView 1773، CharacterOnboardingView 1125، GymMembershipView 1251، ActiveWorkout 1386، History 803) — الگوی کار برای همه: **(۱) hoist دستی** ناحیه/بلوک JSX به کامپوننت top-level در همان فایل (پاس‌دادن state/setter از طریق props)، گیت سبز؛ **(۲) جابه‌جایی مکانیکی** با `extract-decl.mjs` (تک decl) یا `split-sheets.mjs --config` (خوشه با `hostImport`).

## قواعد سخت
- بدون تغییر رفتار/UI/API. RTL فارسی دست‌نخورده. تست‌ها colocated می‌مانند.
- **لیب دامنه store-free است** — لاجیک وابسته به store فقط به‌صورت هوک در پوشه‌ی `hooks/` خود همان ویو ( hoist دستی: وابستگی‌های closure → پارامتر).
- فایل‌های دارای تست: مسیر فایل، default export و named exportهایشان پایدار می‌مانند (پس از split با re-export از فایل میزبان). فایل entry تست هرگز جابه‌جا/تغییرنام نمی‌شود.
- خروجی `decls.cjs` قبل از هر موج؛ `--dry-run` قبل از هر جابه‌جایی؛ نقشه‌ی هر خوشه در `scripts/refactor/maps/p5<موج>-<ناحیه>.json`.
- گیت هر موج: `decls.cjs` موردانتظار → `npm run build` → `vitest run src/tests/architecture` 35/35 → `node $TEMP/diff-phase.cjs` (NEW=0 نسبت به baseline ماجرا) → تست‌های colocated فایل‌های touched. موج‌های بدون تست: build + arch + zero-diff + اسموک رندر دستی در مرورگر.
- هر split که فایل را زیر ۸۰۰ می‌برد، همان موج entryاش را از allow-list حذف می‌کند.

---

## موج A — stats (تثبیت الگو؛ ۱ تست colocated)
- **A1 `Measurements.jsx` (1256→<800):** استخراج top-level با extract-decl → `views/progress/components/{QuickMeasureModal,MeasurementLog,ManageMeasurements}.jsx`. پیور → `@domains/stats/lib/measurements-model.js` (جدید): available 495–509، availableZones 608–617، filteredFields 625–629، summaryMetrics 675–740، getTargetLatest 511–532، save-building 333–361. هوک‌های store-coupled (hoist دستی) → `views/progress/hooks/{useQuickMeasure,useMeasurementsActions}.js`. گیت: `Measurements.test.jsx`.
- **A2 `History.jsx` (839→<800):** historyRows/exerciseRecords/filteredExercises/muscleChips/chartPoints → `@domains/stats/lib/history-records.js`. هوک `useHistoryData` → `views/progress/hooks/`.
- حذف از allow-list: Measurements.jsx، History.jsx.

## موج B — nutrition views (بدون تست؛ پیور-محور)
- **B1 `NutritionAnalyticsView.jsx` (1242→<800):** dailyRangeData 58–98، stats 104–160، chartConfig 161–244، mealDistribution 247–287، weightCorrelation 290–321، workoutFueling 324–354، hydration 357–371، foodDiversity 374–458، handleShareReport 461–481 → `@domains/nutrition/lib/nutrition/analytics.js`. هوک `useNutritionAnalytics` → `views/nutrition/hooks/`.
- **B2 `HydrationView.jsx` (1144→<800):** TargetSheet 728→end → `views/nutrition/hydration/TargetSheet.jsx`. ریاضی smart-target 750–753 به `@domains/nutrition/lib/hydration/hydration-model.js` (موجود، دارای تست — case اضافه شود). هوک `useHydrationDay`.
- **B3 `DietPlanView.jsx` (1048→<800):** weeklyStats 106–127 + kcal clamp 208 + ensureActivePlan → `@domains/nutrition/lib/diet/diet-plan-model.js`. هوک‌ها `useDietPlanSync`/`useDietPlanActions` → `views/nutrition/hooks/`.
- **B4 `CaffeineView.jsx` (838→<800):** settings merge 60–75 → `@domains/nutrition/lib/caffeine/settings.js`. سه تب → `views/nutrition/caffeine/`. هوک `useCaffeineDay`.
- حذف ۴ entry از allow-list.

## موج C — companion onboarding (بدون تست)
- **C1 `CharacterOnboardingView.jsx` (1198→<800):** characterPose 299–315، isSplashStep 317–354، visualSize 356–364، nextStep/prevStep → `@domains/companion/lib/onboarding-steps.js`. JSX هر خوشه‌ی step → `views/companion/onboarding/`. هوک `useOnboardingBridge` → `views/companion/hooks/`.
- **C2 `StepInjury.jsx` (876→<800):** INJURY_ZONES 4–14 + reducer خالص toggleInjuryZone 23–43 → `@domains/companion/lib/injury-zones.js`. InjuryBodyMap → `views/companion/components/`.
- **C3 `StepExperience.jsx` (807→<800):** FITNESS_LEVELS 6–28 + ریاضی RTL → `@domains/companion/lib/fitness-levels.js`. LevelSlider → `views/companion/components/`.
- حذف ۳ entry.

## موج D — workout (تست‌محور؛ entry پایدار)
- **D1 `WorkoutActive.jsx` (1426→<800):** hoist دستی sub-componentهای درون ActiveWorkout → `views/workout/{ActiveWorkoutHud,ActiveWorkoutControls,ActiveWorkoutSheet}.jsx` (الگوی WorkoutBlock.jsx). helperهای store-coupled → `views/workout/hooks/`. گیت: کل باتری تست‌های Workout (~19). Workout.jsx فقط re-export؛ مسیر/exports پایدار.
- **D2 `WorkoutBlock.jsx` (853→<800):** split بر اساس decls؛ ریاضی پیور به `WorkoutSetOps.js`.
- حذف ۲ entry.

## موج E — admin (فله‌ای مکانیکی؛ ۳ فایل تست)
- لاجیک پیور (دامنه‌ی admin وجود ندارد، data/ leaf است):
  - AdminSubscription: updateTierField 54–78، autoCalculateHalfYear 112–120، coupon → `@domains/subscription/lib/admin-subscription.js` (جدید، store-free).
  - AdminAnnouncementsTab: computeExpiresAt 46–56 → `@shared/lib/time/expires.js` (اگر policy اعلان را دانست، fallback: `views/admin/lib/`).
  - AdminArticlesTab: INAPP_PAGES 62–68 + CATEGORY_MAP 71–140 → `src/data/admin/articles-meta.js`. ArticleFormSheet 965–1247 → `views/admin/tabs/ArticleFormSheet.jsx`.
  - AdminRoutinesTab: CustomSelect 12–64 به bits مشترک admin؛ RoutineProgramModal 66–690 → فایل خودش.
  - Admin.jsx: UserDetail 71–738 → `views/admin/components/UserDetail.jsx`؛ ResetCodeSheet 53–70 → `views/admin/components/ResetCodeSheet.jsx`؛ useAdminUsers → `views/admin/hooks/`.
  - AdminCoachesTab/AdminExercisesTab/ExerciseFormModal (1172) و چهار تب AdminInAppCards/AdminCoupons/AdminAdmins/AdminAnalytics: split بر اساس decls؛ بخش‌های فرم ExerciseFormModal → `views/admin/tabs/exercise-form/`.
- پایداری: Admin.jsx و AdminTraineesTab.jsx مسیر/exports ثابت (re-export). گیت: Admin.test.jsx، Admin.password.test.jsx، AdminTraineesTab.test.jsx. در صورت بزرگ‌شدن، به E1 (Admin.jsx+Subscription+Announcements+Coupons) و E2 (فرم‌ها) شکسته می‌شود.
- حذف ~۱۲ entry.

## موج F — membership + misc (بدون تست)
- **F1 `GymMembershipView.jsx` (1282→<800):** tierConfig 119–164 → `@domains/membership/lib/membership-theme.js`؛ weekly-bar 960–991 → `membership-model.js`؛ هوک useGymMembership → `views/membership/hooks/`؛ بخش‌ها → `views/membership/components/`.
- **F2 `SubscriptionPlansView.jsx` (938→<800):** split بر اساس decls؛ داده‌ی پیور کارت → `@domains/subscription/lib/plan-cards.js` در صورت نیاز.
- **F3 `OnboardingQuestionnaireView.jsx` (965→<800):** split بر اساس decls؛ step/question داده → `@domains/auth/lib/questionnaire-steps.js`.
- حذف ۳ entry.

## موج G — assistant + coach (دو غول تک-decl؛ آخرِ الگو)
- **G1 `AiAssistantView.jsx` (1978→<800):** پیور → `@domains/assistant/lib/` (message cleaning 95–96/127–128/161، persistCurrentMessages 305–336، filteredSpecialists 532–543، shortcuts 559–623، time helpers 117–123). fetch درون‌خطی 1355 → `assistant-api.js` موجود. هوک‌ها (hoist دستی، در views) → `views/assistant/hooks/`: useChatStream/useChatSessions/usePinnedAdvice/useAdminModelPicker/useLiveWorkoutContext/useVirtualKeyboardOffset. sub-componentها → `views/assistant/`: AssistantHud (833–919) با **dedup نسخه‌ی 979–1085**، AssistantWelcome 956–1227، AssistantMessageList 1228–1508، AssistantComposer 1511–1581، AssistantHistorySheet 1583–1770، AssistantPromptBank 1772–1916. barrel `views/assistant/index.js` پایدار.
- **G2 `CoachTraineesView.jsx` (1831→<800):** پیور → `@domains/coaching/lib/` (filtering 216–232، quota 241–265، plan-extension 273–292، routine builders 362–434/700–724 — استخراج دستی از داخل handlerها، extract-decl نمی‌بیند، supplement normalization 833–855، factories 129–139/1643–1680). api درون‌خطی 92/105/122 → `coach-api.js`. هوک‌ها → `views/coaching/hooks/` (useGhostCoach/useCoachRequests/useCoachTrainees/useGymClasses/useTraineeFilters/useTraineeWorkoutProgram/useCoachNutritionSync/useCoachGoalsSync). مودال‌های درون‌خطی → `views/coaching/components/` (Attendance 1496–1552، Intake 1555–1688، GhostSwitch 1703–1782)؛ dedup فقط جایی که feature موجود دقیقاً همان را رندر می‌کند. سوییپ رگرسیون کل پوشه‌ی coaching.
- حذف ۲ entry.

## موج H — settings + profile (پرریسک‌ترین؛ ۲۲ تست؛ آخر)
- **H0:** baseline نام تست‌های settings (۲۲ تست + settings-pages.test.jsx) قبل از شروع. همه‌ی mockها alias-based هستند → جابه‌جایی داخل `views/settings/` امن.
- **H1 dedup — تصمیم: `views/settings/lib/` نه `@shared`.** (لاجیک مشترک settings/subscription-specific است و shared نباید دامنه بشناسد.) ایجاد `views/settings/lib/{tiers.js, theme-row.jsx, changelog.js}` و حذف نسخه‌های تکراری در Settings.jsx و SettingsRoot.jsx (theme row 126–145 در Root، tier resolution ×3، changelog state، sheet-opener factories).
- **H2 `Settings.jsx` (1992→<800):** ۱) پیورهای کوچک → `views/settings/lib/labels.js` (shortWeekday/standalone 103–110، EFFORT_ROWS 1552–1561، REST_SOUND_LABEL/HINT 1593–1600، accentLabel 1652–1655 — view-presentational، دامنه‌ی settings وجود ندارد). ۲) top-level componentها با extract-decl → `views/settings/components/` (HealthConnectCard، AccentSwatches، EquipmentCard، RegisterInline، DownloadProgress، MediaRow، PairSheet، RestSoundSheet) + re-export از Settings.jsx. ۳) pages map 581–1517: hoist دستی هر صفحه به `SettingsXPage(props)` top-level (پاس‌دادن setterها با props یا یک آبجکت ctx) → `views/settings/pages/` (Workout/Plan/Units/Equipment/Look/Data/About/Account/…). ۴) هوک‌های store-coupled (hoist دستی، داخل Settings تودرتواند) → `views/settings/hooks/`: useAppUpdate 187–293، useBackupTransfer 297–421، useFindFlash 208–234، usePlanManagement 756–922، useHealthConnect. ۵) Settings.jsx نهایی = shell + re-exportها؛ `views/settings/index.js` دست‌نخورده. گیت بعد از هر استخراج: ۲۲ تست.
- **H3 `SettingsRoot.jsx` (869→<800):** کارت‌های مارکتینگ → `views/settings/cards/` (MarketingThemeCard/AccountCard 146–368/AddonsCard 371–438/CoachCard 441–524/SubscriptionCard 697–786) با import از `lib/tiers.js` + `lib/theme-row.jsx`.
- **H4 `ProfileFieldEditSheet.jsx` (1050→<800):** لیست‌های فارسی 20–111 → توسعه‌ی `@shared/lib/profile/profile-model.js`؛ dispatch ~۳۰ شاخه‌ی 154–1033 → `views/settings/fields/` (هر خانواده‌ی فیلد یک کامپوننت + رجیستری کوچک).
- حذف ۳ entry.

## گام نهایی ratchet
- allow-list باید **خالی** شود (حذف entry همان موجِ split، هرگز batch جلوتر).
- **CAP ثابت می‌ماند = 800** — allow-list خالی خودش مانع رگرسیون است؛ کاهش به 700 فایل‌های glue حدودی (~750–850) را بی‌دلیل cosmetic مجبور به split دوباره می‌کند. کامنت allow-list به‌روز می‌شود («P5-continuation complete 2026-10-30»).
- سوییپ نهایی: `node scripts/refactor/orphans.mjs` + `pure-in-views.cjs src/views`.

## Verification (پایانی)
1. هر موج: `decls.cjs` → build → arch 35/35 → diff-phase NEW=0 → تست‌های colocated.
2. گیت پایانی: full suite سبز + arch 35/35 + build + codemod check.
3. اسموک مرورگر روی http://localhost:5174/: پیمایش settings (جست‌وجو + هر ۱۱ صفحه)، شروع جلسه‌ی workout، باز کردن assistant + history sheet، صفحه‌ی trainees مربی، تب‌های nutrition، قدم‌های onboarding همراه، تب‌های admin، membership — رندر RTL فارسی بدون تغییر.

## فایل‌های کلیدی
- `src/views/settings/Settings.jsx`، `src/views/assistant/AiAssistantView.jsx`، `src/views/coaching/CoachTraineesView.jsx`
- `src/tests/architecture/view-size.test.js` (allow-list فقط کم می‌شود)
- `scripts/refactor/extract-decl.mjs` + `split-sheets.mjs` + `scripts/refactor/maps/p5*.json`
