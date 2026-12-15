# نمایه قابلیت‌های بیوپاد برای انسان و ایجنت

آخرین بررسی ساختار کد: 2026-12-13. این فهرست نقشهٔ قابلیت‌ها و نقطهٔ شروع بررسی است، نه تضمین تکمیل، انتشار یا صحت عملکرد در همه دستگاه‌ها.

## روش استفاده و اعتبار

- منبع حقیقت، کد و پیکربندی جاری است. وجود مسیر، ماژول یا تست نشان‌دهندهٔ وجود پیاده‌سازی است؛ به‌تنهایی انتشار، دسترسی برای همه کاربران یا عملکرد کامل را ثابت نمی‌کند.
- مسیرهای زیر نسبت به ریشهٔ مخزن‌اند. برای تغییر هر قابلیت، ابتدا route، دامین و API مرتبط را بررسی و سپس تست‌های همان بخش را اجرا کنید. نام و مجوزها، feature flag، اشتراک، پلتفرم و وضعیت سرور ممکن است دسترسی را محدود کنند.
- متن چهار سند موضوعی سابق با عنوان‌های زیر حفظ شده اما ادعاهای جزئی آن هنوز نیازمند راستی‌آزمایی‌اند. اگر با این نمایه یا کد اختلاف داشتند، کد مقدم است. از ادعاهای مطلق مانند «کاملاً آفلاین»، «همه دستگاه‌ها» و نتیجهٔ پزشکی بدون بررسی مستقل استفاده نکنید.
- مسیرهای API در `api/modules/` و رابط‌ها در `frontend/src/domains/` و `frontend/src/views/` قرار دارند. `frontend/src/app/routes.jsx` منبع مسیرهای رابط است. جزئیات معماری در `CLAUDE.md` و `api/ARCHITECTURE.md` است.

## اسناد نقش‌محور

- [کاربر و ورزشکار](features-user.md)
- [مربی](features-coach.md)
- [ادمین](features-admin.md)

## اسناد موضوعی

- [تمرین و پیشرفت](features-training.md)
- [تغذیه و سلامت](features-nutrition-health.md)
- [مربی و شاگرد](features-coach.md)
- [پلتفرم و مدیریت](features-platform.md)

## فهرست قابلیت‌ها

هر ردیف: شناسه پایدار، کاربرد، مسیر کاربر در صورت وجود و محل شروع در کد. مسیرها نماینده‌اند و ممکن است قابلیت‌های دیگری در sheet یا تب داشته باشند.

### ورزشکار: تمرین و پیشرفت

| شناسه | قابلیت و محدوده | مسیر رابط | نقطه شروع کد |
| --- | --- | --- | --- |
| home | خانه، نوار هفته، کارت‌ها، اهداف روزانه، پیوستگی و دسترسی سریع | `/home` | `frontend/src/domains/today/features/` |
| first-plan | پرسش‌های ساخت اولین برنامه و انتخاب برنامه متناسب؛ بانک برنامه | `/home`, `/plan` | `frontend/src/domains/today/features/workout-hero/`, `frontend/src/domains/workout/lib/trial-plan*` |
| plans | برنامه هفتگی، روتین‌ها، ویرایش روز و حرکات | `/plan`, `/plan/r/:id` | `frontend/src/domains/plan/` |
| workout | اجرای تمرین، ثبت ست و تایمر، پایان و گزارش، راهنمای پیشرفت | `/workout`, `/workout/report/:id` | `frontend/src/domains/workout/`, `api/modules/workouts/` |
| exercises | کتابخانه و جزئیات حرکات و عضلات | `/library`, `/muscles` | `frontend/src/domains/exercises/`, `api/modules/exercises/` |
| progress | آمار، تاریخچه، پیشرفت حرکت، وزن، اندازه‌ها، تعادل و عکس | `/stats`, `/history`, `/weight-trend`, `/measurements`, `/structural-balance`, `/progress-photos` | `frontend/src/domains/stats/`, `frontend/src/domains/weight/`, `frontend/src/views/progress/` |
| challenges | چالش‌های شخصی و ۳۰ روزه، برنامه روزانه و پیگیری پیشرفت | `/challenges`, `/thirty-day-challenges` | `frontend/src/domains/challenges/`, `frontend/src/domains/today/features/thirty-day-challenges/`, `api/modules/challenges/` |
| guided-programs | برنامه‌های هدایت‌شده در خانه و رفع درد | `/home-programs`, `/pain-relief` | `frontend/src/domains/today/features/guided-programs/`, `frontend/src/views/` |
| goals-notes | هدف‌ها، مدال‌ها، یادداشت روزانه | `/daily-note`, `/home` | `frontend/src/domains/goals/`, `frontend/src/domains/badges/`, `frontend/src/domains/today/features/daily-note/` |
| vision | امکانات تحلیل حرکتی و قوانین مربوط به بینایی | وابسته به جریان تمرین و تنظیمات | `api/modules/vision/`, `frontend/src/domains/coaching/features/vision-analytics/`, `frontend/src/views/admin/tabs/AdminVisionRulesTab.jsx` |

### تغذیه، سلامت و ابزارها

| شناسه | قابلیت و محدوده | مسیر رابط | نقطه شروع کد |
| --- | --- | --- | --- |
| calories | ثبت غذا، کالری و درشت‌مغذی‌ها، اسکن غذا و بارکد، تحلیل تغذیه | `/calories`, `/nutrition-analytics` | `frontend/src/domains/nutrition/flows/`, `frontend/src/domains/nutrition/lib/calorie/`, `api/modules/calories/` |
| diet | برنامه غذایی، وعده‌ها و ابزارهای رژیم و ارزیابی تغذیه | `/nutrition`, `/nutrition-care`, `/diet-plan` | `frontend/src/domains/nutrition/`, `api/modules/diet/` |
| hydration-fasting | ثبت آب و پیگیری ناشتا بودن | `/hydration`, `/fasting` | `frontend/src/domains/today/features/water-tracker/`, `frontend/src/domains/today/features/fasting/` |
| caffeine | ثبت و تحلیل کافئین | `/caffeine` | `frontend/src/domains/today/features/caffeine/` |
| temptations-glp1 | امکانات مرتبط با وسوسه غذایی و GLP-1 | `/temptations`, `/glp1` | `frontend/src/domains/nutrition/features/temptations/`, `frontend/src/domains/nutrition/features/glp1/`, `api/modules/medication/` |
| supplements | پایش مکمل و امکانات مرتبط با تجویز مربی | جریان تغذیه و مربی | `frontend/src/domains/coaching/features/supplements/`, `api/modules/supplements/` |
| health | شاخص‌های سلامت، خواب و ثبت دستی، گام، ضربان، اکسیژن، دما و سلامت بانوان | `/health`, `/sleep`, `/sleep/manual`, `/steps`, `/heart`, `/blood-oxygen`, `/skin-temperature`, `/womens` | `frontend/src/domains/health/`, `api/modules/health/` |
| health-integrations | اتصال داده‌های سلامت و Strava؛ نیازمند سرویس، دستگاه و مجوزهای مربوط | `/health`, `/strava` | `frontend/src/domains/health/platform/`, `api/modules/strava/` |
| tools | محاسبه‌گرهای قدرت، هوازی، ترکیب بدن، تغذیه و ریکاوری | `/tools`, `/tools/:toolId` | `frontend/src/domains/tools/lib/tools-catalog.js` |

### مربی، باشگاه و مدیریت

| شناسه | قابلیت و محدوده | مسیر رابط | نقطه شروع کد |
| --- | --- | --- | --- |
| coach-discovery | فهرست و پروفایل مربی، نمونه‌کار، چالش‌ها و دوره‌ها | `/coaches`, `/coaches/:id` | `frontend/src/domains/coaching/`, `frontend/src/views/coaching/` |
| coaching | درخواست و ارتباط با مربی، چت و راه‌اندازی | `/coach`, `/coach/intake`, `/coach/setup` | `frontend/src/domains/coaching/`, `api/modules/coaching/`, `api/modules/coach/` |
| coach-workbench | شاگردان، برنامه تمرینی و غذایی، بانک برنامه، عکس‌ها، یادداشت، تحلیل، کلاس، شهریه و چالش | `/coach/trainees` | `frontend/src/domains/coaching/features/` |
| gym | عضویت، چک‌این و درگاه باشگاه | `/membership`, `/checkin`, `/gym-portal` | `frontend/src/domains/membership/`, `frontend/src/domains/gym/`, `frontend/src/domains/gym-portal/`, `api/modules/gym/`, `api/modules/checkin/` |
| admin | مدیریت کاربران، مربیان، باشگاه‌ها، محتوا، حرکات، برنامه، چالش، دوره، فروشگاه، اشتراک، اعلان و سیستم | `/admin` | `frontend/src/views/admin/tabs/`, `api/modules/admin/` |

### محتوا، تجارت و پلتفرم

| شناسه | قابلیت و محدوده | مسیر رابط | نقطه شروع کد |
| --- | --- | --- | --- |
| shop | فهرست و جزئیات محصولات، سبد، سفارش‌ها و مدیریت فروشگاه | `/shop`, `/shop/:id`, `/shop/orders`, `/coach/shop` | `frontend/src/domains/shop/`, `api/modules/shop/` |
| video-courses | فهرست و جزئیات دوره، جلسات، پخش، پیوست، خرید و پیشرفت | `/video-courses`, `/video-courses/:id` | `frontend/src/domains/video-courses/`, `api/modules/video-courses/` |
| articles | فهرست و جزئیات مقاله و مدیریت محتوا | `/articles`, `/articles/:id` | `frontend/src/domains/articles/`, `api/modules/content/` |
| assistant-companion | دستیار هوشمند و انتخاب کاراکتر همراه | `/assistant`, `/companion/onboarding` | `frontend/src/domains/assistant/`, `frontend/src/domains/companion/`, `api/modules/assistant/` |
| addons-subscription | بازار افزودنی‌ها، جزئیات و پلن‌های اشتراک | `/marketplace`, `/addons/:addonId`, `/subscription/plans` | `frontend/src/domains/addons/`, `frontend/src/domains/subscription/`, `api/modules/billing/` |
| referrals | کد و اشتراک‌گذاری معرفی، تاریخچه و پیشنهادها | `/referral` | `frontend/src/domains/referral/`, `api/modules/referrals/` |
| solar | فهرست خدمات و جزئیات مربی در بخش سولار | `/solar`, `/solar/services`, `/solar/services/:id` | `frontend/src/domains/solar/`, `frontend/src/views/solar/` |
| widgets | ویجت‌های صفحه اصلی و تنظیمات آنها؛ رفتار به سیستم‌عامل وابسته است | تنظیمات ویجت | `frontend/src/domains/widgets/`, `frontend/widget-preview.html`, `frontend/android/`, `frontend/ios/` |
| account-settings | ورود، پروفایل، تنظیمات، اعلان و مدیریت حساب | `/welcome`, `/onboarding`, `/profile`, `/settings`, `/notifications` | `frontend/src/domains/auth/`, `frontend/src/domains/profile/`, `frontend/src/domains/settings/`, `api/modules/auth/`, `api/modules/account/` |
| sync-notifications | همگام‌سازی و اعلان‌ها؛ جزئیات اتصال و پشتیبانی آفلاین باید در هر جریان بررسی شود | تنظیمات و اعلان‌ها | `frontend/src/domains/sync/`, `api/modules/sync/`, `api/modules/push/` |

## محدودیت‌های شناخته‌شده در تفسیر

- مسیر `/readiness` در router فعلاً redirect است؛ وجود کارت آمادگی یا مدل ریکاوری به معنی وجود صفحهٔ مستقل فعال نیست.
- مسیرهای مربی می‌توانند با پیکربندی نمونه محدود شوند؛ مسیر چک‌این نیز به تنظیم وابسته است. پرداخت، هوش مصنوعی، یکپارچه‌سازی سلامت و داده‌های آنلاین به تنظیمات و سرویس‌های خود وابسته‌اند.
- برای قابلیت‌های بومی، آفلاین، پرداخت، داده‌های سلامت و هوش مصنوعی، وضعیت واقعی هر پلتفرم و محیط را جداگانه بررسی کنید. این بررسی از روی ساختار و مسیرهای کد انجام شده و تست سرتاسری یا تأیید انتشار نیست.

## نگهداری این سند

با افزودن یا حذف قابلیت، ردیف مربوط، مسیر کاربر و محل کد را هم‌زمان اصلاح کنید؛ وضعیت مبهم را صریح بنویسید. برای ادعای جزئی به کد، تست یا قرارداد مرتبط ارجاع دهید و قابلیت پیشنهادی را پیاده‌سازی‌شده معرفی نکنید.
