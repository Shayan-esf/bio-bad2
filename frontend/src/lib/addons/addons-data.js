/**
 * «افزودنی‌های ویژه‌ی بیوپاد» — The Catalogue behind the Market.
 *
 * An add-on is a capability the app can grow rather than a screen it always
 * has. Three facts decide where one belongs and what it costs: whether it
 * is included or sold, whether it needs the band, and whether it needs
 * hardware or a clinic beyond the band.
 */

export const ADDON_ACCESS = {
  free: {
    id: 'free',
    label: 'رایگان',
    labelEn: 'Free',
    action: 'فعال کن',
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
    action: 'با پلاس فعال کن',
    color: '#2F80ED', // blue
    bg: 'rgba(47, 128, 237, 0.1)',
    border: 'rgba(47, 128, 237, 0.25)',
    icon: 'crown',
    isPaid: true,
  },
  pro: {
    id: 'pro',
    label: 'حرفه‌ای',
    labelEn: 'Pro',
    action: 'با حرفه‌ای فعال کن',
    color: '#8B5CF6', // purple
    bg: 'rgba(139, 92, 246, 0.1)',
    border: 'rgba(139, 92, 246, 0.25)',
    icon: 'sparkles',
    isPaid: true,
  },
  hardware: {
    id: 'hardware',
    label: 'خرید گجت',
    labelEn: 'Hardware',
    action: 'مشاهده و خرید',
    color: '#D97706', // amber
    bg: 'rgba(217, 119, 6, 0.1)',
    border: 'rgba(217, 119, 6, 0.25)',
    icon: 'sensors',
    isPaid: true,
  },
  service: {
    id: 'service',
    label: 'سرویس',
    labelEn: 'Service',
    action: 'درخواست سرویس',
    color: '#EF4444', // red
    bg: 'rgba(239, 68, 68, 0.1)',
    border: 'rgba(239, 68, 68, 0.25)',
    icon: 'medical',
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
    icon: 'watch',
  },
  gadget: {
    id: 'gadget',
    label: 'نیازمند گجت جانبی',
    labelEn: 'Requires Gadget',
    icon: 'sensors',
  },
  lab: {
    id: 'lab',
    label: 'نیازمند آزمایش',
    labelEn: 'Requires Lab',
    icon: 'biotech',
  },
  clinic: {
    id: 'clinic',
    label: 'حضوری یا سازمانی',
    labelEn: 'Clinical/Center',
    icon: 'hospital',
  },
}

export const ADDON_GROUPS = {
  freeSoftware: {
    id: 'freeSoftware',
    label: 'رایگان، بدون نیاز به پایشگر',
    blurb: 'همین حالا و با همین گوشی به سادگی قابل استفاده‌اند.',
    icon: 'phone',
  },
  freeHardware: {
    id: 'freeHardware',
    label: 'رایگان، متکی به پایشگر',
    blurb: 'رایگان‌اند، اما داده‌ی سنسورها و پایشگر سلامتی را لازم دارند.',
    icon: 'watch',
  },
  paidSoftware: {
    id: 'paidSoftware',
    label: 'اشتراکی، بدون گجت جدید',
    blurb: 'با اشتراک فعال می‌شوند؛ سخت‌افزار تازه‌ای نمی‌خواهند.',
    icon: 'sparkles',
  },
  paidHardware: {
    id: 'paidHardware',
    label: 'اشتراکی، با گجت افزودنی',
    blurb: 'یک گجت افزودنی دقیق دارند که جداگانه تهیه می‌شود.',
    icon: 'sensors',
  },
  clinical: {
    id: 'clinical',
    label: 'سرویس‌های بالینی و آزمایشگاهی',
    blurb: 'داده‌ی بیوپاد را به آزمایش و تشخیص تخصصی متصل می‌کنند.',
    icon: 'biotech',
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
  // 0. CNS Battery & Recovery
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

  // 0. Sleep & Recovery Debt Tracker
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
    enabled: true,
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

  // 1. Water Tracker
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
    enabled: true,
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
      { icon: 'sparkles', title: 'المان سه‌بعدی تعاملی مخزن آب', detail: 'نمایش فیزیک متحرک سطح آب و حباب‌ها' },
      { icon: 'calendar', title: 'ماتریس و تقویم روزهای کم‌آب', detail: 'پایش روزهای هیدراته در برابر کسری شدید' },
      { icon: 'pill', title: 'پیشنهاد ۵ مکمل جوشان و الکترولیت', detail: 'منیزیم، ویتامین C، سدیم و BCAA' },
    ],
    installs: 14200,
    rating: 4.9,
    retention: 92,
  },

  // 2. Caffeine Window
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
    enabled: true,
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
      { icon: 'cup', title: 'ثبت سریع نوشیدنی‌ها', detail: 'اسپرسو، قهوه دمی، نوشابه، چای و مکمل پمپ' },
    ],
    installs: 12600,
    rating: 4.8,
    retention: 89,
  },

  // 3. Protein & Sports Nutrition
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
      { icon: 'zap', title: 'تایمر پنجره آنابولیک و کراتین', detail: 'یادآور وعده‌های غنی از لوسین و آمینو اسیدها' },
      { icon: 'list', title: 'کتابخانه غذاهای غنی از پروتئین', detail: 'ثبت یک‌لمسی مرغ، گوشت، تخم‌مرغ، وی و عدس' },
    ],
    installs: 15800,
    rating: 4.9,
    retention: 94,
  },

  // 3.5. Weekly Diet & Meal Regimen Management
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
      { icon: 'user', title: 'پشتیبانی از رژیم مربی و اختصاصی', detail: 'امکان بازنویسی توسط مربی یا تنظیم آزاد توسط کاربر' },
    ],
    installs: 18200,
    rating: 4.97,
    retention: 96,
  },

  // 4. Circadian Alignment
  {
    id: 'circadian',
    name: 'تنظیم ریتم شبانه‌روزی',
    englishName: 'Circadian Alignment',
    tagline: 'زمان‌بندی بیولوژیک نور خورشید، تاریکی، هوشیاری و ترشح ملاتونین',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'sun',
    colors: ['#EA580C', '#FB923C'],
    enabled: false,
    badge: 'تازه',
    surface: 'صفحه امروز و داشبورد خواب',
    jobs: [
      {
        when: 'در نخستین دقایق پس از بیدار شدن',
        want: 'می‌خواهم زمان بهینه دریافت نور طبیعی آفتاب را بدانم تا ساعت بدن کالیبره شود.',
      },
      {
        when: 'دو ساعت پیش از خواب',
        want: 'می‌خواهم زمان دقیق کاهش نور آبی محیط را بدانم تا ترشح طبیعی ملاتونین آغاز شود.',
      },
    ],
    features: [
      { icon: 'sun', title: 'پنجره نور خورشید صبحگاهی', detail: 'کاهش آدنوزین و افزایش سریع هشیاری' },
      { icon: 'moon', title: 'پروتکل تاریکی شامگاهی', detail: 'آماده‌سازی سیستم عصبی سمپاتیک برای خواب' },
    ],
    installs: 8400,
    rating: 4.7,
    retention: 82,
  },

  // 5. Behavioral Journal
  {
    id: 'behavior_journal',
    name: 'ژورنال رفتاری و عادات',
    englishName: 'Behavioral Journal',
    tagline: 'ثبت تغذیه، مکمل، سونا و استرس — و همبستگی با کیفیت ریکاوری',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'editNote',
    colors: ['#0284C7', '#7DD3FC'],
    enabled: false,
    badge: 'پرطرفدار',
    surface: 'صفحه پیشرفت و آمار',
    jobs: [
      {
        when: 'پس از بیداری صبحگاهی',
        want: 'می‌خواهم عادات روز گذشته را ثبت کنم تا درصد اثرگذاری آنها بر کیفیت ریکاوری اثبات شود.',
      },
      {
        when: 'در دوره‌های افت انرژی یا عملکرد',
        want: 'می‌خواهم الگوهای رفتاری‌ام را مرور کنم تا عامل اصلی خستگی مزمن را پیدا کنم.',
      },
    ],
    features: [
      { icon: 'check', title: 'تگ‌های سریع رفتارها', detail: 'سونا، دوش آب سرد، مدیتیشن، کار دیروقت' },
      { icon: 'chart', title: 'تحلیل همبستگی هوشمند', detail: 'اثبات عددی تاثیر هر عادت بر ریکاوری' },
    ],
    installs: 9900,
    rating: 4.8,
    retention: 87,
  },

  // 6. Vitamin D & UV Exposure
  {
    id: 'vitamin_d',
    name: 'مدیریت ویتامین D و آفتاب',
    englishName: 'Vitamin D & Sunlight',
    tagline: 'جذب بر پایه موقعیت جغرافیایی، شاخص UV و زمان حضور در فضای باز',
    group: 'freeSoftware',
    access: 'free',
    needs: 'phone',
    icon: 'sun',
    colors: ['#F59E0B', '#FDE68A'],
    enabled: false,
    surface: 'صفحه سلامت و امروز',
    jobs: [
      {
        when: 'در روزهای آفتابی',
        want: 'می‌خواهم مدت زمان لازم برای قرارگیری در معرض خورشید را بدانم تا نیازم بدون سوختگی تامین شود.',
      },
      {
        when: 'هنگام خروج از خانه',
        want: 'می‌خواهم شاخص UV محیط سنجیده شود تا محافظت کافی انجام دهم.',
      },
    ],
    features: [
      { icon: 'sun', title: 'محاسبه شاخص UV زنده', detail: 'سازگار با نوع پوست فیتزپاتریک' },
      { icon: 'clock', title: 'تایمر ایمن حمام آفتاب', detail: 'جلوگیری از استرس اکسیداتیو پوست' },
    ],
    installs: 6700,
    rating: 4.6,
    retention: 78,
  },

  // 7. Muscular Strain
  {
    id: 'muscular_strain',
    name: 'محاسبهٔ فشار عضلانی',
    englishName: 'Muscular Strain & Velo',
    tagline: 'ترکیب شتاب‌سنج و سرعت جابه‌جایی هالتر با فشار سیستم قلبی-عروقی',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'dumbbell',
    colors: ['#16A34A', '#86EFAC'],
    enabled: false,
    recommendedBecause: 'حجم تمرینی این هفته بالای ۴۰ تُن بوده است',
    jobs: [
      {
        when: 'هنگام انجام تمرینات سنگین قدرتی',
        want: 'می‌خواهم فشار واقعی وارد بر بافت عضلانی تفکیک‌شده از ضربان قلب محاسبه شود.',
      },
      {
        when: 'پس از جلسه شدید اسکات یا ددلیفت',
        want: 'می‌خواهم زمان تخمینی مورد نیاز برای ترمیم ریزآسیب‌های عضلانی را بدانم.',
      },
    ],
    features: [
      { icon: 'speed', title: 'سرعت حرکت وزنه (VBT)', detail: 'تشخیص افت سرعت در ست‌های نزدیک به شکست' },
      { icon: 'pulse', title: 'تفکیک فشار عصبی و قلبی', detail: 'مدل‌سازی خستگی سیستم عصبی مرکزی (CNS)' },
    ],
    installs: 11200,
    rating: 4.9,
    retention: 91,
  },

  // 8. AI Coach
  {
    id: 'ai_coach',
    name: 'مربی هوشمند ورزشی و خواب',
    englishName: 'AI Performance Coach',
    tagline: 'تحلیل بار تمرینی و صدور پروتکل اختصاصی ریکاوری و تنظیم خواب',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'sparkles',
    colors: ['#6734E8', '#A98BF5'],
    enabled: false,
    badge: 'پیشنهادی',
    recommendedBecause: 'آمادگی روزانه شما این هفته نوسان بالایی داشته است',
    jobs: [
      {
        when: 'پیش از شروع جلسه تمرین',
        want: 'می‌خواهم سطح آمادگی فیزیولوژیک روزانه‌ام تحلیل شود تا سنگینی وزنه متناسب تنظیم گردد.',
      },
      {
        when: 'پس از یک روز کاری پرفشار',
        want: 'می‌خواهم توصیه‌های اختصاصی تسکین سیستم عصبی دریافت کنم تا خواب عمیق تضمین شود.',
      },
    ],
    features: [
      { icon: 'brain', title: 'توصیه‌های تمرینی داده‌محور', detail: 'تنظیم RIR و حجم ست‌ها مطابق HRV روزانه' },
      { icon: 'shield', title: 'پیشگیری فعال از تمرین‌زدگی', detail: 'هشدارهای زودهنگام تضعیف سیستم ایمنی' },
    ],
    installs: 13500,
    rating: 4.9,
    retention: 93,
  },

  // 9. Mood & Stress Tracking
  {
    id: 'mood_tracking',
    name: 'ردیابی حالت روحی و استرس',
    englishName: 'Mood & HRV Stress',
    tagline: 'خوانش پیوسته وضعیت سمپاتیک و پاراسمپاتیک از روی تغییرپذیری ضربان (HRV)',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'heart',
    colors: ['#EC4899', '#F9A8D4'],
    enabled: false,
    badge: 'تازه',
    surface: 'صفحه امروز، زیر وضعیت ریکاوری',
    jobs: [
      {
        when: 'در پایان یک روز شلوغ و پرفشار',
        want: 'می‌خواهم ساعت‌های اوج تنش فیزیولوژیک بدنم را ببینم تا ریشه کلافگی را متوجه شوم.',
      },
      {
        when: 'هنگام احساس اضطراب نامعلوم',
        want: 'می‌خواهم سطح HRV همان لحظه را بررسی کنم تا بدانم این تنش بدنی است یا ذهنی.',
      },
    ],
    features: [
      { icon: 'pulse', title: 'نقشه استرس ۲۴ ساعته', detail: 'تفکیک بازه‌های بازیابی، تنش خفیف و اوج استرس' },
      { icon: 'smile', title: 'لاگ حسی سریع با یک ضربه', detail: 'تطبیق حس گزارش‌شده با بیومتریک پایشگر' },
    ],
    installs: 8800,
    rating: 4.7,
    retention: 84,
  },

  // 10. Generative Coach (Pro)
  {
    id: 'generative_coach',
    name: 'مربی هوش مصنوعی مولد',
    englishName: 'Generative AI Coach',
    tagline: 'دستیار تحلیلی آموزش‌دیده روی داده‌های اختصاصی ورزشکار',
    group: 'paidSoftware',
    access: 'pro',
    needs: 'band',
    icon: 'sparkles',
    colors: ['#7C3AED', '#C4B5FD'],
    enabled: false,
    badge: 'حرفه‌ای',
    plans: PRO_PLANS,
    jobs: [
      {
        when: 'هنگام برخورد با استپ وزنی یا تمرینی',
        want: 'می‌خواهم با مربی تعاملی گفت‌وگو کنم تا دلایل فیزیولوژیک را بررسی و راهکار ارائه دهد.',
      },
      {
        when: 'هنگام تغییر برنامه تمرینی',
        want: 'می‌خواهم ساختار دامنه‌ها و سیستم‌های پیشرفت توسط هوش مصنوعی بازبینی شود.',
      },
    ],
    features: [
      { icon: 'chat', title: 'مکالمه تخصصی ورزشی و تغذیه', detail: 'آگاهی کامل از تاریخچه وزن‌ها، رکوردها و خواب' },
      { icon: 'bulb', title: 'ارائه تحلیل‌های هفتگی جامع', detail: 'گزارش پیشرفت نقاط ضعف و بالانس ساختاری' },
    ],
    installs: 3900,
    rating: 4.8,
    retention: 88,
  },

  // 11. Body Composition 3D Scanner (Hardware)
  {
    id: 'body_composition',
    name: 'اسکنر ترکیب بدنی و دورسنج',
    englishName: '3D Optical Body Scan',
    tagline: 'سنجش چربی احشایی، بافت عضلانی خالص و مدل‌سازی سه‌بعدی تغییرات فیزیکی',
    group: 'paidHardware',
    access: 'hardware',
    needs: 'gadget',
    icon: 'camera',
    colors: ['#D97706', '#FCD34D'],
    enabled: false,
    badge: 'گجت هوشمند',
    jobs: [
      {
        when: 'در پایان هر ماه تمرین',
        want: 'می‌خواهم تغییرات سایز و درصد چربی را بدون خطای متر دستی مقایسه کنم.',
      },
      {
        when: 'در دوره کات یا حجم',
        want: 'می‌خواهم مطمئن شوم وزن اضافه یا کم‌شده از عضله است یا بافت چربی.',
      },
    ],
    features: [
      { icon: 'camera', title: 'مدل سه‌بعدی آواتار فیزیک بدنی', detail: 'مقایسه سایه تغییرات ماه به ماه' },
      { icon: 'scale', title: 'سنجش چربی احشایی و توده عضلانی', detail: 'دقت آزمایشگاهی با اسکن مادون قرمز' },
    ],
    installs: 1400,
    rating: 4.9,
    retention: 96,
  },

  // 12. Clinical VO2 & Metabolic Testing (Clinical)
  {
    id: 'metabolic_vo2',
    name: 'تست متابولیک و VO2 Max آزمایشگاهی',
    englishName: 'Clinical VO2 & Lactate',
    tagline: 'تعیین آستانه لاکتات، حداکثر اکسیژن مصرفی و ظرفیت هوازی در کلینیک تخصصی',
    group: 'clinical',
    access: 'service',
    needs: 'clinic',
    icon: 'biotech',
    colors: ['#DC2626', '#FCA5A5'],
    enabled: false,
    badge: 'سرویس کلینیکی',
    jobs: [
      {
        when: 'برای آماده‌سازی مسابقات یا بهینه‌سازی کات',
        want: 'می‌خواهم نرخ دقیق مصرف کالری در ضربان‌های مختلف را بدانم تا رژیم بی‌نقص چیده شود.',
      },
      {
        when: 'برای شکستن رکوردهای استقامتی',
        want: 'می‌خواهم آستانه اسید لاکتیک عضلاتم در آزمایشگاه ورزشی سنجیده شود.',
      },
    ],
    features: [
      { icon: 'hospital', title: 'رزرو نوبت کلینیک همکار بیوپاد', detail: 'انجام تست زیر نظر متخصص فیزیولوژی ورزش' },
      { icon: 'chart', title: 'انتقال خودکار داده به پروفایل', detail: 'تنظیم مناطق ضربان قلب (HR Zones) بر اساس آزمایش' },
    ],
    installs: 620,
    rating: 5.0,
    retention: 98,
  },

  // 13. Health Connect: Steps & Mobility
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
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'در طول روز', want: 'می‌خواهم تعداد گام‌ها و مسافت پیموده‌شده را مشاهده کنم.' }
    ],
    features: [
      { icon: 'steps', title: 'شمارش دقیق گام‌ها', detail: 'همگام با پایشگر حرکتی و سنسور گوشی' }
    ],
    installs: 15400,
    rating: 4.9,
    retention: 94,
  },

  // 14. Health Connect: Heart Rate
  {
    id: 'health_vitals_heart',
    name: 'ضربان قلب زنده و استراحت',
    englishName: 'Heart Rate & Resting BPM',
    tagline: 'پایش لحظه‌ای ضربان قلب، نبض استراحت و تفکیک زون‌های تمرینی',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'heart',
    colors: ['#F43F5E', '#FB7185'],
    enabled: true,
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'در حین تمرین و استراحت', want: 'می‌خواهم ضربان قلب لحظه‌ای و میانگین استراحت را بسنجم.' }
    ],
    features: [
      { icon: 'heart', title: 'ضربان قلب زنده', detail: 'نمایش زون‌های هوازی و چربی‌سوزی' }
    ],
    installs: 17200,
    rating: 4.95,
    retention: 96,
  },

  // 15. Health Connect: HRV & Nervous System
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
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'صبح پس از بیدار شدن', want: 'می‌خواهم نوسان HRV را با خط پایه مقایسه کنم.' }
    ],
    features: [
      { icon: 'bolt', title: 'تحلیل RMSSD', detail: 'ارزیابی تنش عصبی و ریکاوری' }
    ],
    installs: 14800,
    rating: 4.9,
    retention: 95,
  },

  // 16. Health Connect: Sleep Telemetry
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
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'پس از خواب شبانه', want: 'می‌خواهم استیج‌های خواب عمیق و کیفیت ریکاوری مغزی را ببینم.' }
    ],
    features: [
      { icon: 'moon', title: 'تفکیک استیج‌های خواب', detail: 'تحلیل دقیق خواب عمیق و REM' }
    ],
    installs: 16100,
    rating: 4.9,
    retention: 93,
  },

  // 17. Health Connect: Energy Burn & Calories
  {
    id: 'health_calories_burn',
    name: 'کالری‌سوزی و مصرف انرژی',
    englishName: 'Energy Expenditure & Burn',
    tagline: 'پایش کالری فعال تمرین و متابولیسم پایه (BMR) از ساعت هوشمند',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'flame',
    colors: ['#F97316', '#FB923C'],
    enabled: true,
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'پایان روز', want: 'می‌خواهم کالری کل سوزانده‌شده را بسنجم.' }
    ],
    features: [
      { icon: 'flame', title: 'کالری فعال و غیرفعال', detail: 'محاسبه دقیق مصرف انرژی روزانه' }
    ],
    installs: 13900,
    rating: 4.85,
    retention: 91,
  },

  // 18. Health Connect: SpO2 Blood Oxygen
  {
    id: 'health_blood_oxygen',
    name: 'سطح اکسیژن خون (SpO2)',
    englishName: 'Blood Oxygen (SpO2)',
    tagline: 'پایش اشباع اکسیژن خون در فعالیت و خواب',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'drop',
    colors: ['#0D9488', '#2DD4BF'],
    enabled: true,
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'در طول شب یا تمرین', want: 'می‌خواهم از عدم افت اکسیژن خون مطمئن شوم.' }
    ],
    features: [
      { icon: 'drop', title: 'سنجش SpO2', detail: 'هشدار افت اکسیژن شبانه' }
    ],
    installs: 11200,
    rating: 4.8,
    retention: 90,
  },

  // 19. Health Connect: Blood Pressure
  {
    id: 'health_blood_pressure',
    name: 'فشار خون و سلامت عروق',
    englishName: 'Blood Pressure Telemetry',
    tagline: 'پایش فشار سیستولیک و دیاستولیک متصل به دستگاه فشارسنج یا ساعت',
    group: 'freeHardware',
    access: 'free',
    needs: 'gadget',
    icon: 'activity',
    colors: ['#3B82F6', '#60A5FA'],
    enabled: true,
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'ثبت چکاپ دوره‌ای', want: 'می‌خواهم فشار خون و نبض را ثبت و رصد کنم.' }
    ],
    features: [
      { icon: 'activity', title: 'پایش سیستولیک/دیاستولیک', detail: 'رده‌بندی بالینی استاندارد' }
    ],
    installs: 9400,
    rating: 4.85,
    retention: 92,
  },

  // 20. Health Connect: Body Composition
  {
    id: 'health_body_composition',
    name: 'ترکیب بدنی و آنتروپومتری',
    englishName: 'Body Composition & Scale',
    tagline: 'همگام‌سازی خودکار وزن، درصد چربی و BMI از ترازوی هوشمند',
    group: 'freeHardware',
    access: 'free',
    needs: 'gadget',
    icon: 'scale',
    colors: ['#10B981', '#34D399'],
    enabled: true,
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'توزین صبحگاهی', want: 'می‌خواهم تغییرات چربی و وزن بدون ثبت دستی ذخیره شود.' }
    ],
    features: [
      { icon: 'scale', title: 'پایش خودکار وزن و چربی', detail: 'اتصال مستقیم به ترازوی هوشمند' }
    ],
    installs: 14500,
    rating: 4.9,
    retention: 94,
  },

  // Health Connect: Nightly Skin Temperature
  {
    id: 'health_skin_temperature',
    name: 'دمای پوست در خواب',
    englishName: 'Nightly Skin Temperature',
    tagline: 'پایش انحراف دمای مچ دست در خواب نسبت به خط پایه جهت تشخیص زودهنگام التهاب و بیماری',
    group: 'freeHardware',
    access: 'free',
    needs: 'band',
    icon: 'thermometer',
    colors: ['#FB923C', '#FDBA74'],
    enabled: true,
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'پس از بیداری صبحگاهی', want: 'می‌خواهم نوسان دمای شبانه بدنم را ببینم تا علائم کوفتگی یا شروع سرماخوردگی را زودتر ردیابی کنم.' }
    ],
    features: [
      { icon: 'thermometer', title: 'سنجش انحراف دما', detail: 'مقایسه میلی‌درجه‌ای با خط پایه پایدار خواب' }
    ],
    installs: 9200,
    rating: 4.85,
    retention: 91,
  },

  // Health: Women's Health & Menstrual Cycle
  {
    id: 'health_menstrual_cycle',
    name: 'سلامت زنان و چرخه هورمونی',
    englishName: "Women's Health & Cycle",
    tagline: 'پایش فازهای فیزیولوژیک چرخه قاعدگی و تطبیق هوشمند شدت و حجم تمرینات با وضعیت هورمونی',
    group: 'freeHardware',
    access: 'free',
    needs: 'phone',
    icon: 'flower',
    colors: ['#F43F5E', '#EC4899'],
    enabled: true,
    badge: 'سلامت',
    surface: 'کارت صفحه سلامت',
    route: '/health',
    jobs: [
      { when: 'هنگام برنامه‌ریزی جلسات تمرینی هفتگی', want: 'می‌خواهم بدانم در کدام فاز چرخه قرار دارم تا بار و وزنه تمرین را مطابق توان عضلانی تنظیم کنم.' }
    ],
    features: [
      { icon: 'flower', title: 'تفکیک ۴ فاز هورمونی', detail: 'راهنمای تمرینی فازهای فولیکولار، تخمک‌گذاری، لوتئال و قاعدگی' }
    ],
    installs: 11400,
    rating: 4.96,
    retention: 97,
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
