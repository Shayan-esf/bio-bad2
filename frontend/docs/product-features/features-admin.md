# امکانات ادمین

> وضعیت: نقشه قابلیت‌های مشاهده‌شده در کد در 2026-12-13؛ وجود کد به معنی انتشار، دسترسی همگانی یا تأیید عملکرد نیست. دسترسی می‌تواند به نقش، اشتراک، تنظیمات، پلتفرم و سرویس وابسته باشد. مسیرهای کد از ریشه مخزن هستند. برای جزئیات دقیق ابتدا کد و تست مربوط را بررسی کنید.

## راهنمای ایجنت

ورودی رابط `/admin` و دروازه دسترسی `frontend/src/views/admin/AdminGuard.jsx` است. رابط تب‌ها در `frontend/src/views/admin/tabs/` و API در `api/modules/admin/` قرار دارد. نام تب به‌تنهایی مجوز هر عملیات را ثابت نمی‌کند؛ مجوز و اعتبارسنجی سمت سرور و تنظیمات محیط را نیز بررسی کنید. پنل مالک باشگاه `/gym-portal` نقش و رابط جداگانه دارد. اسناد دیگر: [کاربر](features-user.md)، [مربی](features-coach.md)، [نمایه](README.md).

| شناسه | حوزه و امکانات قابل بررسی | نقطه شروع رابط | منابع مرتبط |
| --- | --- | --- | --- |
| admin-overview | نمای کلی و شاخص‌های مدیریت | `frontend/src/views/admin/tabs/AdminOverviewTab.jsx` | `api/modules/admin/` |
| admin-users | مدیریت کاربران و شاگردان | `frontend/src/views/admin/tabs/AdminUsersTab.jsx`, `frontend/src/views/admin/tabs/AdminTraineesTab.jsx` | `api/modules/admin/` |
| admin-roles | مدیریت مدیران، نقش‌ها و روش‌های احراز هویت | `frontend/src/views/admin/tabs/AdminAdminsTab.jsx`, `frontend/src/views/admin/tabs/AdminAuthMethodsTab.jsx`, `frontend/src/views/admin/tabs/AdminRoleModalSheet.jsx` | `api/modules/auth/`, `api/modules/admin/` |
| admin-coaches | مربیان، درخواست‌ها، پروفایل و بسته قابلیت‌های مربی | `frontend/src/views/admin/tabs/AdminCoachesTab.jsx`, `frontend/src/views/admin/tabs/coaches/` | `api/modules/admin/coach-feature-packs.js`, `api/modules/coaching/` |
| admin-gyms | باشگاه‌ها، مالکان و بررسی اطلاعات باشگاه | `frontend/src/views/admin/tabs/AdminGymsHeroTab.jsx`, `frontend/src/views/admin/tabs/AdminGymOwnersTab.jsx` | `api/modules/gym/` |
| admin-exercises | کاتالوگ و فرم حرکات | `frontend/src/views/admin/tabs/AdminExercisesTab.jsx`, `frontend/src/views/admin/tabs/exercise-form/` | `api/modules/exercises/` |
| admin-programs | روتین‌ها، بانک برنامه، بسته‌ها و بنر برنامه | `frontend/src/views/admin/tabs/AdminRoutinesTab.jsx`, `frontend/src/views/admin/tabs/AdminProgramBankTab.jsx`, `frontend/src/views/admin/tabs/AdminProgramBundlesTab.jsx`, `frontend/src/views/admin/tabs/AdminPlanBannersTab.jsx` | `api/modules/admin/` |
| admin-challenges | مدیریت چالش‌های ۳۰ روزه | `frontend/src/views/admin/tabs/AdminThirtyDayChallengesTab.jsx` | `api/modules/challenges/` |
| admin-courses | مدیریت دوره‌های ویدیویی | `frontend/src/views/admin/tabs/AdminVideoCoursesTab.jsx` | `api/modules/video-courses/` |
| admin-content | مقاله، اعلان، کارت درون‌برنامه‌ای و تغییرات نسخه | `frontend/src/views/admin/tabs/AdminArticlesTab.jsx`, `frontend/src/views/admin/tabs/AdminAnnouncementsTab.jsx`, `frontend/src/views/admin/tabs/AdminInAppCardsTab.jsx`, `frontend/src/views/admin/tabs/changelog/` | `api/modules/content/`, `api/modules/push/` |
| admin-shop | محصولات، سفارش، ارسال، نظارت و تحلیل فروشگاه | `frontend/src/views/admin/tabs/AdminShopTab.jsx`, `frontend/src/views/admin/tabs/AdminShopOrdersPanel.jsx`, `frontend/src/views/admin/tabs/AdminShopAnalyticsPanel.jsx` | `api/modules/shop/` |
| admin-billing | اشتراک‌ها، سطوح، کدها، رسیدها، کوپن و تحلیل تمدید | `frontend/src/views/admin/tabs/AdminSubscriptionsTab.jsx`, `frontend/src/views/admin/tabs/AdminSubscriptionCodes.jsx`, `frontend/src/views/admin/tabs/AdminCouponsTab.jsx`, `frontend/src/views/admin/tabs/AnalyticsRenewalsTab.jsx` | `api/modules/billing/` |
| admin-growth | معرفی، دعوت و بازاریابی مجدد | `frontend/src/views/admin/tabs/AdminReferralsTab.jsx`, `frontend/src/views/admin/tabs/AdminInvitesTab.jsx`, `frontend/src/views/admin/tabs/AdminRemarketingTab.jsx` | `api/modules/referrals/` |
| admin-analytics | تحلیل شاخص‌های محصول | `frontend/src/views/admin/tabs/AdminAnalyticsTab.jsx`, `frontend/src/views/admin/tabs/analytics/` | `api/modules/admin/` |
| admin-ai-vision | تنظیمات مربی هوشمند و قواعد تحلیل حرکتی | `frontend/src/views/admin/tabs/AdminAiCoachTab.jsx`, `frontend/src/views/admin/tabs/AdminVisionRulesTab.jsx` | `api/modules/assistant/`, `api/modules/vision/` |
| admin-solar | مدیریت بخش سولار | `frontend/src/views/admin/tabs/AdminSolarTab.jsx` | `frontend/src/domains/solar/` |
| admin-operations | سیستم، پشتیبان‌گیری و سوابق ممیزی | `frontend/src/views/admin/tabs/AdminSystemTab.jsx`, `frontend/src/views/admin/tabs/AdminBackupTab.jsx`, `frontend/src/views/admin/tabs/AdminAuditTab.jsx` | `api/modules/system/`, `api/modules/admin/` |

برای هر تغییر عملیاتی، رفتار واقعی، سطح دسترسی، وابستگی سرویس و اثر آن را در کد و تست همان عملیات بررسی کنید.

## شرح امکانات ادمین

### admin-overview — نمای کلی
داشبورد ورودی برای دیدن شاخص‌ها و دسترسی به بخش‌های مدیریت است. اعداد و دامنه زمانی هر شاخص را باید از منبع داده همان کارت بررسی کرد.

### admin-users — کاربران و شاگردان
مدیر می‌تواند فهرست کاربران و داده‌های مرتبط با شاگردان را بررسی و از ابزارهای مدیریتی مربوط استفاده کند. عملیات مجاز و دامنه داده برای هر نقش باید در API کنترل شود.

### admin-roles — مدیران و احراز هویت
این بخش‌ها برای مدیریت مدیران، نقش‌ها و روش‌های ورود در دسترس‌اند. تنظیم رابط به‌تنهایی جای کنترل دسترسی سمت سرور را نمی‌گیرد و اثر هر تغییر بر حساب‌های موجود باید در منطق مربوط بررسی شود.

### admin-coaches — مربیان
مدیریت مربیان شامل فهرست، درخواست‌های مرتبط و ابزار ویرایش یا بررسی پروفایل است. بسته‌های قابلیت مربی نیز از مسیر اختصاصی مدیریت می‌شوند؛ فعال بودن قابلیت برای یک مربی به وضعیت و تنظیمات بسته او بستگی دارد.

### admin-gyms — باشگاه‌ها و مالکان
مدیر اطلاعات باشگاه‌ها و مالکان را مرور می‌کند و به جریان ایجاد، ویرایش یا بررسی اطلاعات باشگاه دسترسی دارد. رابطه مالک، باشگاه و مربی در مدل و مجوزهای سرور تعیین می‌شود.

### admin-exercises — کاتالوگ حرکت
ابزار کاتالوگ و فرم حرکت برای نگهداری داده‌های حرکات مورد استفاده در کتابخانه و برنامه‌ها هستند. تغییر محتوای حرکت می‌تواند بر چند جریان مصرف‌کننده اثر بگذارد؛ قرارداد و وابستگی‌های داده را بررسی کنید.

### admin-programs — روتین و بانک برنامه
مدیر روتین‌ها، برنامه‌های بانک، بسته‌های ترکیبی و بنرهای برنامه را مدیریت می‌کند. برنامه پایه، بسته و بنر موجودیت‌های جدا هستند؛ انتشار یا تخصیص هرکدام به جریان مربوط بستگی دارد.

### admin-challenges — چالش ۳۰ روزه
این بخش فرم و ابزار مدیریت محتوای چالش‌های ۳۰ روزه را فراهم می‌کند. زمان‌بندی، روزها و وضعیت انتشار را باید بر اساس مدل چالش و API مربوط بررسی کرد.

### admin-courses — دوره ویدیویی
مدیر محتوای دوره‌های ویدیویی را از رابط مدیریت دوره‌ها پیگیری می‌کند. دوره، جلسات، فایل‌ها و دسترسی خریدار می‌توانند وضعیت جداگانه داشته باشند و برای تغییر هرکدام بررسی جریان مربوط لازم است.

### admin-content — محتوا و پیام‌های درون برنامه
مقالات، اعلان‌ها، کارت‌های درون‌برنامه‌ای و محتوای تغییرات نسخه ابزارهای جداگانه دارند. محتوای آماده‌سازی‌شده لزوماً به معنی انتشار یا ارسال به همه کاربران نیست؛ وضعیت و مخاطب را در همان ابزار بررسی کنید.

### admin-shop — نظارت بر فروشگاه
ابزارهای فروشگاه برای بررسی محصولات و سفارش‌ها، جزئیات سفارش، ارسال و تحلیل عملکرد به کار می‌روند. پرداخت، لغو، بازپرداخت و ارسال اثر عملیاتی دارند و وضعیت واقعی آنها را باید در API و سرویس مربوط دید.

### admin-billing — اشتراک و تخفیف
مدیر پلن‌ها و سطوح، کد اشتراک، رسیدها، کوپن و گزارش تمدید را در بخش‌های مربوط مدیریت یا بررسی می‌کند. کد، کوپن، رسید و اشتراک مفاهیم مستقل‌اند و اعمال هرکدام محدودیت و وضعیت خاص خود را دارد.

### admin-growth — معرفی و بازاریابی
ابزار معرفی، دعوت و بازاریابی مجدد برای بررسی و مدیریت جریان‌های رشد استفاده می‌شوند. شرایط واجد بودن، مخاطب و اثر ارسال یا اعمال پاداش را باید در پیاده‌سازی مربوط بررسی کرد.

### admin-analytics — تحلیل محصول
تب تحلیل، گزارش‌ها و نماهای مرتبط با شاخص‌های محصول را جمع می‌کند. برای تفسیر هر عدد به تعریف شاخص، بازه زمانی و منبع داده همان گزارش مراجعه کنید.

### admin-ai-vision — هوش مصنوعی و تحلیل حرکتی
تنظیمات مربی هوشمند و قواعد vision به مدیر امکان اداره بخش‌هایی از رفتار این قابلیت‌ها را می‌دهند. نتیجه عملی وابسته به پیکربندی، مدل و سرویس است و رابط مدیریت به‌تنهایی نشان‌دهنده فعال بودن آنها نیست.

### admin-solar — مدیریت سولار
این بخش برای نگهداری داده‌ها و محتوای تجربه سولار استفاده می‌شود. تغییرات آن بر فهرست خدمات و جزئیات نمای کاربر اثر می‌گذارد؛ مسیر داده و وضعیت انتشار را در همان جریان بررسی کنید.

### admin-operations — سیستم، پشتیبان و ممیزی
ابزارهای سیستم، پشتیبان و ممیزی برای مشاهده و انجام عملیات مدیریتی مربوط طراحی شده‌اند. نوع اطلاعات ثبت‌شده، ظرفیت بازیابی و مجوز هر عملیات به اجرای واقعی و پیکربندی سرور بستگی دارد.
