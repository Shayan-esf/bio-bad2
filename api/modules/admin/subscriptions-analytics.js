/* Admin sales analytics payload builder (extracted from admin/subscriptions.js). */

const DEFAULT_FEEDBACKS = [
  {
    id: 'fb_1',
    traineeName: 'امیرحسین رضایی',
    coachName: 'استاد علی امینی',
    rating: 5,
    date: '۱۴۰۴/۱۱/۰۲',
    packageTitle: 'پکیج ماهانه برنامه تمرینی و تغذیه',
    comment: 'برنامه تمرینی و ماکروشماری فوق‌العاده دقیق بود. توی یک ماه ۴ کیلوگرم کاهش چربی داشتم بدون افت عضلانی.',
  },
  {
    id: 'fb_2',
    traineeName: 'مریم صادقی',
    coachName: 'سارا احمدی',
    rating: 5,
    date: '۱۴۰۴/۱۰/۲۸',
    packageTitle: 'کوچینگ VIP تمام‌عیار',
    comment: 'خانم احمدی هر روز فرم حرکات من رو بررسی می‌کردن و درد گودی کمرم کاملاً برطرف شد. بهترین تجربه مربیگری من بود.',
  },
  {
    id: 'fb_3',
    traineeName: 'پویا مرادی',
    coachName: 'رضا کمالی',
    rating: 4,
    date: '۱۴۰۴/۱۰/۱۸',
    packageTitle: 'دوره کات مسابقه‌ای',
    comment: 'برنامه اسپلیت پرفشار و حرفه‌ای بود. سیستم تغذیه مسابقه‌ای دقیق چیده شده بود و از نتایج کاملاً راضیم.',
  },
  {
    id: 'fb_4',
    traineeName: 'مهرداد کاظمی',
    coachName: 'استاد علی امینی',
    rating: 5,
    date: '۱۴۰۴/۱۰/۰۵',
    packageTitle: 'هایپرتروفی پیشرفته',
    comment: 'افزایش چشمگیر رکوردهای حرکات چندمفصلی. اصلاح هفتگی برنامه باعث شد از استپ عضلانی به سرعت خارج بشم.',
  },
  {
    id: 'fb_5',
    traineeName: 'فرزاد کریمی',
    coachName: 'رضا کمالی',
    rating: 4,
    date: '۱۴۰۴/۰۹/۲۴',
    packageTitle: 'دوره حجم و کات',
    comment: 'جدول زمان‌بندی مکمل‌های مجاز علمی بود و سطح توان من در جلسات تمرینی به شکل محسوسی بالا رفت.',
  },
];

const TOP_RENEWED_TRAINEES = [
  { id: 'tr_renew_1', name: 'امیرحسین رضایی', phone: '۰۹۱۲۴۴۵۵۶۶۷', coachName: 'استاد علی امینی', renewalsCount: 5, totalSpent: 6800000, lastPackage: 'پکیج ماهانه برنامه تمرینی و تغذیه', loyaltyTier: 'gold', lastRenewalDate: '۱۴۰۴/۱۱/۰۱' },
  { id: 'tr_renew_2', name: 'مریم صادقی', phone: '۰۹۳۵۲۲۳۳۴۴۵', coachName: 'سارا احمدی', renewalsCount: 4, totalSpent: 9600000, lastPackage: 'کوچینگ VIP تمام‌عیار بیوپاد', loyaltyTier: 'gold', lastRenewalDate: '۱۴۰۴/۱۰/۲۰' },
  { id: 'tr_renew_3', name: 'پویا مرادی', phone: '۰۹۱۸۱۱۱۲۲۳۳', coachName: 'رضا کمالی', renewalsCount: 3, totalSpent: 4250000, lastPackage: 'دوره ماهانه کات و هایپرتروفی مسابقه‌ای', loyaltyTier: 'silver', lastRenewalDate: '۱۴۰۴/۱۰/۱۵' },
  { id: 'tr_renew_4', name: 'مهرداد کاظمی', phone: '۰۹۱۹۳۳۳۴۴۵۵', coachName: 'استاد علی امینی', renewalsCount: 3, totalSpent: 3900000, lastPackage: 'پکیج ماهانه هایپرتروفی پیشرفته', loyaltyTier: 'silver', lastRenewalDate: '۱۴۰۴/۰۹/۲۸' },
  { id: 'tr_renew_5', name: 'ندا قاسمی', phone: '۰۹۳۰۵۵۵۶۶۷۷', coachName: 'سارا احمدی', renewalsCount: 2, totalSpent: 2400000, lastPackage: 'پکیج ماهانه فانکشنال و تناسب اندام بانوان', loyaltyTier: 'bronze', lastRenewalDate: '۱۴۰۴/۰۹/۱۰' },
];

const NON_RENEWED_TRAINEES = [
  { id: 'tr_churn_1', name: 'کاوه راد', phone: '۰۹۱۲۱۱۱۳۳۵۵', coachName: 'استاد علی امینی', lastPackage: 'پکیج ماهانه برنامه تمرینی و تغذیه', expiryDate: '۱۴۰۴/۱۰/۱۵', expiredDaysAgo: 16, lastReminderSentAt: null },
  { id: 'tr_churn_2', name: 'زهرا تهرانی', phone: '۰۹۳۵۸۸۸۹۹۲۲', coachName: 'سارا احمدی', lastPackage: 'پکیج ماهانه فانکشنال بانوان', expiryDate: '۱۴۰۴/۱۰/۰۸', expiredDaysAgo: 23, lastReminderSentAt: '۱۴۰۴/۱۰/۲۵' },
  { id: 'tr_churn_3', name: 'فرزاد کریمی', phone: '۰۹۱۹۷۷۷۴۴۱۱', coachName: 'رضا کمالی', lastPackage: 'دوره ماهانه کات و فیگورینگ', expiryDate: '۱۴۰۴/۱۰/۲۴', expiredDaysAgo: 7, lastReminderSentAt: null },
  { id: 'tr_churn_4', name: 'المیرا رستمی', phone: '۰۹۱۲۳۳۳۲۲۱۱', coachName: 'سارا احمدی', lastPackage: 'جلسه اختصاصی حرکات اصلاحی و پیلاتس', expiryDate: '۱۴۰۴/۰۹/۲۸', expiredDaysAgo: 33, lastReminderSentAt: null },
  { id: 'tr_churn_5', name: 'علیرضا شایسته', phone: '۰۹۱۷۶۶۶۵۵۴۴', coachName: 'استاد علی امینی', lastPackage: 'پکیج ماهانه هایپرتروفی پیشرفته', expiryDate: '۱۴۰۴/۱۰/۲۶', expiredDaysAgo: 5, lastReminderSentAt: null },
];

const SALES_SUMMARY = {
  totalRevenue: 28450000,
  totalOrders: 24,
  averageOrderValue: 1185000,
  monthlyGrowthRate: '+18.5%',
  packageBreakdown: [
    { title: 'پکیج ماهانه برنامه تمرینی و تغذیه', count: 14, revenue: 16800000, pct: 59 },
    { title: 'کوچینگ VIP تمام‌عیار بیوپاد', count: 5, revenue: 12000000, pct: 42 },
    { title: 'جلسات تمرینی خصوصی (آنلاین/حضوری)', count: 5, revenue: 1750000, pct: 6 },
  ],
  topCoaches: [
    { name: 'استاد علی امینی', salesCount: 11, revenue: 14200000, activeTrainees: 18 },
    { name: 'سارا احمدی', salesCount: 8, revenue: 9800000, activeTrainees: 14 },
    { name: 'رضا کمالی', salesCount: 5, revenue: 4450000, activeTrainees: 12 },
  ],
};

export function buildSalesAnalyticsPayload(db) {
  db.coachRequests = db.coachRequests || [];
  db.feedbacks = db.feedbacks || DEFAULT_FEEDBACKS.map(item => ({ ...item }));
  return {
    salesSummary: SALES_SUMMARY,
    topRenewedTrainees: TOP_RENEWED_TRAINEES,
    nonRenewedTrainees: NON_RENEWED_TRAINEES,
    feedbacks: db.feedbacks,
  };
}
