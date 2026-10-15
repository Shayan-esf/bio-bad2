# مشخصات فنی و طراحی سیستم رهگیری مصرف پروتئین، کراتین و مکمل‌های روزانه (Today Nutrition & Supplements Tracker)

تاریخ: ۲۳ مهر ۱۴۰۵ (2026-10-15)  
وضعیت: تایید شده توسط کاربر  
مسیر ماژول: `frontend/src/domains/today/features/nutrition/` و `frontend/src/views/today/NutritionView.jsx`

---

## ۱. هدف و چشم‌انداز (Vision & Goals)

ارائه یک سیستم خوداظهاری لوکس، آفلاین-محور و بسیار سریع برای ورزشکاران جهت پایش مصرف روزانه پروتئین، کراتین و ویتامین‌های ضروری. این قابلیت از یک کارت فشرده در صفحه اصلی (`TodayView`) با دسترسی فوری به ثبت اقلام شروع شده و به یک صفحه کامل تحلیلی (`/nutrition`) با نمودارها، روندها و تنظیمات اهداف هوشمند متصل می‌شود.

---

## ۲. مدل داده و ساختار استور (State & Data Model)

داده‌ها در استور کلاینت (`S.nutrition`) به صورت استاندارد ذخیره و همگام‌سازی می‌شوند:

```javascript
S.nutrition = {
  // ۱. تنظیمات اهداف روزانه
  targets: {
    mode: 'smart', // 'smart' (بر پایه ضریب وزن) | 'manual' (مقدار ثابت)
    proteinPerKg: 2.0, // ضریب گرم به ازای کیلوگرم وزن بدن در حالت هوشمند
    manualProtein: 150, // مقدار هدف دستی پروتئین (گرم)
    creatineTarget: 5, // هدف روزانه کراتین (گرم)
    activeVitamins: ['vit_d3', 'zinc', 'omega3', 'multivitamin'], // لیست شناسه‌های ویتامین‌های فعال
  },

  // ۲. منابع و پریست‌های ثبت سریع (Quick-fill Presets)
  presets: [
    { id: 'whey', title: 'اسکوپ پروتئین وی', type: 'protein', amount: 30, unit: 'گرم', proteinGrams: 24, icon: 'cup' },
    { id: 'chicken', title: 'سینه مرغ (۱۵۰ گرم)', type: 'protein', amount: 150, unit: 'گرم', proteinGrams: 46, icon: 'flame' },
    { id: 'eggs', title: 'تخم مرغ (۳ عدد)', type: 'protein', amount: 3, unit: 'عدد', proteinGrams: 18, icon: 'sparkles' },
    { id: 'creatine', title: 'یک اسکوپ کراتین', type: 'creatine', amount: 5, unit: 'گرم', creatineGrams: 5, icon: 'bolt' },
    { id: 'vit_d3', title: 'ویتامین D3', type: 'vitamin', unit: 'عدد', icon: 'sun' },
    { id: 'zinc', title: 'زینک (روی)', type: 'vitamin', unit: 'عدد', icon: 'shield' },
    { id: 'omega3', title: 'امگا ۳', type: 'vitamin', unit: 'عدد', icon: 'heart' },
    { id: 'multivitamin', title: 'مولتی‌ویتامین', type: 'vitamin', unit: 'عدد', icon: 'pill' },
  ],

  // ۳. نگاشت لاگ روزها بر اساس تاریخ ISO
  // کلید: 'YYYY-MM-DD'
  logs: {
    // نمونه:
    // '2026-10-15': {
    //   protein: 70,
    //   creatine: 5,
    //   vitamins: ['vit_d3', 'zinc'],
    //   entries: [
    //     { id: 'ent-1', presetId: 'whey', title: 'اسکوپ پروتئین وی', proteinGrams: 24, time: '09:30' },
    //     { id: 'ent-2', presetId: 'chicken', title: 'سینه مرغ', proteinGrams: 46, time: '13:45' }
    //   ],
    //   _ts: 1728990000000
    // }
  }
}
```

---

## ۳. محاسبات و توابع بیزینس لاجیک (`lib/nutrition/nutrition.js`)

توابع خالص تست‌پذیر در ماژول `frontend/src/lib/nutrition/nutrition.js`:

1. `calcDailyProteinTarget(S)`:
   - اگر `mode === 'manual'` باشد: بازگرداندن `manualProtein`.
   - اگر `mode === 'smart'` باشد: خواندن آخرین وزن کاربر با `lastBW(S)`. اگر وزن ثبت بود: `Math.round(bw.w * proteinPerKg)`، در غیر این‌صورت بازگشت به هدف پیش‌فرض ۱۶۰ گرم.
2. `getNutritionDayLog(S, iso)`:
   - بازگرداندن مقادیر مصرفی تاریخ مشخص `{ protein: 0, creatine: 0, vitamins: [], entries: [] }`.
3. `addNutritionEntry(S, iso, entry)`:
   - اضافه کردن لاگ آیتم، به‌روزرسانی جمع کل پروتئین، کراتین یا ویتامین‌های مصرفی تاریخ جاری همراه با `_ts`.
4. `removeNutritionEntry(S, iso, entryId)`:
   - حذف لاگ و محاسبه مجدد جمع مصرف روز.
5. `toggleVitaminLog(S, iso, vitaminId)`:
   - تاگل کردن مصرف یک ویتامین در روز جاری.
6. `calcNutritionStats(S, rangeDays = 30)`:
   - محاسبه روند ۳۰ روزه، میانگین پروتئین، درصد پایبندی (Adherence) به هدف، و زنجیره روزهای متوالی (Streak).

---

## ۴. رابط کاربری و کامپوننت‌ها (UI Components)

### الف. کارت داشبورد Today (`frontend/src/domains/today/features/nutrition/NutritionTodayCard.jsx`)
- نمایش در `TodayView.jsx` بعد از بخش آمار روزانه (`DailyStatsCards`).
- هدر با `CardIcon` کهربایی/هلویی، عنوان «تغذیه و پروتئین روزانه» و ناوبری به `/nutrition`.
- نمایش ۳ شاخص کلیدی:
  - نوار پیشرفت پروتئین روز با مقایسه مقدار مصرف در برابر هدف عددی به فارسی.
  - کپسول وضعیت کراتین روز (مصرف شد / نشده).
  - شمارنده ویتامین‌های ضروری مصرف‌شده (`۳ از ۴`).
- نوار ثبت سریع ۲ تا ۳ آیتم پرکاربرد (`+ وی ۲۴گ`، `+ کراتین ۵گ`) برای ثبت بدون نیاز به ترک صفحه Today.

### ب. صفحه اختصاصی `/nutrition` (`frontend/src/views/today/NutritionView.jsx`)
- روتینگ در `App.jsx`: `<Route path="/nutrition" element={<NutritionView />} />`.
- هدر اختصاصی با `PageHeader` و ناوبری بازگشت.
- ۳ تب اصلی با انتقال نرم:
  1. **تب ۱: لاگ و ثبت روز (Today Log):**
     - کارت هیرو پیشرفت با گیج‌های زیبا و وضعیت پایبندی.
     - گرید دکمه‌های سریع (Quick-fill Presets) با آیکون‌های متناسب و فیدبک لمسی.
     - فرم درج آزاد مقدار پروتئین/کراتین دلخواه.
     - لیست تایم‌لاین اقلام ثبت‌شده امروز با دکمه حذف.
  2. **تب ۲: نمودارها و آمار (Analytics & Trends):**
     - نمودار خطی روند ۳۰ روزه پروتئین با خط‌چین نشان‌دهنده تارگت روزانه.
     - نمودار میله‌ای وضعیت کراتین و ویتامین‌ها.
     - کارت‌های خلاصه آماری: میانگین مصرف هفته، درصد موفقیت در رسیدن به هدف، طولانی‌ترین پیوستگی.
  3. **تب ۳: اهداف و تنظیمات (Targets & Presets):**
     - انتخابگر متد محاسبه: هوشمند (بر پایه وزن ضربدر ضریب) یا دستی (وارد کردن مستقیم).
     - چک‌لیست ویتامین‌های فعال ورزشی.
     - فهرست و فرم افزودن/ویرایش پریست‌ها و منابع پروتئینی دلخواه کاربر.

---

## ۵. استانداردهای بصری و بومی‌سازی (Design & i18n)

- رعایت کامل سیستم طراحی بیوپاد (`DESIGN.md`): کارت‌های شیشه‌ای Alabaster Canvas (`#F5F7FB`) در تم روشن، سطوح تیره لوکس با بوردر مویرگی در تم تاریک.
- ارقام تماماً فارسی با `toPersianDigits` و جداکننده‌های محلی.
- پشتیبانی کامل از چینش راست‌به‌چپ (RTL-first).
