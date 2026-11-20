// Client-side fallback seeds for shop when backend is restarting or offline
export const CLIENT_SHOP_PRODUCTS = [
  {
    id: 'prod_whey_gold_2kg',
    title: 'پروتئین وی ۱۰۰٪ گلد استاندارد ۲۲۷۰ گرم',
    titleEn: 'Optimum Nutrition Gold Standard 100% Whey 2.27kg',
    brand: 'Optimum Nutrition',
    category: 'supplements',
    categoryLabel: 'مکمل پروتئینی',
    image: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'پروتئین وی ۱۰۰٪ گلد استاندارد برنده معتبرترین جوایز بین‌المللی مکمل‌های بدنسازی. ترکیب بهینه از پروتئین وی ایزوله و پپتیدها با حل‌شوندگی سریع و طعم بی‌نظیر برای ریکاوری فوق‌العاده و عضله‌سازی بدون چربی.',
    badge: 'پرفروش‌ترین',
    specs: [
      { label: 'وزن خالص', value: '۲۲۷۰ گرم (۵ پوند)' },
      { label: 'تعداد سروینگ', value: '۷۴ اسکوپ' },
      { label: 'کشور سازنده', value: 'آمریکا (تحت لیسانس)' },
      { label: 'فرمولاسیون', value: 'پروتئین وی ایزوله (WPI) + کنسانتره (WPC)' }
    ],
    supplementDetails: {
      servingSize: '۳۰.۴ گرم (یک اسکوپ)',
      servingsPerContainer: 74,
      nutritionFacts: [
        { label: 'کالری', amount: '۱۲۰', unit: 'kcal' },
        { label: 'پروتئین خالص', amount: '۲۴', unit: 'گرم' },
        { label: 'کربوهیدرات کل', amount: '۳', unit: 'گرم' },
        { label: 'شکر', amount: '۱', unit: 'گرم' },
        { label: 'چربی کل', amount: '۱.۵', unit: 'گرم' },
        { label: 'BCAA طبیعی', amount: '۵.۵', unit: 'گرم' },
        { label: 'گلوتامین و پریکورسرها', amount: '۴', unit: 'گرم' },
        { label: 'سدیم', amount: '۱۳۰', unit: 'میلی‌گرم' }
      ],
      directions: 'یک پیمانه سرپر (۳۰.۴ گرم) را در ۲۰۰ الی ۲۵۰ میلی‌لیتر آب خنک یا شیر کم‌چرب مخلوط کرده و به مدت ۲۰ تا ۳۰ ثانیه در شیکر تکان دهید تا کاملاً حل شود.',
      timing: 'در روزهای تمرین: ۱ اسکوپ صبح ناشتا و ۱ اسکوپ بلافاصله بعد از تمرین. در روزهای استراحت: ۱ اسکوپ بین وعده‌های غذایی جهت حفظ بالانس مثبت نیتروژن.',
      warnings: 'افراد دارای نارسایی کلیوی یا کبدی، زنان باردار یا شیرده، و افراد زیر ۱۸ سال بدون تجویز پزشک مصرف نکنند. حاوی ترکیبات مشتق از شیر و سویا (لسیتین جهت حل شوندگی).',
      flavors: ['شکلات دوبل', 'وانیل بستنی', 'شکلات بادام زمینی', 'کوکی اند کرم'],
      weights: ['۲۲۷۰ گرم (۵ پوند)', '۹۰۸ گرم (۲ پوند)'],
      hasGenuineCode: true
    },
    offers: [
      {
        id: 'off_whey_1',
        coachId: 'c_1',
        coachName: 'استاد علی امینی',
        coachAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        price: 3850000,
        originalPrice: 4200000,
        stock: 6,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        warranty: 'تضمین ۱۰۰٪ اصالت فیزیکی و سامانه تی‌تک (تی‌تک دارو)',
        notes: 'ارسال با کارتن ضد ضربه به سراسر کشور + شیکر هدیه برای خریداران اول',
        coachRating: 4.9,
        studentCount: 140,
        perks: ['شیکر اشانتیون', 'ارسال اکسپرس', 'برنامه مصرف مکمل'],
        createdAt: '2026-11-01T10:00:00Z'
      },
      {
        id: 'off_whey_2',
        coachId: 'c_2',
        coachName: 'سارا میرزایی (کارشناس تغذیه و بدنسازی)',
        coachAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
        price: 3950000,
        originalPrice: 4200000,
        stock: 3,
        isAvailable: true,
        deliveryDays: '۲ روز کاری',
        warranty: 'ضمانت اصالت با بارکد شرکتی و انقضای معتبر ۲۰۲۷',
        notes: 'تاریخ انقضا برج ۱۰ سال ۲۰۲۷ - واردات دبی با ترخیص قانونی',
        coachRating: 4.8,
        studentCount: 95,
        perks: ['مشاوره تغذیه تلفنی', 'بسته‌بندی ایمن'],
        createdAt: '2026-11-03T14:30:00Z'
      },
      {
        id: 'off_whey_3',
        coachId: 'c_3',
        coachName: 'مهدی خسروی (مربی بین‌المللی فیتنس)',
        coachAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        price: 3800000,
        originalPrice: 4150000,
        stock: 4,
        isAvailable: true,
        deliveryDays: '۱ روز کاری',
        warranty: 'تضمین بازگشت وجه بدون قید و شرط در صورت عدم رضایت',
        notes: 'موجودی تازه انبار تهران با هولوگرام شبنم و بارکد سازمان غذا و دارو',
        coachRating: 5.0,
        studentCount: 210,
        perks: ['کمترین قیمت تضمینی', 'ارسال همان روز در تهران'],
        createdAt: '2026-11-06T11:00:00Z'
      }
    ],
    createdAt: '2026-11-01T00:00:00Z',
    updatedAt: '2026-11-03T14:30:00Z'
  },
  {
    id: 'prod_dymatize_iso100_2kg',
    title: 'پروتئین ایزوله هیدرولیز شده دایماتیز ایزو ۱۰۰ (۲۲۷۰ گرم)',
    titleEn: 'Dymatize ISO 100 Hydrolyzed 100% Whey Isolate 5lbs',
    brand: 'Dymatize',
    category: 'supplements',
    categoryLabel: 'مکمل پروتئینی',
    image: 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'سریع‌ترین پروتئین جذب‌شونده جهان! پروتئین هیدرولیز شده ۱۰۰٪ خالص با صفر گرم چربی و شکر و کمتر از ۱ گرم کربوهیدرات. انتخابی بی‌رقیب برای دوران کات، مسابقات فیتنس و ریکاوری با حداکثر سرعت بدون نفخ یا سنگینی معده.',
    badge: 'انتخاب حرفه‌ای‌ها',
    specs: [
      { label: 'وزن خالص', value: '۲۲۷۰ گرم (۵ پوند)' },
      { label: 'تعداد سروینگ', value: '۷۱ اسکوپ' },
      { label: 'فناوری فراوری', value: '۱۰۰٪ هیدرولیز شده بدون چربی و لاکتوز' },
      { label: 'کشور سازنده', value: 'ایالات متحده آمریکا' }
    ],
    supplementDetails: {
      servingSize: '۳۲ گرم (یک پیمانه)',
      servingsPerContainer: 71,
      nutritionFacts: [
        { label: 'کالری', amount: '۱۲۰', unit: 'kcal' },
        { label: 'پروتئین هیدرولیز خالص', amount: '۲۵', unit: 'گرم' },
        { label: 'کربوهیدرات کل', amount: '۱', unit: 'گرم' },
        { label: 'شکر', amount: '۰', unit: 'گرم' },
        { label: 'چربی', amount: '۰.۵', unit: 'گرم' },
        { label: 'BCAA فعال', amount: '۵.۵', unit: 'گرم' },
        { label: 'لوسین آنابولیک', amount: '۲.۶', unit: 'گرم' },
        { label: 'لاکتوز', amount: '۰', unit: 'میلی‌گرم' }
      ],
      directions: 'یک پیمانه سرپر را در ۲۵۰ میلی‌لیتر آب سرد ریخته و ۱۵ ثانیه تکان دهید. با توجه به هیدرولیز پیشرفته، در چند ثانیه کاملاً حل شده و بدون کف آماده نوشیدن است.',
      timing: 'بلافاصله پس از تمرینات سنگین قدرتی و صبح ناشتا جهت توقف سریع کاتابولیسم شبانه.',
      warnings: 'مناسب افراد حساس به لاکتوز. برای بیماران کلیوی تحت نظر پزشک توصیه می‌شود.',
      flavors: ['شکلات کره بادام زمینی', 'کوکی گرانچ', 'وانیل توت‌فرنگی غلیظ', 'شکلات براونی'],
      weights: ['۲۲۷۰ گرم (۵ پوند)', '۹۰۰ گرم (۲ پوند)'],
      hasGenuineCode: true
    },
    offers: [
      {
        id: 'off_iso_1',
        coachId: 'c_2',
        coachName: 'سارا میرزایی (کارشناس تغذیه و بدنسازی)',
        coachAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
        price: 4950000,
        originalPrice: 5400000,
        stock: 5,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        warranty: 'تضمین اصالت بارکد آمریکا و انقضای معتبر ۲۰۲۷',
        notes: 'مستقیم از دبی همراه با طعم فوق‌العاده شکلات کره بادام‌زمینی',
        coachRating: 4.9,
        studentCount: 110,
        perks: ['شیکر استیل هدیه', 'برنامه مصرف اختصاصی'],
        createdAt: '2026-11-06T10:00:00Z'
      },
      {
        id: 'off_iso_2',
        coachId: 'c_1',
        coachName: 'استاد علی امینی',
        coachAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        price: 4850000,
        originalPrice: 5300000,
        stock: 3,
        isAvailable: true,
        deliveryDays: '۱ روز کاری',
        warranty: 'ضمانت ۱۰۰٪ مرجوعی در صورت هرگونه مغایرت لیبل',
        notes: 'ارسال فوری با تیپاکس بیمه شده در سراسر ایران',
        coachRating: 5.0,
        studentCount: 240,
        perks: ['بهترین قیمت بازار', 'پشتیبانی دوره مصرف'],
        createdAt: '2026-11-07T12:30:00Z'
      }
    ],
    createdAt: '2026-11-06T00:00:00Z',
    updatedAt: '2026-11-07T12:30:00Z'
  },
  {
    id: 'prod_creatine_creapure_300g',
    title: 'کراتین میکرونایزد ۱۰۰٪ خالص ۳۰۰ گرم',
    titleEn: 'Creapure Micronized Creatine Monohydrate 300g',
    brand: 'Olimp / Creapure',
    category: 'supplements',
    categoryLabel: 'مکمل قدرتی و عملکردی',
    image: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'کراتین خالص میکرونایزد شده تحت برند کریاپور آلمان، بالاترین گرید استاندارد دارویی کراتین در جهان. بدون بو، بدون طعم و با حلالیت فوق‌العاده جهت ارتقای توان عضلانی، حجم سلولی و استقامت بی‌هوازی.',
    badge: 'تضمین اصالت',
    specs: [
      { label: 'وزن خالص', value: '۳۰۰ گرم' },
      { label: 'تعداد سروینگ', value: '۱۰۰ سروینگ ۳ گرمی' },
      { label: 'نوع کراتین', value: '۱۰۰٪ کراتین مونوهیدرات کریاپور' },
      { label: 'کشور سازنده', value: 'آلمان' }
    ],
    supplementDetails: {
      servingSize: '۳ الی ۵ گرم (یک قاشق چای‌خوری)',
      servingsPerContainer: 100,
      nutritionFacts: [
        { label: 'انرژی', amount: '۰', unit: 'kcal' },
        { label: 'کراتین مونوهیدرات کریاپور', amount: '۳۰۰۰', unit: 'میلی‌گرم' },
        { label: 'چربی', amount: '۰', unit: 'گرم' },
        { label: 'کربوهیدرات', amount: '۰', unit: 'گرم' },
        { label: 'پروتئین', amount: '۰', unit: 'گرم' }
      ],
      directions: 'یک پیمانه (۵ گرم) را با ۲۵۰ میلی‌لیتر آب یا آبمیوه طبیعی شیرین (جهت جذب سریع‌تر توسط ترشح انسولین) مخلوط کرده و میل نمایید. در دوره بارگیری: ۲۰ گرم روزانه تقسیم بر ۴ وعده به مدت ۵ روز.',
      timing: 'بهترین زمان مصرف: بلافاصله پس از تمرین به همراه کربوهیدرات ساده، یا صبح ناشتا.',
      warnings: 'در طول دوره مصرف کراتین حداقل ۳ الی ۴ لیتر آب در شبانه‌روز بنوشید. افراد مبتلا به نارسایی کلیه از مصرف خودداری کنند.',
      flavors: ['بدون طعم (خالص)'],
      weights: ['۳۰۰ گرم', '۵۰۰ گرم'],
      hasGenuineCode: true
    },
    offers: [
      {
        id: 'off_creatine_1',
        coachId: 'c_1',
        coachName: 'استاد علی امینی',
        coachAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        price: 1350000,
        originalPrice: 1550000,
        stock: 12,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        warranty: 'تضمین اصالت کریاپور آلمان با کد رهگیری اختصاصی',
        notes: 'تضمین کریستالی نبودن و کیفیت درجه یک',
        createdAt: '2026-11-02T11:00:00Z'
      },
      {
        id: 'off_creatine_2',
        coachId: 'c_3',
        coachName: 'مهدی خسروی (مربی بین‌المللی فیتنس)',
        coachAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        price: 1290000,
        originalPrice: 1490000,
        stock: 5,
        isAvailable: true,
        deliveryDays: '۲ تا ۳ روز کاری',
        warranty: 'ضمانت سلامت فیزیکی و اصالت کالا',
        notes: 'قیمت ویژه خرید عمده شاگردان با ارسال فوری',
        createdAt: '2026-11-04T09:15:00Z'
      }
    ],
    createdAt: '2026-11-02T00:00:00Z',
    updatedAt: '2026-11-04T09:15:00Z'
  },
  {
    id: 'prod_animal_pak_30',
    title: 'مولتی ویتامین و استک عملکردی انیمال پک یونیورسال (۳۰ پک)',
    titleEn: 'Universal Nutrition Animal Pak 30 Packs Complete Multivitamin',
    brand: 'Universal Nutrition',
    category: 'supplements',
    categoryLabel: 'مکمل سلامتی و ویتامین‌ها',
    image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'کامل‌ترین کمپلکس ویتامینی و مینرال جهان از سال ۱۹۸۳ تا کنون. هر بسته شامل قرص‌های مجزای ویتامین‌های کمپلکس، آمینو اسیدها، آنزیم‌های گوارشی، کمپلکس محافظ کبد و آنتی‌اکسیدان‌های قدرتمند جهت تقویت سیستم ایمنی و شادابی در تمرینات بسیار سنگین.',
    badge: 'افسانه بدنسازی',
    specs: [
      { label: 'تعداد بسته‌ها', value: '۳۰ بسته روزانه مجزا' },
      { label: 'کشور سازنده', value: 'آمریکا' },
      { label: 'محتویات', value: 'ویتامین‌ها + مینرال‌ها + آمینو + آنزیم هضم' }
    ],
    supplementDetails: {
      servingSize: 'یک بسته (Pack)',
      servingsPerContainer: 30,
      nutritionFacts: [
        { label: 'ویتامین C', amount: '۱۰۰۰', unit: 'میلی‌گرم' },
        { label: 'ویتامین D', amount: '۱۰۰', unit: 'mcg' },
        { label: 'زینک (روی)', amount: '۳۰', unit: 'میلی‌گرم' },
        { label: 'منیزیم', amount: '۴۰۰', unit: 'میلی‌گرم' },
        { label: 'کمپلکس ویتامین B', amount: 'کامل', unit: 'پک' },
        { label: 'کمپلکس آنزیم گوارش', amount: '۲۵۰', unit: 'میلی‌گرم' }
      ],
      directions: 'روزانه یک بسته را به همراه یک وعده غذایی اصلی (ترجیحاً صبحانه یا ناهار) با یک لیوان آب فراوان میل کنید.',
      timing: 'همراه با صبحانه یا ناهار. در روزهای مسابقه یا تمرینات دو نوبته، می‌توان ۲ بسته در روز مصرف کرد.',
      warnings: 'به علت دوز بالای ویتامین‌های محلول در چربی و مینرال‌ها، همراه با معده پر مصرف شود.',
      flavors: ['بدون طعم (قرص و کپسول)'],
      weights: ['۳۰ بسته قوطی فلزی'],
      hasGenuineCode: true
    },
    offers: [
      {
        id: 'off_pak_1',
        coachId: 'c_1',
        coachName: 'استاد علی امینی',
        coachAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        price: 2150000,
        originalPrice: 2450000,
        stock: 8,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        warranty: 'قوطی فلزی پلمپ شرکتی اورجینال با هولوگرام',
        notes: 'مستقیم وارداتی با تاریخ انقضای ۲۰۲۷',
        coachRating: 4.9,
        studentCount: 160,
        perks: ['ارسال رایگان', 'برنامه مکمل'],
        createdAt: '2026-11-05T14:00:00Z'
      }
    ],
    createdAt: '2026-11-05T00:00:00Z',
    updatedAt: '2026-11-05T14:00:00Z'
  },
  {
    id: 'prod_lever_belt_leather',
    title: 'کمربند بدنسازی اهرمی چرم طبیعی ۱۰ میلی‌متر',
    titleEn: 'Professional 10mm Leather Lever Weightlifting Belt',
    brand: 'Titan Pro Gear',
    category: 'equipment',
    categoryLabel: 'تجهیزات و لوازم تمرین',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'کمربند فوق حرفه‌ای پاورلیفتینگ و اسکوات با قفل اهرمی فولادی آلیاژی و چرم گاو ۴ لایه به ضخامت دقیق ۱۰ میلی‌متر. بالاترین میزان پایداری مهره‌های کمری و فشار شکمی برای رکوردهای سنگین.',
    badge: 'طراحی ارگونومیک',
    specs: [
      { label: 'ضخامت', value: '۱۰ میلی‌متر استاندارد فدراسیون' },
      { label: 'جنس رویه', value: 'چرم طبیعی گاو چندلایه' },
      { label: 'نوع سگک', value: 'اهرم فولادی آبکاری شده ضد زنگ' },
      { label: 'عرض', value: '۱۰ سانتی‌متر دور تا دور' }
    ],
    offers: [
      {
        id: 'off_belt_1',
        coachId: 'c_1',
        coachName: 'استاد علی امینی',
        coachAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        price: 2450000,
        originalPrice: 2800000,
        stock: 5,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        warranty: 'گارانتی ۱ ساله تعویض سگک اهرمی',
        notes: 'سایزهای M و L و XL موجود است. پس از سفارش سایز کمر خود را اعلام نمایید.',
        createdAt: '2026-11-04T16:00:00Z'
      },
      {
        id: 'off_belt_2',
        coachId: 'c_3',
        coachName: 'مهدی خسروی (مربی بین‌المللی فیتنس)',
        coachAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        price: 2380000,
        originalPrice: 2750000,
        stock: 2,
        isAvailable: true,
        deliveryDays: '۲ روز کاری',
        warranty: 'تضمین کیفیت چرم طبیعی و سگک نشکن',
        notes: 'رنگ مشکی مات با دوخت قرمز اختصاصی',
        createdAt: '2026-11-06T18:00:00Z'
      }
    ],
    createdAt: '2026-11-04T00:00:00Z',
    updatedAt: '2026-11-06T18:00:00Z'
  },
  {
    id: 'prod_knee_sleeves_7mm',
    title: 'زانوبند نئوپرن ۷ میلی‌متر حرفه‌ای پاورلیفتینگ',
    titleEn: 'Heavy Duty 7mm Neoprene Powerlifting Knee Sleeves Pair',
    brand: 'SBD Style Pro',
    category: 'equipment',
    categoryLabel: 'تجهیزات و لوازم تمرین',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'زانوبند فوق‌العاده مستحکم ساخته شده از نئوپرن فشرده درجه یک به ضخامت ۷ میلی‌متر. پشتیبانی بی‌نظیر از مفصل زانو، افزایش فشار و بازگشت الاستیک در انتهای دامنه اسکوات و پرس پا و پیشگیری کامل از آسیب‌های تاندون پاتلا.',
    badge: 'تاییدیه فدراسیون',
    specs: [
      { label: 'ضخامت نئوپرن', value: '۷ میلی‌متر فشرده طبی' },
      { label: 'بسته‌بندی', value: 'یک جفت (۲ عدد چپ و راست)' },
      { label: 'نوع دوخت', value: 'دوخت ۴ تایی تقویت شده تقویت با نخ نایلونی' },
      { label: 'سایزبندی', value: 'S, M, L, XL, 2XL' }
    ],
    offers: [
      {
        id: 'off_sleeves_1',
        coachId: 'c_3',
        coachName: 'مهدی خسروی (مربی بین‌المللی فیتنس)',
        coachAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        price: 1850000,
        originalPrice: 2200000,
        stock: 6,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        warranty: 'تضمین ۶ ماهه عدم دفرمه شدن نئوپرن',
        notes: 'مشاوره انتخاب سایز دقیق بر اساس اندازه دور زانو قبل از ارسال',
        coachRating: 5.0,
        studentCount: 190,
        perks: ['کیف نگهداری هدیه', 'تعویض سایز رایگان'],
        createdAt: '2026-11-06T14:00:00Z'
      }
    ],
    createdAt: '2026-11-06T00:00:00Z',
    updatedAt: '2026-11-06T14:00:00Z'
  }
]
