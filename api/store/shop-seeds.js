/* Default seed catalogue for the Multi-Vendor Fitness & Supplement Store.
 *
 * Seeded once into db.shopProducts on fresh instance or when empty.
 * Includes complete supplement facts (nutritional values, dosage, timing, warnings)
 * and pre-seeded coach offers so the multi-vendor listing and price comparisons
 * work out-of-the-box.
 */

export const DEFAULT_SHOP_PRODUCTS = [
  {
    id: 'prod_recovery_lotion_200',
    title: 'لوسیون ریکاوری و مراقبت عضلات بیوپاد ۲۰۰ میلی‌لیتر',
    titleEn: 'BioPad Muscle Recovery & Care Lotion 200ml',
    brand: 'BioPad Care',
    category: 'care',
    categoryLabel: 'مراقبت و ریکاوری',
    image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'لوسیون تخصصی ریکاوری عضلات با ترکیب منتول، کافور و عصاره آرنیکا؛ برای کاهش گرفتگی بعد از تمرین، گرم‌کردن پیش از فعالیت و کمک به بازگشت سریع‌تر عضلات. بافت سبک و جذب سریع، بدون چربی و مناسب استفاده روزانه.',
    badge: 'مراقبت تخصصی',
    variants: {
      sizes: ['۱۰۰ میلی‌لیتر', '۲۰۰ میلی‌لیتر']
    },
    specs: [
      { label: 'حجم', value: '۲۰۰ میلی‌لیتر' },
      { label: 'ترکیبات کلیدی', value: 'منتول، کافور، عصاره آرنیکا' },
      { label: 'نوع پوست', value: 'همه انواع پوست' },
      { label: 'کشور سازنده', value: 'ایران' }
    ],
    offers: [
      {
        id: 'off_lotion_1',
        coachId: 'c_2',
        coachName: 'سارا میرزایی (کارشناس تغذیه و بدنسازی)',
        coachAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
        price: 420000,
        originalPrice: 480000,
        stock: 18,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        shippingCost: 45000,
        shippingNote: 'ارسال با پست پیشتاز؛ بالای ۱ میلیون تومان رایگان',
        warranty: 'ضمانت اصالت و تاریخ تولید معتبر',
        notes: 'همراه با راهنمای ماساژ ریکاوری بعد از تمرین',
        createdAt: '2026-11-08T10:00:00Z'
      },
      {
        id: 'off_lotion_2',
        coachId: 'c_3',
        coachName: 'مهدی خسروی (مربی بین‌المللی فیتنس)',
        coachAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        price: 395000,
        originalPrice: 460000,
        stock: 9,
        isAvailable: true,
        deliveryDays: '۲ روز کاری',
        shippingCost: 50000,
        warranty: 'تضمین کیفیت و بازگشت وجه در صورت عدم رضایت',
        notes: 'مناسب دوره حجم و ریکاوری بین جلسات سنگین',
        createdAt: '2026-11-09T12:00:00Z'
      }
    ],
    createdAt: '2026-11-08T00:00:00Z',
    updatedAt: '2026-11-09T12:00:00Z'
  },
  {
    id: 'prod_biopad_performance_tee',
    title: 'تی‌شرت ورزشی خشک‌کن سریع بیوپاد',
    titleEn: 'BioPad Quick-Dry Performance Training Tee',
    brand: 'BioPad Wear',
    category: 'apparel',
    categoryLabel: 'پوشاک ورزشی',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'تی‌شرت تمرینی با پارچه خشک‌کن سریع و تهویه مشبک در نواحی پشت و زیر بغل. برش ورزشی آزاد، دوخت تقویت‌شده و ضد بو برای تمرین‌های روزانه، هوازی و باشگاه. مناسب استفاده در فصل گرم و تمرین‌های پرفشار.',
    badge: 'کالکشن بیوپاد',
    variants: {
      sizes: ['S', 'M', 'L', 'XL', '2XL'],
      colors: ['مشکی', 'سفید', 'سبز نفتی']
    },
    specs: [
      { label: 'جنس پارچه', value: 'پلی‌استر خشک‌کن سریع' },
      { label: 'برش', value: 'اسپرت / آزاد' },
      { label: 'سایزبندی', value: 'S تا 2XL' },
      { label: 'قابلیت', value: 'تهویه مشبک و ضد بو' }
    ],
    offers: [
      {
        id: 'off_tee_1',
        coachId: 'c_1',
        coachName: 'استاد علی امینی',
        coachAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        price: 890000,
        originalPrice: 1050000,
        stock: 14,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        shippingCost: 45000,
        shippingNote: 'ارسال با پست پیشتاز یا تیپاکس',
        warranty: 'ضمانت تعویض سایز تا ۷ روز',
        notes: 'تعویض سایز رایگان در صورت عدم تناسب',
        createdAt: '2026-11-10T09:00:00Z'
      }
    ],
    createdAt: '2026-11-10T00:00:00Z',
    updatedAt: '2026-11-10T09:00:00Z'
  },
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
    id: 'prod_preworkout_c4_60serv',
    title: 'پمپ قبل تمرین سی‌فور اورجینال ۶۰ سروینگ',
    titleEn: 'Cellucor C4 Original Pre-Workout 390g',
    brand: 'Cellucor',
    category: 'supplements',
    categoryLabel: 'مکمل انرژی و پمپ عضلانی',
    image: 'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1546483875-ad9014c88eba?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'معروف‌ترین مکمل قبل از تمرین دنیا حاوی بتا آلانین کارنوسین، کافئین آنهیدروس، آرژنین و تیروزین. ایجاد تمرکز لیزری، تاخیر در خستگی عضلانی و افزایش جریان خون و پمپاژ عضلات.',
    badge: 'محبوب مربیان',
    specs: [
      { label: 'تعداد سروینگ', value: '۶۰ سروینگ' },
      { label: 'وزن کل', value: '۳۹۰ گرم' },
      { label: 'کافئین در هر سرو', value: '۱۵۰ میلی‌گرم' },
      { label: 'بتا آلانین', value: '۱۶۰۰ میلی‌گرم' }
    ],
    supplementDetails: {
      servingSize: '۶.۵ گرم (یک اسکوپ کوچک)',
      servingsPerContainer: 60,
      nutritionFacts: [
        { label: 'ویتامین C', amount: '۲۵۰', unit: 'میلی‌گرم' },
        { label: 'کافئین خالص', amount: '۱۵۰', unit: 'میلی‌گرم' },
        { label: 'بتا آلانین کارنوسین', amount: '۱۶۰۰', unit: 'میلی‌گرم' },
        { label: 'آرژنین الفا کتوگلوتارات (AAKG)', amount: '۱۰۰۰', unit: 'میلی‌گرم' },
        { label: 'کربوهیدرات', amount: '۱', unit: 'گرم' }
      ],
      directions: 'یک اسکوپ را با ۱۵۰ الی ۲۰۰ میلی‌لیتر آب خنک ۲۰ تا ۳۰ دقیقه قبل از تمرین مصرف کنید. برای سنجش تحمل بدن در ابتدا با نصف اسکوپ شروع نمایید.',
      timing: 'فقط ۲۰ تا ۳۰ دقیقه قبل از تمرینات سنگین. حداقل ۶ ساعت قبل از خواب مصرف نشود.',
      warnings: 'احساس سوزن‌سوزن شدن پوست به علت بتا آلانین کاملاً طبیعی و بی‌خطر است. افراد دارای فشار خون، مشکلات قلبی یا حساسیت شدید به کافئین نباید مصرف کنند.',
      flavors: ['فروت پانچ', 'ایسی بلو راز (توت آبی)', 'هندوانه'],
      weights: ['۳۹۰ گرم (۶۰ سروینگ)', '۱۹۵ گرم (۳۰ سروینگ)'],
      hasGenuineCode: true
    },
    offers: [
      {
        id: 'off_c4_1',
        coachId: 'c_2',
        coachName: 'سارا میرزایی (کارشناس تغذیه و بدنسازی)',
        coachAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80',
        price: 2150000,
        originalPrice: 2400000,
        stock: 4,
        isAvailable: true,
        deliveryDays: '۱ تا ۲ روز کاری',
        warranty: 'تضمین ۱۰۰٪ اصالت برند سلوکور آمریکا',
        notes: 'طعم فروت پانچ و بلو راز موجود در انبار شخصی',
        createdAt: '2026-11-05T12:00:00Z'
      }
    ],
    createdAt: '2026-11-03T00:00:00Z',
    updatedAt: '2026-11-05T12:00:00Z'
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
    id: 'prod_resistance_bands_set',
    title: 'پک ۵ عددی کش‌های پاورباند تقویت عضلات و بارفیکس',
    titleEn: 'Complete 5-Piece Heavy Duty Power Resistance Bands Set',
    brand: 'PowerFlex Pro',
    category: 'equipment',
    categoryLabel: 'تجهیزات و لوازم تمرین',
    image: 'https://images.unsplash.com/photo-1598289431512-b97b0917affc?auto=format&fit=crop&w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1598289431512-b97b0917affc?auto=format&fit=crop&w=800&q=80'
    ],
    description: 'مجموعه ۵ تایی کش‌های پاورباند لاتکس ۱۰۰٪ طبیعی مالزی با مقاومت‌های مختلف از سبک تا فوق‌سنگین (۵ تا ۶۵ کیلوگرم). ایده‌آل برای تمرینات خانگی، گرم کردن مفاصل، یادگیری بارفیکس و حرکات کششی.',
    badge: 'لاتکس ۱۰۰٪ طبیعی',
    specs: [
      { label: 'تعداد کش', value: '۵ عدد با ضخامت‌های متفاوت' },
      { label: 'بازه مقاومت', value: 'از ۵ الی ۶۵ کیلوگرم (۱۰ الی ۱۴۰ پوند)' },
      { label: 'جنس', value: 'لاتکس طبیعی پیوسته بدون درز' },
      { label: 'اقلام همراه', value: 'کیف ضدآب حمل مخصوص' }
    ],
    offers: [
      {
        id: 'off_bands_1',
        coachId: 'c_3',
        coachName: 'مهدی خسروی (مربی بین‌المللی فیتنس)',
        coachAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        price: 980000,
        originalPrice: 1200000,
        stock: 15,
        isAvailable: true,
        deliveryDays: '۱ تا ۳ روز کاری',
        warranty: 'ضمانت تعویض در صورت پارگی در ۳ ماه اول',
        notes: 'همراه با ویدیوی اختصاصی راهنمای حرکات با کش در منزل',
        createdAt: '2026-11-05T09:00:00Z'
      }
    ],
    createdAt: '2026-11-05T00:00:00Z',
    updatedAt: '2026-11-05T09:00:00Z'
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
];

const PLATFORM_COACH_ID = 'biopad';
const PLATFORM_NAME = 'بیوپاد';

function money(value) {
  const n = Math.round(Number(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function roundTenThousand(value) {
  return Math.ceil(money(value) / 10000) * 10000;
}

function isPlatformOffer(offer) {
  return !!offer && (offer.sellerType === 'platform' || offer.coachId === PLATFORM_COACH_ID);
}

function platformOfferFor(product, existing) {
  const coachOffers = (product.offers || []).filter(o => o && !isPlatformOffer(o) && money(o.price) > 0);
  const cheapest = coachOffers.reduce(
    (best, offer) => (!best || Number(offer.price) < Number(best.price) ? offer : best),
    null
  );

  const explicitPrice = money(product.directPrice);
  const price = roundTenThousand(explicitPrice || money(existing?.price) || (cheapest ? Number(cheapest.price) * 1.04 : 0));
  if (!price) return null;

  const fallbackOriginal = cheapest ? money(cheapest.originalPrice) || money(cheapest.price) : price;
  const originalPrice = Math.max(
    price,
    money(product.directOriginalPrice) || money(existing?.originalPrice) || fallbackOriginal
  );

  return {
    id: existing?.id || `off_platform_${product.id}`,
    sellerType: 'platform',
    sellerName: PLATFORM_NAME,
    coachId: PLATFORM_COACH_ID,
    coachName: 'فروش مستقیم بیوپاد',
    coachAvatar: '',
    price,
    originalPrice,
    stock: product.directStock != null
      ? Math.max(0, parseInt(product.directStock, 10) || 0)
      : (existing?.stock != null ? Math.max(0, parseInt(existing.stock, 10) || 0) : 25),
    isAvailable: product.directAvailable !== false && product.active !== false,
    deliveryDays: product.directDeliveryDays || existing?.deliveryDays || '۱ تا ۳ روز کاری',
    shippingCost: product.directShippingCost != null
      ? Math.max(0, money(product.directShippingCost))
      : Math.max(0, money(existing?.shippingCost)),
    shippingNote: product.directShippingNote || existing?.shippingNote || 'ارسال با پست پیشتاز یا تیپاکس به سراسر کشور',
    warranty: 'ضمانت اصالت و سلامت کالا از بیوپاد',
    notes: existing?.notes || 'ارسال و پشتیبانی مستقیم توسط تیم بیوپاد',
    fulfilledBy: 'biopad',
    createdAt: existing?.createdAt || product.createdAt || new Date().toISOString()
  };
}

function upgradeProduct(product) {
  if (!product || typeof product !== 'object') return false;
  let changed = false;

  if (!Array.isArray(product.images)) {
    product.images = product.image ? [product.image] : [];
    changed = true;
  }
  if (!Array.isArray(product.offers)) {
    product.offers = [];
    changed = true;
  }

  for (const offer of product.offers) {
    if (offer && !offer.sellerType) {
      offer.sellerType = isPlatformOffer(offer) ? 'platform' : 'coach';
      changed = true;
    }
    if (offer && offer.shippingCost == null) {
      offer.shippingCost = 0;
      changed = true;
    }
  }

  const platformIndex = product.offers.findIndex(isPlatformOffer);
  const existing = platformIndex >= 0 ? product.offers[platformIndex] : null;

  if (product.directSelling === false) {
    if (platformIndex >= 0) {
      product.offers.splice(platformIndex, 1);
      changed = true;
    }
    return changed;
  }

  if (product.directSelling === undefined) {
    product.directSelling = true;
    changed = true;
  }

  const direct = platformOfferFor(product, existing);
  if (!direct) return changed;

  if (existing) {
    for (const key of Object.keys(direct)) {
      if (existing[key] !== direct[key] && (existing[key] == null || key === 'isAvailable')) {
        existing[key] = direct[key];
        changed = true;
      }
    }
  } else {
    product.offers.unshift(direct);
    changed = true;
  }

  return changed;
}

export function createShopSeeds({ db, saveDb }) {
  function ensureDefaultShopProducts() {
    let changed = false;

    if (!Array.isArray(db.shopProducts) || db.shopProducts.length === 0) {
      db.shopProducts = JSON.parse(JSON.stringify(DEFAULT_SHOP_PRODUCTS));
      changed = true;
    }

    // Older stores predate seller types: the page needs a platform offer and a kind on every
    // offer, and the migration has to be safe to run on every boot (admin edits stay intact).
    for (const product of db.shopProducts) {
      if (upgradeProduct(product)) changed = true;
    }

    if (changed && typeof saveDb === 'function') {
      try { saveDb(); } catch {}
    }
  }

  return { ensureDefaultShopProducts };
}
