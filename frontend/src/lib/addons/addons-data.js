/**
 * «افزودنی‌های ویژه‌ی بیوپاد» — The Catalogue behind the Market.
 *
 * Real, modular capabilities inside BioPad.
 * Every add-on corresponds to actual functional views, analytics,
 * interactive presenters, and bio-intelligence in the app.
 */

export const ADDON_ACCESS = {
  free: {
    id: 'free',
    label: 'رایگان',
    labelEn: 'Free',
    action: 'فعال‌سازی',
    color: '#10B981', // green
    bg: 'rgba(16, 185, 129, 0.1)',
    border: 'rgba(16, 185, 129, 0.25)',
    icon: 'check',
    isPaid: false,
  },
  plus: {
    id: 'plus',
    label: 'پلاس',
    labelEn: 'Plus',
    action: 'فعال‌سازی با پلاس',
    color: '#0284C7', // blue
    bg: 'rgba(2, 132, 199, 0.1)',
    border: 'rgba(2, 132, 199, 0.25)',
    icon: 'crown',
    isPaid: true,
  },
  pro: {
    id: 'pro',
    label: 'حرفه‌ای',
    labelEn: 'Pro',
    action: 'فعال‌سازی با پرو',
    color: '#8B5CF6', // purple
    bg: 'rgba(139, 92, 246, 0.1)',
    border: 'rgba(139, 92, 246, 0.25)',
    icon: 'sparkles',
    isPaid: true,
  },
}

export const ADDON_NEEDS = {
  phone: {
    id: 'phone',
    label: 'فقط گوشی',
    labelEn: 'Phone only',
    icon: 'phone',
  },
  band: {
    id: 'band',
    label: 'نیازمند پایشگر',
    labelEn: 'Requires Band',
    icon: 'sensors',
  },
  gadget: {
    id: 'gadget',
    label: 'ترازو یا ابزار هوشمند',
    labelEn: 'Smart Scale / Tool',
    icon: 'scale',
  },
}

export const ADDON_GROUPS = {
  freeSoftware: {
    id: 'freeSoftware',
    label: 'ماژول‌های پایه و سبک زندگی',
    blurb: 'با همین گوشی به سادگی و بدون نیاز به ابزار جانبی کار می‌کنند.',
    icon: 'phone',
  },
  analytics: {
    id: 'analytics',
    label: 'آنالیز پیشرفته، تقارن و ابعاد',
    blurb: 'روند تغییرات خالص، ابعاد عضلانی، تعادل ساختاری و متابولیسم.',
    icon: 'chart',
  },
  smartCoach: {
    id: 'smartCoach',
    label: 'هوش مصنوعی و انگیزشی',
    blurb: 'دستیار فیزیولوژی ورزشی و سیستم‌های چالش و دستاورد.',
    icon: 'sparkles',
  },
  freeHardware: {
    id: 'freeHardware',
    label: 'پایشگرها و سنسورهای سلامت',
    blurb: 'متصل به ساعت هوشمند و حسگرهای تله‌متری سلامت.',
    icon: 'sensors',
  },
}

const PLUS_PLANS = [
  { label: 'ماهانه', priceToman: 89000, period: 'هر ماه' },
  {
    label: 'سالانه',
    priceToman: 790000,
    period: 'هر سال',
    savingPercent: 26,
    note: 'معادل ۶۵٬۸۰۰ تومان در ماه',
  },
]

const PRO_PLANS = [
  { label: 'ماهانه', priceToman: 149000, period: 'هر ماه' },
  {
    label: 'سالانه',
    priceToman: 1290000,
    period: 'هر سال',
    savingPercent: 28,
    note: 'معادل ۱۰۷٬۵۰۰ تومان در ماه',
  },
]

export const BIOPOD_ADDONS = [
  /*
  // 1. CNS Battery & Recovery (Temporarily disabled)
  {
    id: 'readiness_recovery',
    name: 'باتری آمادگی و ریکاوری عصبی',
    englishName: 'CNS Battery & Readiness',
    tagline: 'شارژ سه‌بعدی باتری زیستی، پیوند ارکان خواب، استرس و بار تمرینی',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'bolt',
    colors: ['#0284C7', '#10B981'],
    enabled: true,
    badge: 'اصلی',
    surface: 'کارت بالای صفحه امروز و صفحه جزئیات ریکاوری',
    route: '/readiness',
    recommendedBecause: 'برای سنجش آمادگی واقعی سیستم عصبی و تنظیم هوشمندانه بار ست‌های تمرین',
    jobs: [
      {
        when: 'قبل از شروع جلسه تمرین',
        want: 'می‌خواهم بدانم شارژ باتری بدنم چقدر است تا برای رکوردزدن یا کاهش حجم تمرین تصمیم بگیرم.',
      },
      {
        when: 'در روزهای پرفشار کاری و کم‌خوابی',
        want: 'می‌خواهم اثر استرس و خواب را در شارژ بدنم ارزیابی کنم تا از تمرین‌زدگی پیشگیری شود.',
      },
    ],
    features: [
      { icon: 'bolt', title: 'باتری ۳ بعدی شارژ زیستی', detail: 'نمایش گرافیکی حجم انرژی بر اساس ارکان چندگانه' },
      { icon: 'moon', title: 'همگام‌سازی ۴۰ درصدی با خواب', detail: 'تاثیر مدت، کیفیت و چرت نیمروزی در شارژ بدن' },
      { icon: 'sparkles', title: 'خوداظهاری استرس و انرژی', detail: 'ثبت سریع سطح تنش روانی، مود و کوفتگی عضلانی' },
      { icon: 'dumbbell', title: 'سنجش خستگی و بار عضلانی', detail: 'تحلیل تناژ، ست‌ها و تمرینات روزهای متوالی' },
    ],
    installs: 19400,
    rating: 4.98,
    retention: 97,
  },
  */

  // 2. Sleep & Recovery Debt Tracker
  {
    id: 'sleep_recovery',
    name: 'پایش هوشمند خواب و ریکاوری',
    englishName: 'Smart Sleep & Recovery Debt',
    tagline: 'محاسبه خواب مورد نیاز بر پایه شدت تمرین، سنجش بدهی خواب و پیوند با ریکاوری',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'moon',
    colors: ['#0284C7', '#38BDF8'],
    enabled: false,
    badge: 'هوشمند',
    surface: 'کارت صفحه امروز و داشبورد خواب',
    route: '/sleep',
    recommendedBecause: 'برای بازسازی سیستم عصبی مرکزی (CNS) و هماهنگی دقیق با کارت ریکاوری روزانه',
    jobs: [
      {
        when: 'صبح پس از بیدار شدن',
        want: 'می‌خواهم ساعت خواب و بیداری را خوداظهاری کنم تا شاخص دقیق آمادگی عصبی امروز محاسبه شود.',
      },
      {
        when: 'پس از تمرین سنگین عصرگاهی',
        want: 'می‌خواهم خواب مورد نیازم بر اساس تناژ و شدت تمرین مشخص شود تا دچار بدهی خواب نشوم.',
      },
    ],
    features: [
      { icon: 'moon', title: 'خواب نیاز تطبیقی با تمرین', detail: 'محاسبه خودکار بر اساس حجم عضلانی و RPE ست‌ها' },
      { icon: 'chart', title: 'پایشگر نموداری بدهی خواب', detail: 'تحلیل تراز بدهی تجمعی ۷ روزه و اثر بر ریکاوری' },
      { icon: 'bolt', title: 'ثبت سریع چرت نیمروزی (Nap)', detail: 'پیش‌تنظیم‌های ۱۵، ۲۵، ۴۵ و ۹۰ دقیقه‌ای' },
      { icon: 'clock', title: 'تحلیل رنج و ثبات ساعت خواب', detail: 'تفکیک تب‌های ساعت خوابیدن و ساعت بیداری' },
    ],
    installs: 16800,
    rating: 4.95,
    retention: 95,
  },

  // 3. Water Tracker
  {
    id: 'water_hydration',
    name: 'پایش مصرف آب و هیدراتاسیون',
    englishName: 'Water & Hydration Tracker',
    tagline: 'هدف‌گذاری پویا بر اساس وزن و تمرین، تقویم کم‌آبی و جوشان‌های هوشمند',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'drop',
    colors: ['#0284C7', '#38BDF8'],
    enabled: false,
    badge: 'پرطرفدار',
    surface: 'کارت صفحه امروز و صفحه هیدراتاسیون',
    route: '/hydration',
    recommendedBecause: 'برای بازدهی بیشینه در روزهای تمرین پرفشار و تنظیم تعادل الکترولیت',
    jobs: [
      {
        when: 'در طول روز و بین ست‌های تمرینی',
        want: 'می‌خواهم با یک لمس حجم آب مصرفی را ثبت کنم تا کسری آب مانع رشد عضلانی‌ام نشود.',
      },
      {
        when: 'در روزهای پرتعریق و گرم',
        want: 'می‌خواهم مکمل‌ها و قرص‌های جوشان الکترولیت مناسب را دریافت کنم تا از خستگی زودرس پیشگیری شود.',
      },
    ],
    features: [
      { icon: 'drop', title: 'محاسبه‌گر خودکار هدف آب', detail: 'تنظیم بر مبنای وزن و شدت تمرین امروز' },
      { icon: 'sparkles', title: 'مخزن تعاملی هیدراتاسیون', detail: 'نمایش فیزیک متحرک سطح آب و حباب‌ها' },
      { icon: 'calendar', title: 'ماتریس روزهای هیدراته', detail: 'پایش روزهای هیدراته در برابر کسری شدید' },
      { icon: 'bolt', title: 'پیشنهاد مکمل جوشان و الکترولیت', detail: 'منیزیم، ویتامین C، سدیم و BCAA' },
    ],
    installs: 14200,
    rating: 4.9,
    retention: 92,
  },

  // 4. Caffeine Window
  {
    id: 'caffeine_window',
    name: 'پنجرهٔ مصرف کافئین و خواب',
    englishName: 'Caffeine & Sleep Window',
    tagline: 'محاسبه زمان مجاز کات‌آف کافئین و پاکسازی خون تا زمان خواب شبانه',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'coffee',
    colors: ['#8B5E34', '#D9A066'],
    enabled: false,
    badge: 'پرطرفدار',
    surface: 'کارت صفحه امروز و صفحه کافئین',
    route: '/caffeine',
    recommendedBecause: 'میانگین به خواب رفتنت این هفته نیازمند تنظیم پنجره مصرف کافئین است',
    jobs: [
      {
        when: 'هنگام برنامه‌ریزی کاری و مصرف قهوه روزانه',
        want: 'می‌خواهم زمان دقیق قطع مصرف کافئین را بدانم تا دچار افت کیفیت خواب عمیق نشوم.',
      },
      {
        when: 'هنگام مصرف مکمل پمپ یا قهوه عصرگاهی',
        want: 'می‌خواهم غلظت باقی‌مانده کافئین در خون هنگام خواب شبانه را بسنجم.',
      },
    ],
    features: [
      { icon: 'clock', title: 'ساعت کات‌آف شخصی‌سازی‌شده', detail: 'بر اساس ساعت بیداری و حساسیت متابولیک' },
      { icon: 'chart', title: 'منحنی نیمه‌عمر کافئین در خون', detail: 'محاسبه غلظت میلی‌گرم در زمان خواب' },
      { icon: 'coffee', title: 'ثبت سریع نوشیدنی‌ها', detail: 'اسپرسو، قهوه دمی، نوشابه، چای و مکمل پمپ' },
    ],
    installs: 12600,
    rating: 4.8,
    retention: 89,
  },

  // 5. Protein & Sports Nutrition
  {
    id: 'protein_nutrition',
    name: 'پروتئین و تغذیه ورزشی',
    englishName: 'Protein & Sports Nutrition',
    tagline: 'توزیع هدفمند پروتئین روزانه، کراتین، ریزمغذی‌ها و سنتز پروتئین عضلانی',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'utensils',
    colors: ['#059669', '#34D399'],
    enabled: true,
    badge: 'ماژول پایه',
    surface: 'کارت صفحه امروز و صفحه تغذیه',
    route: '/nutrition',
    recommendedBecause: 'برای هایپرتروفی عضلانی و جلوگیری از تحلیل بافت در تمرینات قدرتی',
    jobs: [
      {
        when: 'پس از پایان جلسه تمرینی',
        want: 'می‌خواهم میزان پروتئین دریافتی روزانه و توزیع در وعده‌ها را بررسی کنم تا هایپرتروفی حداکثری شود.',
      },
      {
        when: 'هنگام مدیریت رژیم غذایی',
        want: 'می‌خواهم کسری پروتئین تا سقف روزانه را ببینم و منابع غذایی سریع را انتخاب کنم.',
      },
    ],
    features: [
      { icon: 'target', title: 'هدف‌گذاری بر اساس وزن خشک بدنی', detail: 'محاسبه گرم بر کیلوگرم برای فاز حجم یا کات' },
      { icon: 'bolt', title: 'تایمر پنجره آنابولیک و کراتین', detail: 'یادآور وعده‌های غنی از لوسین و آمینو اسیدها' },
      { icon: 'list', title: 'کتابخانه غذاهای غنی از پروتئین', detail: 'ثبت یک‌لمسی مرغ، گوشت، تخم‌مرغ، وی و عدس' },
    ],
    installs: 15800,
    rating: 4.9,
    retention: 94,
  },

  // 6. Weekly Diet & Meal Regimen Management
  {
    id: 'diet_regimen',
    name: 'مدیریت رژیم و برنامه غذایی هفتگی',
    englishName: 'Weekly Diet & Meal Regimen',
    tagline: 'برنامه غذایی روزبه‌روز مربی و ورزشکار، پیوند خودکار با اهداف کالری‌شمار',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'clipboard',
    colors: ['#10B981', '#059669'],
    enabled: true,
    badge: 'جدید',
    surface: 'کارت صفحه امروز و صفحه رژیم غذایی',
    route: '/diet-plan',
    recommendedBecause: 'برای ثبت و پایش دقیق وعده‌ها طبق رژیم مربی و تنظیم خودکار اهداف کالری‌شمار',
    jobs: [
      {
        when: 'ابتدای روز یا پیش از وعده غذایی',
        want: 'می‌خواهم وعده‌های برنامه‌ریزی‌شده امروزم را ببینم و با یک لمس به کالری‌شمار منتقل کنم.',
      },
      {
        when: 'هنگام دریافت رژیم از مربی یا تغییر دوره ورزشی',
        want: 'می‌خواهم برنامه هفتگی وعده‌ها و کالری را تنظیم کنم تا خودکار مبنای کالری‌شمار قرار گیرد.',
      },
    ],
    features: [
      { icon: 'clipboard', title: 'برنامه غذایی ۷ روزه تفکیک‌شده', detail: 'تنظیم دقیق کالری، درشت‌مغذی‌ها و وعده‌ها برای شنبه تا جمعه' },
      { icon: 'bolt', title: 'همگام‌سازی مستقیم با کالری‌شمار', detail: 'تنظیم خودکار بودجه روزانه بدون نیاز به وارد کردن دستی' },
      { icon: 'check', title: 'ثبت سریع وعده‌ها در لاگ روز', detail: 'انتقال یک‌کلیکی غذاهای پیشنهادی امروز به دفترچه کالری' },
      { icon: 'person', title: 'پشتیبانی از رژیم مربی و اختصاصی', detail: 'امکان بازنویسی توسط مربی یا تنظیم آزاد توسط کاربر' },
    ],
    installs: 18200,
    rating: 4.97,
    retention: 96,
  },

  // 7. Calorie Counter & Macro Tracking
  {
    id: 'calorie_counter',
    name: 'کالری‌شمار و تعادل درشت‌مغذی‌ها',
    englishName: 'Calorie & Macro Tracker',
    tagline: 'محاسبه بودجه کالری روزانه، تراز پروتئین، کربوهیدرات و چربی بر اساس تمرین',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'apple',
    colors: ['#EA580C', '#FDBA74'],
    enabled: true,
    badge: 'کاربردی',
    surface: 'کارت صفحه امروز و صفحه کالری‌شمار',
    route: '/calories',
    recommendedBecause: 'برای حفظ بالانس انرژی متناسب با فاز بدنی و اهداف وزنی شما',
    jobs: [
      {
        when: 'در طول روز و پس از صرف هر وعده غذایی',
        want: 'می‌خواهم میزان کالری و درشت‌مغذی‌های دریافتی‌ام را ثبت کنم تا از بودجه روزانه خارج نشوم.',
      },
      {
        when: 'در روزهای پرفشار تمرین',
        want: 'می‌خواهم کالری مصرفی تمرین در بودجه غذایی‌ام لحاظ شود تا دچار کمبود سوخت عضلانی نشوم.',
      },
    ],
    features: [
      { icon: 'apple', title: 'محاسبه‌گر بودجه کالری تطبیقی', detail: 'تنظیم بر پایه فعالیت بدنی و وزن خالص' },
      { icon: 'chart', title: 'حلقه‌های تعادل درشت‌مغذی‌ها', detail: 'پایش همزمان پروتئین، کربوهیدرات و چربی' },
      { icon: 'bolt', title: 'بانک جامع ارزش‌های غذایی', detail: 'ثبت سریع مواد غذایی و میان‌وعده‌های پرمصرف' },
    ],
    installs: 18900,
    rating: 4.96,
    retention: 96,
  },

  // 8. Daily Training Notes & Journal
  {
    id: 'daily_journal',
    name: 'یادداشت‌های روزانه و ژورنال تمرین',
    englishName: 'Daily Notes & Training Journal',
    tagline: 'ثبت حس بدنی، کوفتگی عضلات، استرس و یادداشت‌های تمرین در هر جلسه',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'note',
    colors: ['#6366F1', '#A5B4FC'],
    enabled: true,
    badge: 'ذهن و تمرین',
    surface: 'کارت صفحه امروز و صفحه یادداشت روزانه',
    route: '/daily-note',
    recommendedBecause: 'برای ردیابی الگوهای ذهنی و ارتباط روحی با کیفیت جلسات تمرین',
    jobs: [
      {
        when: 'پس از پایان یک جلسه تمرین سخت',
        want: 'می‌خواهم حس تمرین و میزان پمپ یا درد مفصلی را ثبت کنم تا در جلسات بعدی مرور کنم.',
      },
      {
        when: 'در دوره‌های پرفشار کاری و استرس',
        want: 'می‌خواهم وضعیت خلق‌وخو را با تگ‌های سریع یادداشت کنم تا افت عملکرد توجیه شود.',
      },
    ],
    features: [
      { icon: 'note', title: 'ثبت سریع حس و یادداشت کوتاه', detail: 'یادداشت‌برداری آزاد از تجربیات تمرین' },
      { icon: 'tag', title: 'تگ‌های موضوعی فیزیولوژیک', detail: 'سونا، سرما، ماساژ، استرس و کیفیت عضلانی' },
      { icon: 'clock', title: 'تاریخچه پیوسته لاگ‌های روزانه', detail: 'امکان جست‌وجو و مقایسه در طول ماه‌ها' },
    ],
    installs: 12400,
    rating: 4.88,
    retention: 91,
  },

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
    access: 'plus',
    needs: 'phone',
    icon: 'dumbbell',
    colors: ['#8B5CF6', '#C4B5FD'],
    enabled: false,
    badge: 'پیشگیری از آسیب',
    surface: 'صفحه تعادل ساختاری در تب عضلات',
    route: '/structural-balance',
    plans: PLUS_PLANS,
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

  // 14. AI Bio-Coach
  {
    id: 'ai_coach',
    name: 'دستیار و مربی هوش مصنوعی بیوپاد',
    englishName: 'BioPad AI Performance Coach',
    tagline: 'تحلیل همه‌جانبه خواب، بار تمرین، تغذیه و صدور راهنمایی‌های فیزیولوژیک',
    group: 'smartCoach',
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
    group: 'smartCoach',
    access: 'free',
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

  // 16. Health Connect: Heart Rate & Resting BPM
  {
    id: 'health_vitals_heart',
    name: 'ضربان قلب زنده و نبض استراحت',
    englishName: 'Heart Rate & Resting BPM',
    tagline: 'پایش لحظه‌ای ضربان قلب، نبض استراحت و تفکیک زون‌های تمرینی هوازی',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'heart',
    colors: ['#F43F5E', '#FB7185'],
    enabled: true,
    badge: 'قلبی-عروقی',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    recommendedBecause: 'کاهش نبض استراحت نشان‌دهنده ارتقای استقامت و سلامت قلبی است',
    jobs: [
      {
        when: 'در حین تمرین و استراحت',
        want: 'می‌خواهم ضربان قلب لحظه‌ای و میانگین استراحت را بسنجم.',
      },
    ],
    features: [
      { icon: 'heart', title: 'ضربان قلب زنده', detail: 'نمایش زون‌های هوازی و چربی‌سوزی' },
      { icon: 'chart', title: 'روند میانگین استراحت (Resting HR)', detail: 'ارزیابی کیفیت بازیابی قلبی-عروقی' },
    ],
    installs: 17200,
    rating: 4.95,
    retention: 96,
  },

  // 17. Health Connect: HRV & Nervous Balance
  {
    id: 'health_hrv_recovery',
    name: 'تغییرپذیری ضربان قلب (HRV)',
    englishName: 'Heart Rate Variability (HRV)',
    tagline: 'سنجش شاخص RMSSD و توازن سیستم عصبی سمپاتیک و پاراسمپاتیک',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'bolt',
    colors: ['#8B5CF6', '#A78BFA'],
    enabled: true,
    badge: 'عصبی',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    recommendedBecause: 'دقیق‌ترین شاخص فیزیولوژیک آمادگی ریکاوری بدن',
    jobs: [
      {
        when: 'صبح پس از بیدار شدن',
        want: 'می‌خواهم نوسان HRV را با خط پایه مقایسه کنم تا شارژ سیستم عصبی مشخص شود.',
      },
    ],
    features: [
      { icon: 'bolt', title: 'تحلیل شاخص RMSSD', detail: 'ارزیابی تنش عصبی و توازن سمپاتیک' },
      { icon: 'chart', title: 'مقایسه با خط پایه ۷ روزه', detail: 'تشخیص کوفتگی پنهان سیستم عصبی مرکزی' },
    ],
    installs: 14800,
    rating: 4.9,
    retention: 95,
  },

  // 18. Health Connect: Sleep Stages Telemetry
  {
    id: 'health_sleep_telemetry',
    name: 'پایش عمیق خواب و استیج‌ها',
    englishName: 'Sleep Telemetry & Stages',
    tagline: 'تفکیک مراحل خواب عمیق، REM، سبک و بیداری از ساعت هوشمند',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'moon',
    colors: ['#0284C7', '#38BDF8'],
    enabled: true,
    badge: 'ریکاوری مغزی',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    recommendedBecause: 'برای بررسی ترمیم بافت‌ها در خواب عمیق و بازیابی حافظه در فاز REM',
    jobs: [
      {
        when: 'پس از خواب شبانه',
        want: 'می‌خواهم استیج‌های خواب عمیق و کیفیت ریکاوری مغزی را ببینم.',
      },
    ],
    features: [
      { icon: 'moon', title: 'تفکیک استیج‌های خواب', detail: 'تحلیل دقیق خواب عمیق و فاز REM' },
      { icon: 'clock', title: 'پایش زمان بیداری شبانه', detail: 'سنجش بهره‌وری و پیوستگی استراحت' },
    ],
    installs: 16100,
    rating: 4.9,
    retention: 93,
  },

  // 19. Health Connect: SpO2 Blood Oxygen
  {
    id: 'health_blood_oxygen',
    name: 'سطح اکسیژن خون (SpO2)',
    englishName: 'Blood Oxygen (SpO2)',
    tagline: 'پایش اشباع اکسیژن خون در فعالیت و خواب و ارزیابی کیفیت تنفس',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'drop',
    colors: ['#0D9488', '#2DD4BF'],
    enabled: true,
    badge: 'تنفسی',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    recommendedBecause: 'برای اطمینان از اکسیژن‌رسانی مطلوب عضلات در تمرین و استراحت',
    jobs: [
      {
        when: 'در طول شب یا تمرینات سنگین هوازی',
        want: 'می‌خواهم از عدم افت اکسیژن خون مطمئن شوم.',
      },
    ],
    features: [
      { icon: 'drop', title: 'سنجش درصد SpO2', detail: 'پایش پیوسته اشباع اکسیژن با پایشگر' },
      { icon: 'shield', title: 'هشدار افت اکسیژن شبانه', detail: 'تشخیص اختلالات احتمالی تنفسی در خواب' },
    ],
    installs: 11200,
    rating: 4.8,
    retention: 90,
  },

  // 20. Health Connect: Nightly Skin Temperature
  {
    id: 'health_skin_temperature',
    name: 'دمای پوست در خواب',
    englishName: 'Nightly Skin Temperature',
    tagline: 'پایش انحراف دمای مچ دست در خواب جهت تشخیص زودهنگام التهاب و شروع بیماری',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'thermometer',
    colors: ['#FB923C', '#FDBA74'],
    enabled: true,
    badge: 'سیستم ایمنی',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    recommendedBecause: 'تشخیص کوفتگی غیرعادی یا عفونت پیش از بروز علائم ظاهری',
    jobs: [
      {
        when: 'پس از بیداری صبحگاهی',
        want: 'می‌خواهم نوسان دمای شبانه بدنم را ببینم تا علائم کوفتگی یا سرماخوردگی را زودتر ردیابی کنم.',
      },
    ],
    features: [
      { icon: 'thermometer', title: 'سنجش انحراف میلی‌درجه‌ای', detail: 'مقایسه با خط پایه پایدار خواب شبانه' },
      { icon: 'shield', title: 'سیستم هشدار زودهنگام بیماری', detail: 'پیشگیری از آسیب تمرین در شرایط التهابی' },
    ],
    installs: 9200,
    rating: 4.85,
    retention: 91,
  },

  // 21. Health: Women's Health & Cycle
  {
    id: 'health_menstrual_cycle',
    name: 'سلامت زنان و چرخه هورمونی',
    englishName: "Women's Health & Cycle",
    tagline: 'پایش فازهای چرخه قاعدگی و تطبیق هوشمند شدت و حجم تمرینات با توان فیزیولوژیک',
    group: 'freeHardware',
    access: 'free',
    needs: 'phone',
    icon: 'flower',
    colors: ['#F43F5E', '#EC4899'],
    enabled: true,
    badge: 'تطبیق هورمونی',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    recommendedBecause: 'تطبیق وزنه با نوسانات هورمونی مانع آسیب‌دیدگی و افت عملکرد می‌شود',
    jobs: [
      {
        when: 'هنگام برنامه‌ریزی جلسات تمرینی هفتگی',
        want: 'می‌خواهم بدانم در کدام فاز چرخه قرار دارم تا بار و وزنه تمرین را مطابق توان عضلانی تنظیم کنم.',
      },
    ],
    features: [
      { icon: 'flower', title: 'تفکیک ۴ فاز هورمونی', detail: 'راهنمای تمرینی فازهای فولیکولار، تخمک‌گذاری، لوتئال و قاعدگی' },
      { icon: 'bolt', title: 'پیشنهاد بار متناسب با توان عضلانی', detail: 'بهره‌برداری حداکثری از پنجره‌های افزایش قدرت' },
    ],
    installs: 11400,
    rating: 4.96,
    retention: 97,
  },

  // 22. Health Connect: Steps & Mobility
  {
    id: 'health_steps_activity',
    name: 'گام‌شمار و تحرک روزانه',
    englishName: 'Daily Steps & Mobility',
    tagline: 'پایش گام‌ها، مسافت طی‌شده و زمان فعالیت روزانه از سنسورهای حرکتی',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'steps',
    colors: ['#F59E0B', '#FBBF24'],
    enabled: true,
    badge: 'تحرک عمومی',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    recommendedBecause: 'رسیدن به هدف گام روزانه باعث تقویت NEAT و متابولیسم می‌شود',
    jobs: [
      {
        when: 'در طول روز',
        want: 'می‌خواهم تعداد گام‌ها و مسافت پیموده‌شده را مشاهده کنم.',
      },
    ],
    features: [
      { icon: 'steps', title: 'شمارش دقیق گام‌ها', detail: 'همگام با پایشگر حرکتی و سنسور گوشی' },
      { icon: 'flame', title: 'محاسبه مسافت و کالری فعال', detail: 'پایش هدف تحرک روزانه' },
    ],
    installs: 15400,
    rating: 4.9,
    retention: 94,
  },
]

export function addonById(id) {
  return BIOPOD_ADDONS.find(a => a.id === id) || null
}

export function addonsInGroup(groupId) {
  return BIOPOD_ADDONS.filter(a => a.group === groupId)
}

export function recommendedAddons() {
  return BIOPOD_ADDONS.filter(a => !!a.recommendedBecause)
}
