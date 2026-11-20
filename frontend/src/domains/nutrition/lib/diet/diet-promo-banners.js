// Promo slides above the weekly diet regimen: the coach-package pitch, not the plan page's.
// Shape matches DEFAULT_PLAN_BANNERS so the shared slider renders it without a remote config.
// `audience` is read only on this placement — the diet page knows whether the athlete has no
// plan, a self-built plan, or a coach prescription, and the admin decides which of them see it.
export const DEFAULT_DIET_PROMO_BANNERS = {
  enabled: true,
  autoPlay: true,
  interval: 6500,
  audience: {
    noPlan: true,
    hasPlan: true,
    coachPrescribed: false,
  },
  slides: [
    {
      id: 'diet_coach_package',
      active: true,
      tag: 'رژیم اختصاصی با مربی',
      badge: 'پکیج رژیم + تمرین',
      title: 'رژیم غذایی‌ات را به مربی رسمی بسپار',
      subtitle: 'به‌جای رژیم‌های عمومی اینترنتی، برنامه غذایی متناسب با بدن، سابقه تمرینی و هدف تو را از مربی تاییدشده بگیر؛ همراه با پایش هفتگی و اصلاح ماکروها.',
      ctaText: 'درخواست پکیج از مربی',
      ctaAction: 'route',
      ctaTarget: '/coaches',
      icon: 'apple',
      grad: 'emerald',
    },
    {
      id: 'diet_macro_tuning',
      active: true,
      tag: 'کالری و ماکرو دقیق',
      badge: 'محاسبه اختصاصی',
      title: 'سقف کالری و ماکروهایت را مربی تنظیم می‌کند',
      subtitle: 'مربی کالری، پروتئین، کربوهیدرات و چربی هر روز را بر اساس وزن و حجم تمرین تو می‌بندد و مستقیم روی کالری‌شمار اعمال می‌کند.',
      ctaText: 'انتخاب مربی و دریافت رژیم',
      ctaAction: 'route',
      ctaTarget: '/coaches',
      icon: 'activity',
      grad: 'indigo',
    },
    {
      id: 'diet_weekly_followup',
      active: true,
      tag: 'پیگیری هفتگی',
      badge: 'اصلاح مسیر',
      title: 'هر هفته رژیمت بازبینی و اصلاح می‌شود',
      subtitle: 'روند وزن و پایبندی به برنامه را مربی می‌بیند و رژیم هفته بعد را بر همان اساس به‌روز می‌کند؛ بدون حدس و آزمون و خطا.',
      ctaText: 'مشاهده پکیج‌های رژیم',
      ctaAction: 'route',
      ctaTarget: '/coaches',
      icon: 'clipboard',
      grad: 'amber',
    },
  ],
}
