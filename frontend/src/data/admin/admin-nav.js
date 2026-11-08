// The admin console's static navigation: the tab list and the sidebar group headings.

export const ADMIN_NAV_ITEMS = [
  { id: 'overview', label: 'نمای کلی و آمار', icon: 'activity', group: 'main' },
  { id: 'analytics', label: 'گزارشات و تحلیل تفصیلی', icon: 'chart', group: 'main' },
  { id: 'users', label: 'مدیریت کاربران', icon: 'users', group: 'main', hasBadge: 'users' },
  { id: 'coaches', label: 'مدیریت مربیان', icon: 'dumbbell', group: 'main' },
  { id: 'trainees', label: 'شاگردان و برنامه‌ها', icon: 'clipboard', group: 'main', hasBadge: 'trainees' },
  { id: 'gyms', label: 'باشگاه‌های همکار', icon: 'tag', group: 'main' },
  { id: 'gyms_hero', label: 'هدر باشگاه‌های همکار', icon: 'chartLine', group: 'content' },
  { id: 'plan_banners', label: 'بنرهای صفحه برنامه', icon: 'sparkles', group: 'content' },
  { id: 'exercises', label: 'بانک و کاتالوگ حرکات', icon: 'barbell', group: 'content' },
  { id: 'routines', label: 'بانک برنامه‌های تمرینی', icon: 'clipboard', group: 'content' },
  { id: 'program_bank', label: 'بانک عمومی رژیم و مکمل', icon: 'apple', group: 'content' },
  { id: 'thirty_day_challenges', label: 'چالش‌های ۳۰ روزه', icon: 'trophy', group: 'content' },
  { id: 'articles', label: 'مقالات و وبلاگ عمومی', icon: 'note', group: 'content' },
  { id: 'changelog', label: 'مدیریت چنج‌لاگ و نسخه‌ها', icon: 'sparkles', group: 'content' },
  { id: 'announcements', label: 'اعلانات و وب‌پوش سراسری', icon: 'bell', group: 'content' },
  { id: 'remarketing', label: 'هوشمندسازی و ریمارکتینگ', icon: 'sparkles', group: 'content' },
  { id: 'coupons', label: 'کدهای تخفیف و جشنواره', icon: 'tag', group: 'finance' },
  { id: 'subscriptions', label: 'اشتراک‌ها و مالی', icon: 'star', group: 'finance' },
  { id: 'referrals', label: 'سیستم ریفرال و معرف‌ها', icon: 'gift', group: 'finance' },
  { id: 'admins', label: 'تیم مدیران و سطوح دسترسی', icon: 'shield', group: 'finance' },
  { id: 'auth_methods', label: 'روش‌های ورود و احراز هویت', icon: 'lock', group: 'finance' },
  { id: 'invites', label: 'کدهای دعوت و ثبت‌نام', icon: 'key', group: 'finance', hasBadge: 'invites' },
  { id: 'coach', label: 'مربی و هوش مصنوعی', icon: 'sparkles', group: 'system' },
  { id: 'vision_rules', label: 'هوش بینایی و بیومکانیک', icon: 'camera', group: 'system' },
  { id: 'backup', label: 'پشتیبان‌گیری و دیسک', icon: 'database', group: 'system' },
  { id: 'audit', label: 'لاگ‌های امنیتی و ممیزی', icon: 'shield', group: 'system', hasBadge: 'audit' },
  { id: 'system', label: 'سلامت و تنظیمات سرور', icon: 'wrench', group: 'system' },
]

export const NAV_GROUPS = [
  { id: 'main', title: 'بخش‌های اصلی' },
  { id: 'content', title: 'محتوا و اطلاع‌رسانی' },
  { id: 'finance', title: 'اشتراک‌ها و دسترسی' },
  { id: 'system', title: 'هوش مصنوعی و سرور' },
]
