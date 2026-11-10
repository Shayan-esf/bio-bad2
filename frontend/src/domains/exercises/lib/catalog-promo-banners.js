// Promo slides for the exercise catalogue: the bank's own pitches, not the plan page's.
// Same shape as DEFAULT_PLAN_BANNERS so the plan slider can render them without a remote config.
export const DEFAULT_CATALOG_PROMO_BANNERS = {
  enabled: true,
  autoPlay: true,
  interval: 6500,
  slides: [
    {
      id: 'catalog_coach_exclusive_moves',
      active: true,
      title: 'حرکت‌ها و گیف‌های اختصاصی مربیان',
      subtitle: 'مربیان بیوپاد حرکت‌های اختصاصی را با گیف اختصاصی در برنامه‌ات می‌چینند تا اجرای هر تکرار دقیق و بدون اشتباه باشد.',
      ctaText: 'مشاهده برنامه مربیان',
      ctaAction: 'route',
      ctaTarget: '/coaches',
      icon: 'video',
      grad: 'indigo',
    },
    {
      id: 'catalog_fat_burn_package',
      active: true,
      title: 'پکیج اختصاصی حرکات چربی‌سوزی',
      subtitle: 'ترکیب حرکت‌های چربی‌سوزی و برنامه‌های آماده را در چالش‌های ۳۰ روزه ببین و همان‌جا شروع کن.',
      ctaText: 'مشاهده چالش‌های ۳۰ روزه',
      ctaAction: 'route',
      ctaTarget: '/thirty-day-challenges',
      icon: 'flame',
      grad: 'amber',
    },
    {
      id: 'catalog_ai_exercise_deep_dive',
      active: true,
      title: 'توضیح کامل هر حرکت با هوش مصنوعی',
      subtitle: 'با پریمیوم، جزئیات اجرا، اشتباه‌های رایج، عضلات درگیر و جایگزین هر حرکت را از مربی هوشمند بپرس.',
      ctaText: 'فعال‌سازی هوش مصنوعی',
      ctaAction: 'route',
      ctaTarget: '/addons/ai_coach',
      icon: 'sparkles',
      grad: 'purple',
    },
  ],
}
