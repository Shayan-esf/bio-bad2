// The measurement modules: the Plus-gated nutrition analytics first, then the free
// structural-balance, body-measurement, weight-trend and progress-photo views.

export const PLUS_PLANS = [
  { label: 'ماهانه', priceToman: 89000, period: 'هر ماه' },
  {
    label: 'سالانه',
    priceToman: 790000,
    period: 'هر سال',
    savingPercent: 26,
    note: 'معادل ۶۵٬۸۰۰ تومان در ماه',
  },
]

export const ANALYTICS_ADDONS = [
  // 9. Adaptive TDEE & Nutrition Analytics
  {
    id: 'nutrition_analytics',
    name: 'آنالیز متابولیسم و TDEE پویا',
    englishName: 'Adaptive TDEE & Metabolism Analytics',
    tagline: 'محاسبه مصرف واقعی انرژی بر اساس وزن و کالری ثبت‌شده در طول هفته‌ها',
    group: 'analytics',
    access: 'plus',
    needs: 'phone',
    icon: 'chart',
    colors: ['#0284C7', '#38BDF8'],
    enabled: false,
    badge: 'متابولیک',
    surface: 'صفحه آنالیز تغذیه و متابولیسم',
    route: '/nutrition-analytics',
    plans: PLUS_PLANS,
    recommendedBecause: 'برای محاسبه متابولیسم انطباقی واقعی به جای فرمول‌های تخمینی تئوری',
    jobs: [
      {
        when: 'در مواجهه با استپ وزنی یا کاهش سرعت چربی‌سوزی',
        want: 'می‌خواهم نرخ واقعی TDEE متابولیسم بدنم را بدانم تا بودجه دقیق کالری تنظیم شود.',
      },
      {
        when: 'در فازهای مختلف کات و حجم',
        want: 'می‌خواهم درصد سهم BMR، فعالیت غیرتمرینی (NEAT) و تمرین (EAT) را ببینم.',
      },
    ],
    features: [
      { icon: 'chart', title: 'موتور انطباقی TDEE با الگوریتم هموارسازی', detail: 'تطبیق پویا با داده‌های تغییر وزن و دریافت کالری' },
      { icon: 'flame', title: 'تفکیک ۴ مولفه کلیدی مصرف انرژی', detail: 'BMR، NEAT، EAT و اثر گرمازایی غذا (TEF)' },
      { icon: 'target', title: 'پیش‌بینی نرخ هفتگی تغییرات چربی', detail: 'تنظیم مازاد یا کسری حساب‌شده بدون افت عضلانی' },
    ],
    installs: 9400,
    rating: 4.94,
    retention: 94,
  },
  // 10. Structural Balance & Symmetry
  {
    id: 'structural_balance',
    name: 'تعادل ساختاری و تقارن عضلانی',
    englishName: 'Structural Balance & Symmetry',
    tagline: 'ارزیابی نسبت قدرت عضلات موافق و مخالف (Push/Pull) و پیشگیری از آسیب',
    group: 'analytics',
    access: 'free',
    needs: 'phone',
    icon: 'dumbbell',
    colors: ['#8B5CF6', '#C4B5FD'],
    enabled: false,
    badge: 'پیشگیری از آسیب',
    surface: 'صفحه تعادل ساختاری در تب عضلات',
    route: '/structural-balance',
    recommendedBecause: 'برای حفظ بالانس مفاصل شانه و زانو و پیشگیری از ناهنجاری قامتی',
    jobs: [
      {
        when: 'در برنامه‌ریزی حرکات پرسی و کششی',
        want: 'می‌خواهم نسبت بار وارده به بالاتنه سینه و پشت را بسنجم تا شانه به جلو متمایل نشود.',
      },
      {
        when: 'قبل از شروع فاز رکوردگیری قدرتی',
        want: 'می‌خواهم تقارن قدرت دست چپ و راست و زنجیره قدامی/خلفی را بررسی کنم.',
      },
    ],
    features: [
      { icon: 'dumbbell', title: 'نسبت‌های استاندارد تعادل عضلانی', detail: 'محاسبه نسبت رکورد پرس سینه، زیربغل، اسکوات و سرشانه' },
      { icon: 'shield', title: 'شناسایی ناهنجاری‌ها و گپ‌های قدرتی', detail: 'ارائه تمرینات تکمیلی جهت اصلاح زنجیره ضعیف' },
      { icon: 'chart', title: 'نمودار راداری بالانس عضلانی کل بدن', detail: 'ترسیم بصری هماهنگی گروه‌های عضلانی' },
    ],
    installs: 8600,
    rating: 4.92,
    retention: 93,
  },
  // 11. Body Circumference & Tape Logger
  {
    id: 'body_measurements',
    name: 'اندازه‌گیری ابعاد و مترسنج بدنی',
    englishName: 'Body Tape & Circumference Log',
    tagline: 'ثبت دور بازو، سینه، کمر، ران و باسن با تحلیل تغییرات واقعی عضله و چربی',
    group: 'analytics',
    access: 'free',
    needs: 'phone',
    icon: 'ruler',
    colors: ['#10B981', '#6EE7B7'],
    enabled: true,
    badge: 'فیزیک بدنی',
    surface: 'صفحه ابعاد بدنی در پروفایل',
    route: '/measurements',
    recommendedBecause: 'وزن ترازو به تنهایی نشان‌دهنده رشد عضله در کنار چربی‌سوزی نیست',
    jobs: [
      {
        when: 'در پایان هر ۲ الی ۴ هفته تمرینی',
        want: 'می‌خواهم با متر ابعاد اصلی را ثبت کنم تا افزایش سایز بازو و کاهش دور کمر را بسنجم.',
      },
      {
        when: 'در دوره ریکامپوزیشن (عضله‌سازی همزمان با چربی‌سوزی)',
        want: 'می‌خواهم تغییرات فیزیکی بدون تغییر وزن ترازو را مستند کنم.',
      },
    ],
    features: [
      { icon: 'ruler', title: 'نقشه آناتومیک ثبت ابعاد', detail: 'دور بازو منقبض/شل، سینه، شکم، کمر، ران و ساق' },
      { icon: 'trendingUp', title: 'محاسبه خودکار دلتای ماهانه', detail: 'نمایش رشد یا کاهش سانتی‌متری با رنگ اختصاصی' },
      { icon: 'check', title: 'راهنمای استاندارد نقطه‌یابی متر', detail: 'آموزش دقیق محل قرارگیری متر جهت جلوگیری از خطا' },
    ],
    installs: 14700,
    rating: 4.9,
    retention: 95,
  },
  // 12. Weight Trend & Pure Mass
  {
    id: 'weight_trend',
    name: 'روند وزنی و میانگین متحرک خالص',
    englishName: 'Weight Trend & Pure Mass',
    tagline: 'حذف نوسانات آب و سدیم بدن با الگوریتم وزن خالص و شیب واقعی کاهش/افزایش',
    group: 'analytics',
    access: 'free',
    needs: 'phone',
    icon: 'trendingUp',
    colors: ['#F59E0B', '#FDE68A'],
    enabled: true,
    badge: 'دقت بالا',
    surface: 'صفحه روند وزنی',
    route: '/weight-trend',
    recommendedBecause: 'نوسانات آب روزانه نباید تصمیمات تغذیه‌ای شما را دچار خطا کند',
    jobs: [
      {
        when: 'صبح‌ها بعد از توزین',
        want: 'می‌خواهم وزن ترازو را ثبت کنم و اثر احتباس آب یا نمک را فیلتر شده ببینم.',
      },
      {
        when: 'در ارزیابی پایان هفته',
        want: 'می‌خواهم شیب واقعی تغییرات هفتگی (گرم در هفته) را ببینم.',
      },
    ],
    features: [
      { icon: 'chart', title: 'الگوریتم میانگین وزنی متحرک (EMA)', detail: 'فیلتر جهش‌های مقطعی ناشی از گلیکوژن یا نمک' },
      { icon: 'trendingUp', title: 'تحلیل شیب سرعت وزن‌گیری یا کات', detail: 'هشدار افت سریع بافت عضلانی در صورت کسری زیاد' },
      { icon: 'scale', title: 'اتصال خودکار به لاگ روزانه وزن', detail: 'همگام با ثبت وزن روزانه در صفحه خانه' },
    ],
    installs: 16100,
    rating: 4.93,
    retention: 96,
  },
  // 13. Progress Photos & Visual Timeline
  {
    id: 'progress_photos',
    name: 'تایم‌لاین عکس‌های پیشرفت و مقایسه',
    englishName: 'Progress Photos & Visual Timeline',
    tagline: 'ثبت محرمانه و کدگذاری‌شده فیگورهای بدنی، مقایسه قبل/بعد با لایه سایه (Ghost Overlay)',
    group: 'analytics',
    access: 'free',
    needs: 'phone',
    icon: 'camera',
    colors: ['#EC4899', '#F9A8D4'],
    enabled: true,
    badge: 'تصویری',
    surface: 'صفحه عکس‌های پیشرفت در بخش وضعیت',
    route: '/progress-photos',
    recommendedBecause: 'بهترین آینه از کیفیت تفکیک عضلانی و تغییرات ساختار فیزیک شما',
    jobs: [
      {
        when: 'در آغاز و پایان هر دوره تمرینی',
        want: 'می‌خواهم عکس‌های استاندارد فیگورها را کنار هم مقایسه کنم تا جزئیات کات را ببینم.',
      },
      {
        when: 'هنگام عکاسی دوره‌ای جدید',
        want: 'می‌خواهم خطوط شبح‌وار عکس قبلی روی دوربین بیفتد تا ژست و زاویه دقیقاً یکسان باشد.',
      },
    ],
    features: [
      { icon: 'camera', title: 'لایه تراز و سایه هوشمند (Ghost Overlay)', detail: 'تنظیم دقیق زاویه و فاصله لنز برای مقایسه معتبر' },
      { icon: 'lock', title: 'امنیت ۱۰۰٪ آفلاین و محلی', detail: 'ذخیره‌سازی رمزنگاری‌شده در فضای خصوصی دستگاه کاربر' },
      { icon: 'swap', title: 'اسلایدر تعاملی مقایسه قبل و بعد', detail: 'ورق زدن تغییرات بدنی در طول دوره‌ها' },
    ],
    installs: 11900,
    rating: 4.89,
    retention: 92,
  },
]
