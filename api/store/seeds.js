/* Seeds: what a brand-new store is filled with, and the versioned backfill the gym list needs.
   The literals moved out of server.js unchanged -- some of them hold multi-line Persian
   markdown, so their indentation is part of the data. seedStore runs once, right after the
   store is loaded, and reports whether the gym seed changed the store. */

import { envValue } from '../kernel/config.js';

const COACH_SEED = [
  {
    id: 'c_1',
    name: 'استاد علی امینی',
    specialty: 'کراس‌فیت، پاورلیفتینگ، هایپرتروفی پیشرفته',
    phone: '۰۹۱۲۳۴۵۶۷۸۹',
    email: 'amini.coach@gmail.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 18,
    maxCapacity: 25,
    commissionPct: 20,
    classesCount: 3,
    experienceYears: 8,
    sessionPrice: 400000,
    monthlyPackagePrice: 1400000,
    vipPackagePrice: 2800000,
    joinDate: '۱۴۰۴/۰۶/۱۰',
    bio: 'مربی رسمی فدراسیون با سابقه قهرمانی کشور و هدایت بیش از ۲۰۰ ورزشکار حرفه‌ای در مسابقات کشوری و بین‌المللی',
    category: 'crossfit',
    instagram: 'coach.amini',
    telegram: 'coach_amini',
    whatsapp: '09123456789',
    bale: 'coach_amini',
    services: ['طراحی برنامه تمرینی اختصاصی', 'رژیم غذایی ماکروشمار', 'آنالیز فرم و بیومکانیک حرکات', 'پشتیبانی هفتگی در پیام‌رسان'],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=70', caption: 'سالن تمرین قدرتی' },
      { url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=70', caption: 'پلتفرم کراس‌فیت' },
      { url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=70', caption: 'جلسه آنالیز فرم' },
      { url: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=900&q=70', caption: 'تمرین آزاد' },
      { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=70', caption: 'کلاس گروهی' },
    ],
    certificates: [
      { title: 'مدرک مربیگری درجه ۱ فدراسیون بدنسازی', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۱' },
      { title: 'گواهی بین‌المللی CrossFit Level 2', issuer: 'CrossFit Inc.', year: '۱۴۰۲' },
      { title: 'قهرمانی کشور کراس‌فیت', issuer: 'فدراسیون ورزش‌های همگانی', year: '۱۴۰۲' },
    ],
    honors: [
      { id: 'h_1', title: 'قهرمان طلایی کراس‌فیت و فیتنس کشور', issuer: 'فدراسیون بدنسازی و پرورش اندام', year: '۱۴۰۲', type: 'gold_medal', rank: 'مدال طلا' },
      { id: 'h_2', title: 'نایب قهرمان مسابقات پاورلیفتینگ دسته ۸۳ کیلوگرم', issuer: 'کمیته پاورلیفتینگ ایران', year: '۱۴۰۰', type: 'silver_medal', rank: 'مدال نقره' },
      { id: 'h_3', title: 'مربی برگزیده دوره‌های دانش‌افزایی هایپرتروفی', issuer: 'آکادمی فدراسیون', year: '۱۴۰۳', type: 'trophy', rank: 'تندیس مربی برتر' },
      { id: 'h_4', title: 'مربی رسمی بیش از ۲۰۰ شاگرد و قهرمان استانی', issuer: 'باشگاه نخبگان ورزشی', year: '۱۴۰۱', type: 'certified', rank: 'افتخار حرفه‌ای' },
    ],
    packages: [
      { id: 'single_session', title: 'جلسه تمرینی خصوصی (آنلاین/حضوری)', price: 400000, period: 'هر جلسه', desc: 'آنالیز بیومکانیک و اجرای اصلاحی حرکات زیر نظر مربی' },
      { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: 1400000, period: 'ماهانه', desc: 'برنامه اختصاصی هایپرتروفی بر مبنای تیپ بدنی + رژیم ماکروشمار' },
      { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: 2800000, period: 'ماهانه', desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم با استاد' },
    ],
    subscription: {
      tier: 'pro',
      status: 'active',
      cycle: 'monthly',
      startDate: '2026-11-13T12:00:00.000Z',
      periodStartedAt: '2026-11-13T12:00:00.000Z',
      expiresAt: '2026-12-13T12:00:00.000Z',
      updatedAt: '2026-11-13T12:00:00.000Z',
      updatedByAdmin: 'مدیر کل',
      invoices: [
        {
          id: 'inv_seed_1',
          title: 'تمدید اشتراک ماهانه PRO مربیان',
          date: '۱۴۰۴/۱۱/۲۰',
          amount: 890000,
          status: 'paid',
          refId: 'TRX-789421',
        },
      ],
      quota: {
        workoutPlans: { used: 4, max: 20 },
        dietPlans: { used: 2, max: 10 },
        supplementPlans: { used: 1, max: 10 },
        questionnaires: { used: 6, max: 30 },
      },
    },
  },
  {
    id: 'c_2',
    name: 'سارا احمدی',
    specialty: 'پیلاتس، اصلاحی و فانکشنال بانوان',
    phone: '۰۹۳۵۹۸۷۶۵۴۳',
    email: 'sara.ahmadi@yahoo.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 14,
    maxCapacity: 20,
    commissionPct: 15,
    classesCount: 2,
    experienceYears: 6,
    sessionPrice: 350000,
    monthlyPackagePrice: 1200000,
    vipPackagePrice: 2400000,
    joinDate: '۱۴۰۴/۰۸/۱۵',
    bio: 'متخصص حرکات اصلاحی، توانبخشی ستون فقرات و تناسب اندام بانوان با مدارک بین‌المللی ACE و فدراسیون پزشکی ورزشی',
    category: 'corrective',
    instagram: 'sara_ahmadi_fit',
    telegram: 'sara_corrective',
    whatsapp: '09359876543',
    bale: 'sara_ahmadi',
    services: ['برنامه اصلاحی ناهنجاری اسکلتی', 'پیلاتس و انعطاف‌پذیری تخصصی', 'پایش هفتگی درصد چربی', 'پشتیبانی مستقیم'],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=70', caption: 'سالن پیلاتس و کشش' },
      { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=70', caption: 'جلسه اصلاح پاسچر' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تمرین با تجهیزات' },
      { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=70', caption: 'جلسه گروهی بانوان' },
      { url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=70', caption: 'تمرین انعطاف‌پذیری' },
    ],
    certificates: [
      { title: 'گواهی بین‌المللی ACE', issuer: 'American Council on Exercise', year: '۱۴۰۰' },
      { title: 'مدرک حرکات اصلاحی', issuer: 'فدراسیون پزشکی ورزشی', year: '۱۴۰۱' },
      { title: 'دوره تخصصی پیلاتس و اصلاح پاسچر', issuer: 'آکادمی پیلاتس ایران', year: '۱۴۰۳' },
    ],
    honors: [
      { id: 'h_21', title: 'مدال طلای مسابقات آمادگی جسمانی و پیلاتس کشوری', issuer: 'فدراسیون ورزش‌های همگانی', year: '۱۴۰۲', type: 'gold_medal', rank: 'مدال طلا' },
      { id: 'h_22', title: 'تندیس مربی برتر اخلاق و نوآوری در تمرینات اصلاحی', issuer: 'سازمان تربیت بدنی و آکادمی ملی المپیک', year: '۱۴۰۱', type: 'trophy', rank: 'تندیس زرین' },
      { id: 'h_23', title: 'گواهینامه بین‌المللی ارشد Pilates Master', issuer: 'International Pilates Alliance', year: '۱۴۰۳', type: 'certified', rank: 'گواهی ارشد' },
      { id: 'h_24', title: 'سرپرست تیم تمرینات اصلاحی بانوان استان', issuer: 'هیات پزشکی ورزشی', year: '۱۴۰۰', type: 'federation', rank: 'حکم رسمی' },
    ],
    packages: [
      { id: 'single_session', title: 'جلسه اختصاصی حرکات اصلاحی و پیلاتس', price: 350000, period: 'هر جلسه', desc: 'بررسی وضعیت بدنی و اجرای تمرینات رفع گودی کمر و افتادگی شانه' },
      { id: 'monthly_plan', title: 'پکیج ماهانه فانکشنال و تناسب اندام بانوان', price: 1200000, period: 'ماهانه', desc: 'تمرینات فرم‌دهی، رژیم غذایی سالم و اصلاح پاسچر' },
      { id: 'vip_coaching', title: 'کوچینگ جامع توانبخشی و رژیم VIP', price: 2400000, period: 'ماهانه', desc: 'مشاوره اختصاصی آنلاین، جلسات ویدیویی هفتگی و اصلاح مداوم' },
    ],
  },
  {
    id: 'c_3',
    name: 'رضا کمالی',
    specialty: 'فیزیک کلاسیک، کات عضلانی و استیج',
    phone: '۰۹۱۹۴۴۴۳۳۲۲',
    email: 'kamali.coach@outlook.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 12,
    maxCapacity: 15,
    commissionPct: 20,
    classesCount: 1,
    experienceYears: 5,
    sessionPrice: 450000,
    monthlyPackagePrice: 1600000,
    vipPackagePrice: 3200000,
    joinDate: '۱۴۰۴/۱۱/۰۱',
    bio: 'مربی تخصصی کات عضلانی، آماده‌سازی استیج مسابقات فیزیک، پایش متابولیسم و مکمل‌های ورزشی مجاز',
    category: 'bodybuilding',
    instagram: 'reza_kamali_physique',
    telegram: 'kamali_classic',
    whatsapp: '09194443322',
    bale: 'reza_kamali',
    services: ['دوره حجم و کات علمی', 'تنظیم تخصصی مکمل‌های مجاز', 'بررسی هفتگی تصاویر تغییرات', 'برنامه تقسیم تمرینات (Split)'],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=900&q=70', caption: 'دستگاه‌های بدنسازی' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تمرین عضلات هدف' },
      { url: 'https://images.unsplash.com/photo-1550345332-09e3ac987658?auto=format&fit=crop&w=900&q=70', caption: 'سالن تمرین گروهی' },
      { url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=70', caption: 'قفسه‌های وزنه' },
      { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=70', caption: 'آماده‌سازی مسابقه' },
    ],
    certificates: [
      { title: 'مدرک مربیگری حرفه‌ای فدراسیون', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۰' },
      { title: 'گواهی آماده‌سازی استیج IFBB', issuer: 'IFBB Academy', year: '۱۴۰۲' },
      { title: 'مقام کشوری فیزیک کلاسیک', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۳' },
    ],
    honors: [
      { id: 'h_31', title: 'قهرمان طلایی دسته فیزیک کلاسیک استان تهران', issuer: 'هیات پرورش اندام تهران', year: '۱۴۰۲', type: 'gold_medal', rank: 'مدال طلا' },
      { id: 'h_32', title: 'مقام سوم مسابقات فیزیک انتخابی تیم ملی', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۱', type: 'bronze_medal', rank: 'مدال برنز' },
      { id: 'h_33', title: 'مدرک پیشرفته تغذیه و مکمل‌شناسی ورزشی', issuer: 'پژوهشگاه تربیت بدنی', year: '۱۴۰۳', type: 'certified', rank: 'مدرک بین‌المللی' },
    ],
    packages: [
      { id: 'single_session', title: 'جلسه آنالیز تکنیک و فیگورینگ تخصصی', price: 450000, period: 'هر جلسه', desc: 'بررسی بالانس عضلانی، تکنیک حرکات کامپاند و فیگورهای مسابقه‌ای' },
      { id: 'monthly_plan', title: 'دوره ماهانه کات و هایپرتروفی مسابقه‌ای', price: 1600000, period: 'ماهانه', desc: 'طراحی اسپلیت تمرینی حرفه‌ای با جدول زمان‌بندی مکمل‌ها' },
      { id: 'vip_coaching', title: 'آماده‌سازی استیج و مربیگری VIP', price: 3200000, period: 'ماهانه', desc: 'آنالیز هفتگی تصاویر کالیپر، کات نهایی و نظارت مستمر ۲۴ ساعته' },
    ],
  },
];

const GYM_SEED = [
  {
    id: 'gym_1',
    name: 'مجموعه ورزشی و تندرستی اسپیناس',
    managerName: 'مهندس حسینی',
    phone: '۰۲۱۲۲۳۳۴۴۵۵',
    mobile: '۰۹۱۲۱۱۱۰۰۹۹',
    city: 'تهران - سعادت‌آباد',
    district: '۲',
    address: 'تهران، سعادت‌آباد، میدان کاج، خیابان ۲۴ متری، پلاک ۴۵',
    status: 'active',
    hallCapacity: 85,
    currentAttendance: 48,
    activeClassesCount: 6,
    coachCount: 3,
    licensed: true,
    contractUntil: '۱۴۰۵/۰۹/۳۰',
    rating: 4.7,
    membershipFeeMonthly: 2200000,
    coverImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=70', caption: 'سالن بدنسازی اصلی' },
      { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=70', caption: 'استخر اختصاصی' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تجهیزات وزنه' },
    ],
    description: 'مجموعه ورزشی اسپیناس با محیط مدرن و آرام در قلب سعادت‌آباد. دارای سالن‌های مجزا برای آقایان و بانوان، استخر اختصاصی و تجهیزات کامل تناسب اندام.',
    features: ['گیت هوشمند بیوپاد', 'استخر اختصاصی', 'سونا و بخار', 'جکوزی', 'فیزیوتراپی', 'کلاس‌های گروهی', 'کافه سالم', 'پارکینگ'],
    sessions: [
      { id: 'g1_morning_men', gender: 'men', label: 'صبح', start: '07:00', end: '13:00', days: [0, 1, 2, 3, 4], note: '' },
      { id: 'g1_morning_women', gender: 'women', label: 'صبح', start: '08:30', end: '13:30', days: [0, 1, 2, 3, 4], note: 'کلاس ایروبیک ساعت ۱۰:۳۰' },
      { id: 'g1_evening_men', gender: 'men', label: 'عصر', start: '16:00', end: '22:00', days: [0, 1, 2, 3, 4], note: '' },
      { id: 'g1_evening_women', gender: 'women', label: 'عصر', start: '14:00', end: '19:00', days: [5, 6], note: 'سانس آخر هفته مخصوص بانوان' },
    ],
    closedOnWeekends: false,
    closedOnHolidays: true,
    hoursNote: 'در تعطیلات رسمی سالن بسته است؛ برای سانس‌های فوق‌برنامه با پذیرش تماس بگیرید.',
    coaches: ['c_1', 'c_2', 'c_3'],
    coachIds: ['c_1', 'c_2', 'c_3'],
  },
  {
    id: 'gym_2',
    name: 'باشگاه بدنسازی و کراس‌فیت آیرون فیت',
    managerName: 'آقای شریفی',
    phone: '۰۲۱۸۸۷۷۶۶۵۵',
    mobile: '۰۹۳۰۲۲۲۳۳۴۴',
    city: 'تهران - شهرک غرب',
    district: '۲',
    address: 'تهران، شهرک غرب، فاز ۴، بلوار درختی، پلاک ۱۸',
    status: 'active',
    hallCapacity: 50,
    currentAttendance: 32,
    activeClassesCount: 4,
    coachCount: 3,
    licensed: true,
    contractUntil: '۱۴۰۵/۰۶/۱۵',
    rating: 4.5,
    membershipFeeMonthly: 1600000,
    coverImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=70', caption: 'پلتفرم کراس‌فیت' },
      { url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=70', caption: 'قفسه‌های وزنه' },
      { url: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=900&q=70', caption: 'محدوده تمرین آزاد' },
    ],
    description: 'آیرون فیت، تخصصی‌ترین مرکز کراس‌فیت و پاورلیفتینگ تهران. با تجهیزات اختصاصی وزنه‌برداری، پلتفرم المپیک و مربیان دارای گواهینامه CrossFit Level 2.',
    features: ['گیت هوشمند بیوپاد', 'پلتفرم المپیک', 'تجهیزات کراس‌فیت', 'مونیتور قلب', 'رینگ‌های جیمناستیک', 'کلاس WOD روزانه'],
    sessions: [
      { title: 'WOD صبح', time: '۰۶:۰۰ - ۰۸:۰۰' },
      { title: 'WOD ظهر', time: '۱۲:۰۰ - ۱۴:۰۰' },
      { title: 'WOD عصر', time: '۱۷:۰۰ - ۱۹:۰۰ · ۱۹:۰۰ - ۲۱:۰۰' },
    ],
    coaches: ['مربی شریفی (CF-L2)', 'مربی منصوری (پاورلیفتینگ)', 'مربی داودی (تغذیه ورزشی)'],
  },
  {
    id: 'gym_3',
    name: 'سالن فیتنس و کالیستنیکس بارسا',
    managerName: 'آقای یزدانی',
    phone: '۰۲۱۴۴۳۳۲۲۱۱',
    mobile: '۰۹۱۲۸۸۸۷۷۶۶',
    city: 'تهران - مرزداران',
    status: 'pending_contract',
    hallCapacity: 40,
    currentAttendance: 0,
    activeClassesCount: 1,
    coachCount: 2,
    licensed: false,
    contractUntil: '۱۴۰۵/۰۲/۰۱',
  },
  {
    id: 'gym_4',
    name: 'مجموعه ورزشی مدرن انقلاب',
    managerName: 'دکتر محمدی',
    phone: '۰۲۱۶۶۴۴۵۵۶۶',
    mobile: '۰۹۱۲۳۴۵۶۷۸۹',
    city: 'تهران - انقلاب',
    district: '۶',
    address: 'تهران، میدان انقلاب، خیابان فلسطین، پلاک ۱۲',
    status: 'active',
    hallCapacity: 120,
    currentAttendance: 67,
    activeClassesCount: 9,
    coachCount: 8,
    licensed: true,
    contractUntil: '۱۴۰۶/۰۳/۳۱',
    rating: 4.8,
    membershipFeeMonthly: 1800000,
    coverImage: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=900&q=70', caption: 'دستگاه‌های بدنسازی' },
      { url: 'https://images.unsplash.com/photo-1550345332-09e3ac987658?auto=format&fit=crop&w=900&q=70', caption: 'سالن تمرین گروهی' },
      { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=70', caption: 'استخر نیمه‌المپیک' },
    ],
    description: 'مجموعه ورزشی مدرن انقلاب با بیش از ۲۰ سال سابقه، مجهز به دستگاه‌های پیشرفته روز دنیا، استخر نیمه‌المپیک، سونا و جکوزی. میزبان تیم‌های ملی و قهرمانان ملی کشور.',
    features: ['استخر نیمه‌المپیک', 'سونا و جکوزی', 'گیت هوشمند بیوپاد', 'رینگ بوکس', 'تتو فیتنس', 'کلاس‌های گروهی', 'پارکینگ اختصاصی', 'بوفه تخصصی ورزشی'],
    sessions: [
      { title: 'آقایان (صبح)', time: '۰۶:۰۰ - ۱۲:۰۰' },
      { title: 'بانوان (صبح)', time: '۰۸:۰۰ - ۱۳:۰۰' },
      { title: 'آقایان (عصر)', time: '۱۵:۰۰ - ۲۳:۰۰' },
      { title: 'بانوان (عصر)', time: '۱۴:۰۰ - ۲۰:۰۰' },
    ],
    coaches: ['استاد کریمی (بدنسازی)', 'مربی رضایی (کراس‌فیت)', 'مربی احمدی (ایروبیک)', 'دکتر صادقی (فیزیوتراپی)'],
  },
  {
    id: 'gym_5',
    name: 'باشگاه تناسب اندام هیرو سنتر شیراز',
    managerName: 'آقای نوری',
    phone: '۰۷۱۳۲۲۲۱۱۰۰',
    mobile: '۰۹۱۷۷۷۸۸۹۹۰',
    city: 'شیراز',
    district: 'بلوار زند',
    address: 'شیراز، بلوار زند، نبش خیابان لطفعلی‌خان زند، ساختمان هیرو، طبقه دوم',
    status: 'active',
    hallCapacity: 75,
    currentAttendance: 41,
    activeClassesCount: 7,
    coachCount: 6,
    licensed: true,
    contractUntil: '۱۴۰۵/۱۲/۲۸',
    rating: 4.6,
    membershipFeeMonthly: 1400000,
    coverImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=70', caption: 'سالن کشش و پیلاتس' },
      { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=70', caption: 'سالن اصلی تمرین' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تجهیزات Life Fitness' },
    ],
    description: 'هیرو سنتر، لوکس‌ترین باشگاه تناسب اندام شیراز با طراحی داخلی مدرن، تجهیزات اروپایی، و تیم مربیان حرفه‌ای دارای مدارک بین‌المللی ISSA و ACE. تنها باشگاه شیراز با سیستم کامل بیوپاد.',
    features: ['گیت هوشمند بیوپاد', 'تجهیزات Life Fitness', 'کلاس TRX و پیلاتس', 'سونا خشک', 'کافه سالم', 'لاکر اختصاصی', 'WiFi پرسرعت', 'اتاق ماساژ'],
    sessions: [
      { title: 'آقایان', time: '۰۶:۳۰ - ۱۴:۰۰ · ۱۶:۰۰ - ۲۲:۳۰' },
      { title: 'بانوان', time: '۰۸:۰۰ - ۱۶:۰۰' },
      { title: 'کلاس‌های گروهی', time: '۰۹:۰۰ · ۱۷:۰۰ · ۱۹:۳۰' },
    ],
    coaches: ['مربی نجفی (ISSA)', 'مربی قاسمی (پیلاتس)', 'مربی تهرانی (TRX)', 'مربی زارع (یوگا)'],
  },
];

const ANNOUNCEMENT_SEED = [
  {
    id: 'ann_1',
    title: 'ارتقای زیرساخت موتور هوش مصنوعی بیوپاد',
    content: 'نسخه جدید موتور تحلیل فیزیولوژیک با اتصال مستقیم به کلود کلود و اوپن‌ای‌آی در دسترس کلیه مربیان و کاربران قرار گرفت.',
    category: 'update',
    priority: 'normal',
    createdAt: new Date().toISOString(),
    createdBy: 'مدیریت کل',
    active: true,
  }
];

const CHANGELOG_SEED = [
  {
    id: 'chg_v2_4',
    version: 'v2.4.0',
    title: 'به‌روزرسانی بیو پاد: دستیار هوشمند و سیستم آنالیز بدن',
    summary: 'نسخه جدید بیو پاد با هوش مصنوعی ورزشی، شاخص‌های بیومتریک و نشان‌های افتخاری کاربران منتشر شد.',
    releaseDate: '۱۴۰۵/۰۸/۰۴',
    badgeText: 'نسخه جدید',
    added: [
      {
        title: 'دستیار هوشمند ورزشی (Smart Assistant)',
        desc: 'پاسخ‌گویی به سوالات، تحلیل تعادل عضلانی، پیشنهاد حرکات جایگزین و تنظیم بار تمرینی',
        tag: 'هوش مصنوعی'
      },
      {
        title: 'سیستم جامع آنالیز ترکیبات بدنی و BMI/BFP',
        desc: 'محاسبه پیشرفته کالری پایه (BMR)، متابولیسم روزانه (TDEE) و تفکیک درصد چربی',
        tag: 'آنالیز'
      },
      {
        title: 'نشان‌ها و مدال‌های افتخاری کاربر (Badges)',
        desc: 'امکان اعطای نشان‌های تخصصی مانند تایتان، قهرمان المپیا و مستر پرو در صفحه اصلی',
        tag: 'اختصاصی'
      },
      {
        title: 'بهینه‌سازی رابط کاربری و عملکرد سریع‌تر',
        desc: 'لود سبک و روان در دستگاه‌های موبایل همراه با تم‌های بهینه تاریک و روشن',
        tag: 'بهبود'
      }
    ],
    comingSoon: [
      {
        title: 'کالری‌شمار هوشمند تصویری با هوش مصنوعی',
        desc: 'محاسبه خودکار کالری و درشت‌مغذی‌های وعده غذایی از طریق عکس دوربین',
        eta: 'نسخه ۲.۵'
      },
      {
        title: 'طراحی خودکار برنامه تمرینی منطبق با خستگی عضلات',
        desc: 'پیشنهاد هوشمند روتین‌های روزانه بر مبنای حس کوفتگی عضلانی (DOMS)',
        eta: 'آذر ۱۴۰۵'
      },
      {
        title: 'گزارش‌های هفتگی مربیان و چارت‌های عملکردی PDF',
        desc: 'خروجی رسمی پیشرفت بدنی و رکوردهای تمرینی با فرمت استاندارد',
        eta: 'بزودی'
      }
    ],
    active: true,
    forcePopup: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    updatedBy: 'مدیریت کل',
  }
];

const REMARKETING_SEED = [
  {
    id: 'workout_today_morning',
    enabled: true,
    category: 'workout',
    tone: 'blue',
    icon: 'figureStrength',
    triggerHour: 7,
    titleFa: 'برنامه تمرینی امروز',
    descFa: 'نوبت اجرای جلسه «{routineName}» فرا رسیده است.',
    actionLabelFa: 'مشاهده برنامه',
    actionType: 'workout',
  },
  {
    id: 'workout_today_evening',
    enabled: true,
    category: 'workout',
    tone: 'purple',
    icon: 'bolt',
    triggerHour: 17,
    titleFa: 'یادآوری تمرین امروز',
    descFa: 'جلسه «{routineName}» هنوز انجام نشده؛ تمرین را تکمیل کنید.',
    actionLabelFa: 'ورود به تمرین',
    actionType: 'workout',
  },
  {
    id: 'workout_streak_risk',
    enabled: true,
    category: 'workout',
    tone: 'amber',
    icon: 'flame',
    triggerHour: 18,
    titleFa: 'خطر قطع استریک تمرین!',
    descFa: 'برای حفظ رکورد استریک، جلسه امروز را قبل از پایان شب ثبت کنید.',
    actionLabelFa: 'ورود به تمرین',
    actionType: 'workout',
  },
  {
    id: 'inactivity_reengagement',
    enabled: true,
    category: 'workout',
    tone: 'red',
    icon: 'repeat',
    thresholdDays: 3,
    titleFa: 'دلتنگ تمرینت شدیم!',
    descFa: '{days} روز از آخرین تمرین گذشته؛ با یک جلسه سبک دوباره شروع کنید.',
    actionLabelFa: 'انتخاب تمرین سبک',
    route: '/plan',
    actionType: 'route',
  },
  {
    id: 'sub_expiring_soon',
    enabled: true,
    category: 'remarketing',
    tone: 'amber',
    icon: 'star',
    thresholdDays: 4,
    discountCode: 'BIO-PLUS-30',
    titleFa: 'انقضای اشتراک بیوپاد پلاس',
    descFa: 'فقط {days} روز تا پایان اشتراک؛ تمدید با کد تخفیف {discountCode}.',
    actionLabelFa: 'تمدید اشتراک',
    route: '/settings/subscription',
    actionType: 'route',
  },
  {
    id: 'free_tier_paywall',
    enabled: true,
    category: 'remarketing',
    tone: 'purple',
    icon: 'crown',
    thresholdWorkouts: 3,
    discountCode: 'BIO-PLUS-30',
    titleFa: 'آنالیز حرفه‌ای عضلات با پلاس',
    descFa: '۳+ جلسه تمرین ثبت شد! برای آنالیز هوش مصنوعی و هیت‌مپ عضلات ارتقا دهید.',
    actionLabelFa: 'ارتقا به پلاس',
    route: '/settings/subscription',
    actionType: 'route',
  },
  {
    id: 'weight_overdue',
    enabled: true,
    category: 'health',
    tone: 'blue',
    icon: 'scale',
    thresholdDays: 5,
    titleFa: 'یادآوری ثبت وزن ناشتا',
    descFa: '{days} روز از آخرین ثبت وزن گذشته؛ ثبت وزن برای دقت نمودار پیشرفت.',
    actionLabelFa: 'ثبت وزن جدید',
    route: '/weight-trend',
    actionType: 'weight',
  },
  {
    id: 'caffeine_cutoff',
    enabled: true,
    category: 'health',
    tone: 'amber',
    icon: 'coffee',
    triggerHour: 16,
    titleFa: 'پایان بازه مصرف کافئین',
    descFa: 'برای حفظ کیفیت خواب عمیق و ریکاوری، مصرف کافئین را متوقف کنید.',
    actionLabelFa: 'پایش کافئین',
    route: '/caffeine',
    actionType: 'route',
  },
  {
    id: 'hydration_low',
    enabled: true,
    category: 'health',
    tone: 'cyan',
    icon: 'drop',
    triggerHour: 17,
    titleFa: 'یادآور مصرف آب',
    descFa: 'آبرسانی کافی به عضلات مانع گرفتگی و افت توان تمرینی می‌شود.',
    actionLabelFa: 'ثبت سریع آب',
    route: '/hydration',
    actionType: 'route',
  }
];

const SUBSCRIPTION_CODE_SEED = [
  {
    id: 'sc_init_1',
    code: 'BIO-PLUS-30',
    tier: 'plus',
    cycle: 'monthly',
    durationDays: 30,
    maxUses: 50,
    usedCount: 0,
    redeemedBy: [],
    active: true,
    note: 'کد اشتراک هدیه پلاس ۳۰ روزه',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sc_init_2',
    code: 'BIO-PREMIUM-VIP',
    tier: 'premium',
    cycle: 'halfYear',
    durationDays: 180,
    maxUses: 10,
    usedCount: 0,
    redeemedBy: [],
    active: true,
    note: 'کد اشتراک ویژه پریمیوم ۶ ماهه',
    createdAt: new Date().toISOString(),
  }
];

const ARTICLE_SEED = [
  {
    id: 'art_1',
    title: 'اصول علمی هایپرتروفی و افزایش حداکثری حجم عضلانی',
    slug: 'hypertrophy-principles',
    category: 'article',
    categoryTitleFa: 'مقاله علمی',
    readTime: 6,
    coverImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
    summary: 'بررسی ۳ فاکتور اساسی رشد عضله: تنش مکانیکی، استرس متابولیک و اضافه بار پیشرونده همراه با پروتکل‌های استراحت.',
    content: `## اصول بنیادین رشد عضلات (Hypertrophy)

هایپرتروفی عضلانی به معنای افزایش اندازه بافت اسکلتی از طریق تحریک سنتز پروتئین عضلانی (MPS) است. برای فعال‌سازی حداکثر رشد، سه فاکتور کلیدی نقش ایفا می‌کنند:

### ۱. تنش مکانیکی (Mechanical Tension)
مهم‌ترین عامل محرک رشد عضله، اعمال بار مکانیکی فزاینده از طریق اضافه بار تدریجی (Progressive Overload) است. اجرای ست‌ها با شدت کافی و نزدیک به ناتوانی (RIR 1-3) بیشترین تحریک را بر فیبرهای انقباض سریع نوع دوم اعمال می‌کند.

### ۲. استرس متابولیک (Metabolic Stress)
تجمع متابولیت‌ها نظیر یون هیدروژن، فسفات غیرارگانیک و لاکتات در عضلات طی ست‌های پر تکرار (۱۰ تا ۲۰ تکرار) با زمان تحت فشار مناسب (TUT) که به پمپ عضلانی منجر می‌شود.

### ۳. ریکاوری و دریافت پروتئین
بدون خواب عمیق (۷ الی ۹ ساعت) و دریافت پروتئین کافی (۱.۶ الی ۲.۲ گرم به ازای هر کیلوگرم وزن بدن)، پاسخ آنابولیک بدن خنثی خواهد شد.`,
    author: {
      name: 'دکتر علیرضا رستگار',
      role: 'متخصص فیزیولوژی ورزشی',
      avatar: '',
    },
    tags: ['هایپرتروفی', 'تمرینات قدرتی', 'ریکاوری'],
    published: true,
    featured: true,
    views: 342,
    likes: 89,
    publishedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'art_2',
    title: 'پادکست اپیزود ۱: خواب عمیق، ریتم شبانه‌روزی و تستوسترون',
    slug: 'podcast-sleep-testosterone',
    category: 'podcast',
    categoryTitleFa: 'پادکست صوتی',
    readTime: 22,
    duration: '۲۲ دقیقه',
    coverImage: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    summary: 'در این پادکست به بررسی تاثیر نور خورشید اول صبح، کاهش دمای اتاق خواب و بهینه‌سازی ترشح هورمون رشد و تستوسترون می‌پردازیم.',
    content: `### سرفصل‌های این پادکست:
- چرا خواب REM برای حافظه حرکتی و خواب امواج آهسته (Slow-wave) برای ترشح هورمون رشد حیاتی است؟
- اثر نور آبی گوشی و فلورسنت بر تاخیر در ترشح ملاتونین
- پروتکل نور طبیعی صبحگاهی به مدت ۱۰ تا ۱۵ دقیقه برای تنظیم ساعت بیولوژیک
- اثر دمای اتاق و مکمل‌های منیزیم گلیسینات و تئانین در ارتقای کیفیت استراحت شبانه`,
    author: {
      name: 'پادکست تخصصی بیوپاد',
      role: 'گفتگو با مربیان ارشد',
      avatar: '',
    },
    tags: ['پادکست', 'خواب', 'تستوسترون', 'هورمون'],
    published: true,
    featured: true,
    views: 512,
    likes: 134,
    publishedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'art_3',
    title: 'راهنمای جامع اجرای حرکت اسکوات و حفظ سلامت مفاصل زانو',
    slug: 'squat-mastery-guide',
    category: 'workout_guide',
    categoryTitleFa: 'راهنمای تمرین',
    readTime: 8,
    coverImage: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=800&q=80',
    summary: 'آناتومی مفاصل، تحرک مچ پا، پهنای موضع پاها و زاویه تنه برای پیشگیری از آسیب تاندون کشکک و ستون فقرات.',
    content: `## راهنمای گام به گام حرکت اسکوات

اسکوات پادشاه حرکات پایین‌تنه است، اما اجرای نادرست آن می‌تواند فشار نامتعادلی بر مهره‌های کمری و تاندون پاتلار زانو وارد کند.

### مراحل کلیدی:
1. **استقرار پاها (Stance):** پاشنه‌ها به اندازه عرض شانه یا کمی بازتر، پنجه‌ها با زاویه ۱۵ الی ۳۰ درجه به سمت بیرون.
2. **قفل لگن و پر کردن شکم (Bracing):** تنفس عمیق شکمی (مانور والسالوا) و سفت کردن دیواره هسته بدن.
3. **شکستن همزمان از ران و زانو:** اجازه دهید زانوها در امتداد انگشتان پا به جلو بروند در حالی که لگن به پایین و عقب حرکت می‌کند.
4. **عمق حرکت:** رسیدن ران‌ها به موازات سطح زمین بدون ایجاد چرخش لگن به سمت داخل (Butt Wink).`,
    author: {
      name: 'استاد نیما کمالی',
      role: 'مربی رسمی بدنسازی و وزنه‌برداری',
      avatar: '',
    },
    tags: ['اسکوات', 'پایین تنه', 'تکنیک حرکات', 'پیشگیری از آسیب'],
    published: true,
    featured: false,
    views: 280,
    likes: 67,
    publishedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: 'art_4',
    title: 'تغذیه دوره کات: چربی‌سوزی پایدار بدون افت حجم عضلانی',
    slug: 'cutting-diet-guide',
    category: 'nutrition',
    categoryTitleFa: 'تغذیه ورزشی',
    readTime: 7,
    coverImage: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
    summary: 'محاسبه کسر کالری ایمن (Deficit)، سهم کربوهیدرات و استراتژی وعده‌های تقلب (Refeed) برای حفظ توده عضلانی.',
    content: `## استراتژی تغذیه در دوره کات

هدف از دوره کات، کاهش حداکثری درصد چربی زیرپوستی با کمترین میزان تحلیل بافت عضلانی است.

### قوانین طلایی:
- **کسر کالری کنترل‌شده:** کسر بین ۳۰۰ تا ۵۰۰ کالری کمتر از کالری کل روزانه (TDEE).
- **پروتئین بالا:** دریافت ۲ الی ۲.۴ گرم پروتئین به ازای هر کیلوگرم وزن بدن برای جلوگیری از کاتابولیسم عضلات.
- **توزیع کربوهیدرات در پنجره تمرین:** مصرف بخش عمده کربوهیدرات در وعده قبل و بعد از تمرین.
- **مصرف آب و الکترولیت‌ها:** هیدراتاسیون مناسب برای حفظ حجم داخل سلولی عضلات و جلوگیری از افت توان در باشگاه.`,
    author: {
      name: 'سارا سمیعی',
      role: 'کارشناس تغذیه و رژیم‌درمانی',
      avatar: '',
    },
    tags: ['کات', 'رژیم غذایی', 'چربی سوزی', 'تغذیه'],
    published: true,
    featured: false,
    views: 415,
    likes: 112,
    publishedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: 'art_readiness_1',
    title: 'تغییرپذیری ضربان قلب (HRV): قطب‌نمای دقیق تونوس واگ و سیستم سمپاتیک',
    slug: 'hrv-vagal-tone-readiness',
    category: 'readiness',
    categoryTitleFa: 'آمادگی و ریکاوری',
    readTime: 4,
    coverImage: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
    summary: 'برخلاف تصور، فاصله بین ضربان‌های قلب یکنواخت نیست؛ تغییرپذیری بالاتر نشان‌دهنده آمادگی عصبی برای پذیرش بار تمرینی سنگین است.',
    content: `## تغییرپذیری ضربان قلب (HRV) و ریکاوری سیستم عصبی

قلب انسان مانند یک مترونوم با فواصل میلی‌ثانیه‌ای کاملاً برابر نمی‌تپد. سیستم سمپاتیک (جنگ یا گریز) ضربان را شتاب می‌دهد و سیستم پاراسمپاتیک (عصب واگ) آن را مهار می‌کند. نوسان بالای این فواصل (HRV بالا) نشانه تعادل عالی و توانایی سازگاری بدن با استرس است.

### شاخص تصمیم‌گیری تمرین (Autoregulation)
افت ناگهانی بیش از ۱۰ درصدی در HRV صبحگاهی نسبت به میانگین ۷ روزه، هشدار کاهش حجم تمرین یا تبدیل جلسه به ریکاوری فعال است. خستگی سیستم عصبی مرکزی (CNS) برخلاف خستگی موضعی عضله ممکن است ۴۸ الی ۷۲ ساعت به زمان نیاز داشته باشد.`,
    author: { name: 'دکتر هومن شریفی', role: 'متخصص فیزیولوژی ورزشی و قلب' },
    tags: ['HRV', 'عصب واگ', 'آمادگی عصبی', 'ریکاوری'],
    published: true,
    featured: true,
    views: 290,
    likes: 78,
    publishedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'art_sleep_1',
    title: 'چرا خواب عمیق (SWS) کارخانه اصلی ترشح هورمون رشد است؟',
    slug: 'deep-sleep-growth-hormone',
    category: 'sleep',
    categoryTitleFa: 'خواب و بیوریتم',
    readTime: 4,
    coverImage: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80',
    summary: 'بیش از ۷۰ درصد هورمون رشد روزانه (GH) در مراحل امواج آهسته خواب دلتا ترشح شده و بافت‌های آسیب‌دیده عضلانی را ترمیم می‌کند.',
    content: `## اهمیت خواب عمیق در هایپرتروفی و ترشح هورمون رشد

خواب عمیق (Slow-Wave Sleep) دوره‌ای است که امواج مغزی دلتا به کندترین فرکانس خود می‌رسند. در این فاز، فشار خون کاهش یافته، خون‌رسانی به عضلات افزایش می‌یابد و غده هیپوفیز موج عظیمی از هورمون رشد ترشح می‌کند که آنابولیک‌ترین پنجره ریکاوری ۲۴ ساعت شبانه‌روز است.

### پروتکل بهینه‌سازی خواب:
- ورود به خواب قبل از ساعت ۲۴ برای استفاده حداکثری از ترشح هورمون رشد.
- تاریکی مطلق اتاق برای جلوگیری از افت ترشح ملاتونین.
- خنک نگه‌داشتن محیط اتاق خواب (حدود ۱۹ درجه سانتی‌گراد).`,
    author: { name: 'دکتر سپهر راد', role: 'متخصص علوم اعصاب و خواب' },
    tags: ['خواب عمیق', 'هورمون رشد', 'ریکاوری', 'امواج دلتا'],
    published: true,
    featured: true,
    views: 310,
    likes: 95,
    publishedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'art_caffeine_1',
    title: 'مسدودسازی گیرنده‌های آدنوزین: چرا کافئین انرژی تولید نمی‌کند؟',
    slug: 'caffeine-adenosine-receptors',
    category: 'caffeine',
    categoryTitleFa: 'کافئین و هشیاری',
    readTime: 3,
    coverImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    summary: 'کافئین مولکول انرژی‌زا نیست، بلکه آنتاگونیست رقابتی گیرنده‌های A1 و A2A آدنوزین مغز است که سیگنال خستگی را موقتاً خاموش می‌کند.',
    content: `## مکانیسم فارماکولوژی کافئین در بدن

در طول روز با سوخت‌وساز مغزی، مولکول آدنوزین در فضای سیناپسی تجمع می‌یابد تا فشار خواب ایجاد کند. ساختار شیمیایی کافئین شباهت خیره‌کننده‌ای به آدنوزین دارد و بدون فعال‌سازی گیرنده، آن را اشغال می‌کند تا مغز متوجه سیگنال انباشت خستگی نشود.

### افت انرژی پس از پاکسازی کافئین (Caffeine Crash)
با دفع کافئین توسط کبد پس از ۵ الی ۶ ساعت، مولکول‌های انباشته آدنوزین ناگهان گیرنده‌ها را اشغال کرده و افت انرژی رخ می‌دهد. به همین دلیل توصیه می‌شود کافئین حداقل ۹ الی ۱۰ ساعت قبل از خواب قطع شود.`,
    author: { name: 'دکتر مازیار کیان', role: 'متخصص داروشناسی و نوروفیزیولوژی' },
    tags: ['کافئین', 'آدنوزین', 'هوشیاری', 'خستگی عصبی'],
    published: true,
    featured: false,
    views: 220,
    likes: 64,
    publishedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'art_hydration_1',
    title: 'چرا ۲٪ کم‌آبی توان بیشینه و استقامت عضلانی را تا ۱۵٪ کاهش می‌دهد؟',
    slug: 'hydration-performance-strength',
    category: 'hydration',
    categoryTitleFa: 'آب‌رسانی و الکترولیت',
    readTime: 4,
    coverImage: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    summary: 'کاهش حجم پلاسمای خون ناشی از کم‌آبی، ضربان قلب را بالا برده و راندمان انقباض فیبرهای تند-انقباض را به شدت مختل می‌کند.',
    content: `## آب، الکترولیت‌ها و عملکرد بیشینه ورزشی

عضلات اسکلتی حدود ۷۵ درصد از آب تشکیل شده‌اند. حتی افت خفیف آب بدن (۲ درصد وزن بدن) باعث کاهش چشمگیر فشار خون سیستولیک در عضلات کاری، کاهش تولید نیتریک اکسید و افزایش تجمع اسیدلاکتیک و خستگی زودرس می‌شود.

### نشانه‌های بالینی کم‌آبی:
- تیرگی رنگ ادرار (شاخص اول کم‌آبی سلولی).
- احساس خستگی مفرط در ست‌های پایانی حرکات چندمفصلی.
- کاهش تمرکز ذهنی و تاخیر در واکنش‌های حرکتی.`,
    author: { name: 'دکتر نیما سرمد', role: 'متخصص فیزیولوژی ورزشی' },
    tags: ['کم آبی', 'توان عضلانی', 'پلاسما', 'الکترولیت'],
    published: true,
    featured: false,
    views: 260,
    likes: 71,
    publishedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  }
];

const AI_CONFIG_SEED = {
  activeProvider: 'gonka',
  providers: {
    gonka: {
      key: envValue('GONKA_API_KEY', 'sk_c7a5a1df370f46a898ee327e9eec2b3d8e2482a1da6243dba3384b4c5bcbb972'),
      baseUrl: envValue('GONKA_BASE_URL', 'https://hskyauefqcgbvgvxkluj.supabase.co/functions/v1/gonka'),
      model: 'deepseek-ai/DeepSeek-V4-Flash-0731',
    },
    thk: {
      key: envValue('THK_API_KEY', 'thk_live_u4y1yFRtDo5GPn9PBOVqvYs6809XNUqyMu33UHHxFi7ouB0csf7lZwqu6zE_1RgY'),
      baseUrl: 'https://tokenharbor.ai/v1',
      model: 'deepseek-v4-flash:free',
    },
    gemini: {
      key: envValue('GEMINI_API_KEY', 'sk-96937840db2cb11f-lr26wh-c1077fbd'),
      baseUrl: envValue('GEMINI_BASE_URL', 'http://127.0.0.1:30128/v1'),
      model: 'gemini-3.8-flash-low',
    },
    openai: {
      key: envValue('OPENAI_API_KEY', ''),
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
    },
    anthropic: {
      key: envValue('ANTHROPIC_API_KEY', ''),
      baseUrl: 'https://api.anthropic.com/v1',
      model: 'claude-3-5-sonnet-20241022',
    },
    deepseek: {
      key: envValue('DEEPSEEK_API_KEY', ''),
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
    },
    gonka: {
      key: envValue('GONKA_API_KEY', 'sk_c7a5a1df370f46a898ee327e9eec2b3d8e2482a1da6243dba3384b4c5bcbb972'),
      baseUrl: envValue('GONKA_BASE_URL', 'https://hskyauefqcgbvgvxkluj.supabase.co/functions/v1/gonka'),
      model: 'deepseek-ai/DeepSeek-V4-Flash-0731',
    },
    custom: {
      key: '',
      baseUrl: 'http://localhost:11434/v1',
      model: 'llama3.2',
    }
  },
  maxTokens: 2048,
  temperature: 0.7,
  dailyCapPerUser: 50,
  allowGuestAi: true,
  streamEnabled: true,
  fallbackProvider: 'thk',
  tierLimits: {
    basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true, allowVoice: false, allowVision: false },
    plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true, allowVoice: true, allowVision: true },
    premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true, allowVoice: true, allowVision: true }
  },
  userAccessRules: {
    betaMode: true,
    tierProviders: {
      basic: 'gonka',
      plus: 'gonka',
      premium: 'gonka'
    },
    specialUsers: [
      {
        userId: 'shayan',
        provider: 'gonka',
        dailyMessageCap: 500,
        maxTokens: 4096,
        model: 'shayan',
        note: 'دسترسی اختصاصی توسعه‌دهنده به API گون‌کا'
      }
    ]
  },
  guardrails: {
    medicalDisclaimer: true,
    antiDopingFilter: true,
    contextTurnsLimit: 10,
    rateLimitPerMinute: 30,
    prohibitedKeywords: ['ناندرولون', 'استروئید', 'تستوسترون بدون نسخه', 'سوماتروپین', 'کلنبترول', 'محرک غیرمجاز']
  },
  systemPrompts: {
    activePreset: 'default',
    customPrompt: ''
  },
  updatedAt: new Date().toISOString(),
};

const CHALLENGE_SEED = [
  {
    id: 'ch_streak_21',
    title: 'چالش ۲۱ روزه پیوستگی و نظم آهنین',
    description: '۲۱ روز بدون وقفه در تمرینات ثبت‌شده یا فعالیت بدنی روزانه جهت تثبیت عادت ورزشی',
    category: 'streak',
    creatorType: 'admin',
    coachId: null,
    coachName: 'تیم بیوپاد',
    coachPhoto: null,
    targetValue: 21,
    targetUnit: 'روز',
    exerciseId: null,
    exerciseName: null,
    startDate: new Date(Date.now() - 86400000 * 5).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 16).toISOString(),
    durationDays: 21,
    rewardPoints: 250,
    badgeTitle: 'قهرمان پیوستگی',
    isPublic: true,
    traineeIds: [],
    participants: [
      {
        userId: 'u_1',
        userName: 'ورزشکار نمونه',
        progressPct: 57,
        currentVal: 12,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: [{ date: new Date().toISOString().slice(0, 10), val: 1, note: 'تمرین امروز انجام شد' }]
      },
      {
        userId: 'tr_1',
        userName: 'سهراب مرادی',
        progressPct: 76,
        currentVal: 16,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: []
      },
      {
        userId: 'u_guest',
        userName: 'کاربر مهمان',
        progressPct: 40,
        currentVal: 8,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: []
      }
    ]
  },
  {
    id: 'ch_fat_loss_30',
    title: 'چالش ۳۰ روزه چربی‌سوزی و تفکیک بدنی',
    description: 'کاهش ۳ کیلوگرم وزن با تمرکز بر حفظ حداکثری توده عضلانی و کسر کالری استاندارد',
    category: 'weight_loss',
    creatorType: 'admin',
    coachId: null,
    coachName: 'دپارتمان تغذیه بیوپاد',
    coachPhoto: null,
    targetValue: 3,
    targetUnit: 'کیلوگرم',
    exerciseId: null,
    exerciseName: null,
    startDate: new Date(Date.now() - 86400000 * 8).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 22).toISOString(),
    durationDays: 30,
    rewardPoints: 300,
    badgeTitle: 'ستاره چربی‌سوزی',
    isPublic: true,
    traineeIds: [],
    participants: [
      {
        userId: 'u_1',
        userName: 'ورزشکار نمونه',
        progressPct: 60,
        currentVal: 1.8,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: [{ date: new Date().toISOString().slice(0, 10), val: 1.8, note: 'کاهش ۱.۸ کیلو تا امروز' }]
      },
      {
        userId: 'tr_1',
        userName: 'سهراب مرادی',
        progressPct: 45,
        currentVal: 1.35,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: []
      }
    ]
  },
  {
    id: 'ch_coach_bench_pr',
    title: 'چالش افزایش رکورد پرس سینه (مربی علی امینی)',
    description: 'افزایش ۱۰ کیلوگرم به رکورد بیشینه (1RM) پرس سینه در دوره ۴ هفته‌ای تمرینات هایپرتروفی',
    category: 'pr_record',
    creatorType: 'coach',
    coachId: 'c_1',
    coachName: 'استاد علی امینی',
    coachPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    targetValue: 10,
    targetUnit: 'کیلوگرم',
    exerciseId: '0025',
    exerciseName: 'پرس سینه با هالتر',
    startDate: new Date(Date.now() - 86400000 * 4).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 24).toISOString(),
    durationDays: 28,
    rewardPoints: 400,
    badgeTitle: 'تایتان پرس سینه',
    isPublic: false,
    traineeIds: ['tr_1', 'u_1', 'guest'],
    participants: [
      {
        userId: 'u_1',
        userName: 'ورزشکار نمونه',
        progressPct: 50,
        currentVal: 5,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: [{ date: new Date().toISOString().slice(0, 10), val: 5, note: 'رکورد جدید: ۸۵ کیلوگرم (+۵)' }]
      },
      {
        userId: 'tr_1',
        userName: 'سهراب مرادی',
        progressPct: 80,
        currentVal: 8,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: []
      }
    ]
  },
  {
    id: 'ch_coach_sessions_16',
    title: 'چالش ۱۶ جلسه تمرین منظم ماهانه (مربی سارا احمدی)',
    description: 'تکمیل ۱۶ جلسه تمرین منظم اصلاحی، پیلاتس و فانکشنال در طول یک ماه زیر نظر مربی',
    category: 'workout_count',
    creatorType: 'coach',
    coachId: 'c_2',
    coachName: 'سارا احمدی',
    coachPhoto: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80',
    targetValue: 16,
    targetUnit: 'جلسه',
    exerciseId: null,
    exerciseName: null,
    startDate: new Date(Date.now() - 86400000 * 6).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 24).toISOString(),
    durationDays: 30,
    rewardPoints: 350,
    badgeTitle: 'انضباط طلایی',
    isPublic: false,
    traineeIds: ['tr_1', 'u_1', 'guest'],
    participants: [
      {
        userId: 'u_1',
        userName: 'ورزشکار نمونه',
        progressPct: 44,
        currentVal: 7,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: [{ date: new Date().toISOString().slice(0, 10), val: 1, note: 'جلسه هفتم ثبت شد' }]
      }
    ]
  }
];

export const COACH_PACKAGE_CONFIG_SEED = {
  festival: {
    active: true,
    discountPct: 20,
    endDate: '1405/12/29',
    title: 'جشنوارهٔ ۲۰٪ تخفیف',
  },
  pricing: {
    sendWorkoutDiet: {
      base: 99000,
      festival: 79200,
      label: 'برنامهٔ تمرینی یا غذایی',
    },
    sendSupplementQuiz: {
      base: 49000,
      festival: 39200,
      label: 'برنامهٔ مکمل یا پرسشنامه',
    },
    proMonthly: {
      base: 199000,
      festival: 159200,
      label: 'اشتراک PRO ماهانه',
    },
    proHalfYear: {
      baseMonthly: 166500,
      festivalMonthly: 133200,
      totalBase: 999000,
      totalFestival: 799200,
      label: 'اشتراک PRO ۶ ماهه',
    },
  },
  proQuota: {
    discountPct: 50,
    workoutPlans: 6,
    dietPlans: 2,
    supplementPlans: 2,
    questionnaires: 10,
  },
  freeQuota: {
    trainees: 10,
  },
  planBullets: {
    free: [
      'ساخت و ویرایش پیشنویس رایگان',
      'PDF پیشنویس رایگان',
      'ویرایش رایگان تا ۳۰ روز بعد از ارسال',
    ],
    pro: [
      'شاگرد نامحدود بدون سقف',
      'یک جلسه آموزش آنلاین راهاندازی پنل',
      'دسترسی به تمام فیچرهای پریمیوم',
      'بازگشت بدون ریسک به پلن رایگان',
    ],
  },
  packageFeatures: {
    free: ['workout_bank', 'diet_bank', 'supplement_bank'],
    pro: [
      'shop',
      'workout_bank',
      'diet_bank',
      'supplement_bank',
      'bundles_compare',
      'challenge_studio',
      'video_studio',
      'solar',
      'gym',
    ],
  },
};

/* The module packs the coach access panel ships with. Every pack spells out all nine gateable
   modules (true or false), so dropping one on a coach lands a known state rather than a patch.
   A plain `||` is right: a store that already has a library keeps it, and these appear once. */
const GATEABLE_MODULES = ['workout_bank', 'diet_bank', 'supplement_bank', 'shop', 'bundles_compare', 'challenge_studio', 'video_studio', 'solar', 'gym'];
const pack = (id, name, description, on) => ({
  id, name, description, features: Object.fromEntries(GATEABLE_MODULES.map(k => [k, on.includes(k)])),
});
const COACH_FEATURE_PACK_SEED = [
  pack('fp_starter', 'شروع سریع', 'بانکهای پایهٔ تمرین، رژیم و مکمل برای مربی تازهوارد', ['workout_bank', 'diet_bank', 'supplement_bank']),
  pack('fp_store', 'فروشگاه و محصولات', 'فروشگاه و سفارشها بهعلاوهٔ سولار برای مربیان فروشنده', ['shop', 'solar']),
  pack('fp_studio', 'استودیو محتوا', 'دورهٔ ویدیویی، چالش ۳۰ روزه و باندل ۳۶۰ برای تولید محتوا', ['video_studio', 'challenge_studio', 'bundles_compare']),
  pack('fp_pro', 'کامل (PRO)', 'همهٔ ماژولهای پنل مربی روشن', GATEABLE_MODULES),
];

export function seedStore(db, { INVITE_ONLY }) {
  db.users = db.users || [];
  db.creds = db.creds || [];
  db.subs = db.subs || [];
  db.invites = db.invites || [];
  db.deviceLinks = db.deviceLinks || [];   // unused one-time device links, hashed (device-link.js)
  db.coachProfileRequests = db.coachProfileRequests || [];
  db.coaches = db.coaches || COACH_SEED;
  db.coachFeaturePacks = db.coachFeaturePacks || COACH_FEATURE_PACK_SEED;

  // The gym list is seeded, not just defaulted. A store saved before a seed row existed would keep
  // it forever under a plain `|| []`, which is how the two sample facilities and the profile fields
  // the cards render (features, sessions, coaches, description, cover) never reached a running
  // instance. `gymSeed` records which seed the store has already taken, so the fill happens once per
  // seed version and an admin's own edit is never overwritten: a stored gym wins on every field it
  // already carries, and only seed rows whose id is absent are added.
  const GYM_SEED_VERSION = 3;
  db.gyms = db.gyms || [];
  const gymSeedTaken = Number(db.gymSeed) || 0;
  let gymSeedChanged = gymSeedTaken !== GYM_SEED_VERSION;
  {
    const byId = new Map(db.gyms.map(g => [g.id, g]));
    for (const seed of GYM_SEED) {
      const stored = byId.get(seed.id);
      if (!stored) { db.gyms.push(structuredClone(seed)); gymSeedChanged = true; continue; }
      // Past the version this store has taken, a field it already carries is the admin's: the fill
      // only ever adds what is missing, so an edit made in the dashboard survives a later seed.
      if (gymSeedTaken >= GYM_SEED_VERSION) continue;
      for (const [k, v] of Object.entries(seed)) {
        if (stored[k] === undefined) { stored[k] = structuredClone(v); gymSeedChanged = true; }
      }
    }
    db.gymSeed = GYM_SEED_VERSION;
  }
  db.announcements = db.announcements || ANNOUNCEMENT_SEED;
  db.changelogs = db.changelogs || CHANGELOG_SEED;
  db.remarketingRules = db.remarketingRules || REMARKETING_SEED;
  db.subscriptions = db.subscriptions || null;
  db.subscriptionCodes = db.subscriptionCodes || SUBSCRIPTION_CODE_SEED;
  db.articles = db.articles || ARTICLE_SEED;
  db.exercises = db.exercises || [];
  db.systemConfig = db.systemConfig || {
    inviteOnly: INVITE_ONLY,
    maintenanceMode: false,
    allowGuestAi: true,
    maxMediaUploadMb: 50,
  };
  db.aiConfig = db.aiConfig || AI_CONFIG_SEED;
  db.authMethods = db.authMethods || {
    passkeys: {
      enabled: true,
      name: 'کلیدهای عبور امن (Passkeys / WebAuthn)',
      descFa: 'ورود بدون رمز با بیومتریک (اثرانگشت و تشخیص چهره یا پین سخت‌افزاری دستگاه)',
      userVerification: 'required',
    },
    password: {
      enabled: true,
      name: 'ورود سنتی با نام کاربری و رمز عبور',
      descFa: 'امکان ورود و ثبت‌نام با رمزعبور متنی و ایمیل',
      minLength: 6,
      requireSpecialChar: false,
      maxAttempts: 5,
    },
    deviceLink: {
      enabled: true,
      name: 'پیوند دستگاه‌ها و ورود با کد QR (Device Linking)',
      descFa: 'ورود سریع در گوشی با اسکن کد QR از مرورگر لاگین‌شده',
      ttlMinutes: 5,
    },
    magicLink: {
      enabled: true,
      name: 'ورود با لینک ایمیلی و توکن یکبار مصرف (Magic Link)',
      descFa: 'ارسال لینک جادویی ورود موقت به ایمیل کاربر',
      ttlMinutes: 15,
    },
    smsOtp: {
      enabled: false,
      name: 'ورود سریع با پیامک (SMS OTP)',
      descFa: 'احراز هویت با ارسال کد پیامکی یکبارمصرف به شماره موبایل کاربر',
      provider: 'kavenegar',
      apiKey: '',
      template: 'biopad_verify',
    },
    googleOAuth: {
      enabled: false,
      name: 'ورود با حساب گوگل (Google Sign-In / OAuth 2.0)',
      descFa: 'ورود با یک کلیک از طریق اکانت جیمیل کاربر',
      clientId: '',
      clientSecret: '',
    },
    guestMode: {
      enabled: true,
      name: 'حالت مهمان و تمرین آفلاین بدون ثبت‌نام',
      descFa: 'اجازه ورود به محیط تمرین و استفاده موقت بدون ایجاد حساب',
      allowSync: false,
    },
    inviteOnly: {
      enabled: INVITE_ONLY,
      name: 'حالت ثبت‌نام انحصاری با کد دعوت (Invite-Only)',
      descFa: 'کاربران جدید تنها با داشتن کد دعوت معتبر قادر به ثبت‌نام هستند',
    },
    updatedAt: new Date().toISOString(),
    updatedBy: 'سیستم',
  };

  db.challenges = db.challenges || CHALLENGE_SEED;
  db.coachPackageConfig = db.coachPackageConfig || structuredClone(COACH_PACKAGE_CONFIG_SEED);

  return { gymSeedChanged };
}
