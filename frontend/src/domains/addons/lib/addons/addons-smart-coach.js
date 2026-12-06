// The intelligence and motivation modules: the AI coach (the Pro tier's flagship) and
// the challenges layer that is free for everyone.

export const PRO_PLANS = [
  { label: 'ماهانه', priceToman: 149000, period: 'هر ماه' },
  {
    label: 'سالانه',
    priceToman: 1290000,
    period: 'هر سال',
    savingPercent: 28,
    note: 'معادل ۱۰۷٬۵۰۰ تومان در ماه',
  },
]

export const SMART_COACH_ADDONS = [
  // 14. AI Bio-Coach
  {
    id: 'ai_coach',
    name: 'دستیار و مربی هوش مصنوعی بیوپاد',
    englishName: 'BioPad AI Performance Coach',
    tagline: 'تحلیل همه‌جانبه خواب، بار تمرین، تغذیه و صدور راهنمایی‌های فیزیولوژیک',
    group: 'aiLifestyle',
    access: 'pro',
    needs: 'phone',
    icon: 'sparkles',
    colors: ['#7C3AED', '#C4B5FD'],
    enabled: false,
    badge: 'پیشرفته',
    surface: 'صفحه دستیار هوشمند بیوپاد',
    route: '/assistant',
    plans: PRO_PLANS,
    recommendedBecause: 'برای دریافت تحلیل شخصی‌سازی‌شده و پاسخ سریع به سوالات تمرینی و مکمل',
    jobs: [
      {
        when: 'قبل از جلسه تمرین یا پس از ثبت خواب نامناسب',
        want: 'می‌خواهم مربی هوشمند حجم و سنگینی وزنه‌ها را تنظیم کند تا دچار آسیب نشوم.',
      },
      {
        when: 'هنگام سوال در مورد نحوه اجرای یک حرکت یا جایگزین آن',
        want: 'می‌خواهم بر اساس آسیب‌دیدگی‌ها و تجهیزات دسترسی پاسخ دقیق بگیرم.',
      },
    ],
    features: [
      { icon: 'sparkles', title: 'آگاهی عمیق از تاریخچه رکوردهای ورزشی', detail: 'پاسخ‌دهی دقیق بر مبنای لاگ تمرینات و فیزیولوژی شما' },
      { icon: 'bolt', title: 'پیشنهادهای خودکار تنظیم RIR و تناژ', detail: 'تطبیق خودکار جلسات با خستگی سیستم عصبی' },
      { icon: 'chat', title: 'مشاوره استراتژی مکمل و هیدراتاسیون', detail: 'زمان‌بندی مصرف کراتین، کافئین و الکترولیت‌ها' },
    ],
    installs: 15100,
    rating: 4.97,
    retention: 96,
  },
  // 15. Challenges & Consistency Streaks
  {
    id: 'challenges_gamification',
    name: 'چالش‌ها، مدال‌ها و رگه‌های پیوستگی',
    englishName: 'Challenges & Consistency Streaks',
    tagline: 'چالش‌های دوره‌ای، رگه‌های روزانه (Streak)، پاداش‌های انگیزشی و ماموریت‌ها',
    group: 'aiLifestyle',
    access: 'pro',
    needs: 'phone',
    icon: 'trophy',
    colors: ['#F59E0B', '#FBBF24'],
    enabled: false,
    badge: 'انگیزشی',
    surface: 'کارت چالش‌ها در صفحه امروز و صفحه چالش‌ها',
    route: '/challenges',
    recommendedBecause: 'پیوستگی در تمرین مهم‌ترین عامل موفقیت ورزشی است',
    jobs: [
      {
        when: 'در شروع هفته یا ماه جدید',
        want: 'می‌خواهم به یک چالش ورزشی بپیوندم تا تعهد و انگیزه‌ام برای ثبت منظم تقویت شود.',
      },
      {
        when: 'پس از تداوم در تمرینات',
        want: 'می‌خواهم رگه (Streak) فعال را حفظ کرده و مدال‌های دستاورد را باز کنم.',
      },
    ],
    features: [
      { icon: 'flame', title: 'پایش رگه‌های تمرین و تغذیه', detail: 'شمارش روزهای متوالی پایبندی با سپر یخ‌زدگی (Streak Freeze)' },
      { icon: 'trophy', title: 'چالش‌های متنوع ورزشی و سبک زندگی', detail: 'چالش‌های هفتگی حجم، هیدراتاسیون و خواب منظم' },
      { icon: 'medal', title: 'ویترین مدال‌ها و افتخارات ورزشی', detail: 'کسب نشان‌های سطوح برنزی، نقره‌ای، طلایی و الماسی' },
    ],
    installs: 17400,
    rating: 4.95,
    retention: 97,
  },
  // 16. Gym Membership & Club Pass Management
  {
    id: 'gym_membership',
    name: 'مدیریت باشگاه و کارت عضویت',
    englishName: 'Gym Membership & Club Pass',
    tagline: 'پیگیری جلسات باقی‌مانده، تاریخ انقضا، سابقه حضور و کارت دیجیتال باشگاه',
    group: 'aiLifestyle',
    access: 'free',
    needs: 'phone',
    icon: 'trophy',
    colors: ['#8B5CF6', '#C4B5FD'],
    enabled: false,
    badge: 'باشگاه',
    surface: 'کارت مدیریت باشگاه در صفحه آمار و صفحه اشتراک باشگاه',
    route: '/membership',
    recommendedBecause: 'برای پیگیری دقیق جلسات باقی‌مانده، اعتبار اشتراک و تمدید به‌موقع باشگاه',
    jobs: [
      {
        when: 'پیش از پایان ماه یا نزدیک شدن به اتمام جلسات اشتراک',
        want: 'می‌خواهم تعداد جلسات باقی‌مانده و روزهای اعتبار اشتراک باشگاهی را یک‌جا ببینم.',
      },
    ],
    features: [
      { icon: 'trophy', title: 'شمارش خودکار جلسات باقی‌مانده', detail: 'محاسبه دقیق جلسات مصرف‌شده، باقی‌مانده و تاریخ انقضای اشتراک' },
      { icon: 'key', title: 'کارت دیجیتال و سابقه وفاداری', detail: 'ثبت مشخصات باشگاه، کمد، مربی صادرکننده و نشان‌های حضور' },
    ],
    installs: 11200,
    rating: 4.88,
    retention: 92,
  },
]
