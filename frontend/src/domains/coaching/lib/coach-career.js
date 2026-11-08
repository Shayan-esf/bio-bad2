import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function normalizeCareerTimeline(coach = {}, isFa = true) {
  if (Array.isArray(coach.careerTimeline) && coach.careerTimeline.length > 0) {
    return coach.careerTimeline.map((item, index) => ({
      id: item.id || `career_${index + 1}`,
      club: item.club || (isFa ? 'باشگاه ورزشی' : 'Fitness Club'),
      role: item.role || (isFa ? 'مربی بدنسازی و فیتنس' : 'Fitness Coach'),
      period: item.period ? (isFa ? toPersianDigits(item.period) : item.period) : (isFa ? 'سوابق ثبت شده' : 'Tenure'),
      isCurrent: Boolean(item.isCurrent ?? index === 0),
      location: item.location || '',
      description: item.description || '',
      highlights: Array.isArray(item.highlights) ? item.highlights : [],
    }))
  }

  // Fallback generation when coach has no explicit timeline
  const expYears = Number(coach.experienceYears) || 5
  const category = coach.category || 'crossfit'

  if (category === 'corrective') {
    return [
      {
        id: 'fallback_1',
        club: isFa ? 'مجموعه ورزشی پالادیوم (بخش VIP)' : 'Palladium Fitness Complex',
        role: isFa ? 'سرپرست حرکات اصلاحی و پیلاتس تخصصی' : 'Head of Corrective Exercise & Pilates',
        period: isFa ? '۱۴۰۱ - اکنون' : '2022 - Present',
        isCurrent: true,
        location: isFa ? 'تهران، زعفرانیه' : 'Tehran, Zaferanieh',
        description: isFa
          ? 'ارزیابی ناهنجاری‌های قامتی، طراحی پروتکل‌های توانبخشی اسکلتی و جلسات تخصصی ریفرمر پیلاتس.'
          : 'Postural assessment, musculoskeletal rehabilitation protocols and specialized reformer sessions.',
        highlights: [
          isFa ? 'بهبود پاسچر و رفع دردهای کمری بیش از ۹۰ شاگرد' : 'Resolved chronic back pain for 90+ trainees',
          isFa ? 'طراحی دوره‌های ارگونومی شغلی' : 'Workplace ergonomics routine design',
        ],
      },
      {
        id: 'fallback_2',
        club: isFa ? 'کلینیک توانبخشی و ورزش‌درمانی رازی' : 'Razi Sports Rehabilitation Clinic',
        role: isFa ? 'متخصص تمرین‌درمانی و حرکات اصلاحی' : 'Exercise Therapist & Rehabilitation Specialist',
        period: isFa ? '۱۳۹۹ - ۱۴۰۱' : '2020 - 2022',
        isCurrent: false,
        location: isFa ? 'تهران، ونک' : 'Tehran, Vanak',
        description: isFa
          ? 'همکاری با پزشکان متخصص ارتوپدی در بازتوانی پس از آسیب‌دیدگی‌های زانو، شانه و ستون فقرات.'
          : 'Collaborated with orthopedists on shoulder, knee, and spinal post-injury rehabilitation.',
        highlights: [
          isFa ? 'اجرای پروتکل‌های موفق بازگشت به ورزش' : 'Successful return-to-sport protocols execution',
        ],
      },
      {
        id: 'fallback_3',
        club: isFa ? 'باشگاه تخصصی بانوان مهتاب' : 'Mahtab Women Fitness Club',
        role: isFa ? 'مربی ارشد پیلاتس و فانکشنال' : 'Senior Pilates & Functional Coach',
        period: isFa ? '۱۳۹۷ - ۱۳۹۹' : '2018 - 2020',
        isCurrent: false,
        location: isFa ? 'تهران، میرداماد' : 'Tehran, Mirdamad',
        description: isFa
          ? 'مدیریت کلاس‌های پیلاتس گروهی و افزایش انعطاف‌پذیری و قدرت عضلات میان‌تنه.'
          : 'Conducted group Pilates classes focusing on core stability and flexibility.',
        highlights: [],
      },
    ]
  }

  if (category === 'bodybuilding') {
    return [
      {
        id: 'fallback_1',
        club: isFa ? 'آکادمی بدنسازی چامپ (Champ Academy)' : 'Champ Fitness Academy',
        role: isFa ? 'سرمربی تیم مسابقات فیزیک و بادی‌بیلدینگ' : 'Head Coach for Physique & Bodybuilding',
        period: isFa ? '۱۴۰۱ - اکنون' : '2022 - Present',
        isCurrent: true,
        location: isFa ? 'تهران، ولنجک' : 'Tehran, Velenjak',
        description: isFa
          ? 'آماده‌سازی ورزشکاران برای مسابقات استانی و کشوری، تنظیم دوره‌های کات عضلانی و تخلیه/بارگیری گلیکوژن.'
          : 'Competition prep for national stages, peaking protocols and scientific hypertrophy management.',
        highlights: [
          isFa ? 'کسب ۳ مدال طلا و ۲ عنوان قهرمانی اورال کشوری' : '3 Gold medals & 2 Overall championship titles',
          isFa ? 'هدایت بیش از ۴۰ ورزشکار سطح استیج' : 'Guided 40+ athletes to stage readiness',
        ],
      },
      {
        id: 'fallback_2',
        club: isFa ? 'مجموعه ورزشی حس خوب زندگی' : 'A Good Life Athletic Club',
        role: isFa ? 'مربی ارشد فیتنس و هایپرتروفی VIP' : 'Senior VIP Hypertrophy Coach',
        period: isFa ? '۱۳۹۹ - ۱۴۰۱' : '2020 - 2022',
        isCurrent: false,
        location: isFa ? 'تهران، آرژانتین' : 'Tehran, Argentina Sq.',
        description: isFa
          ? 'ارائه برنامه‌های اختصاصی بدنسازی، کات علمی و افزایش حجم خشک عضلانی با پایش بیومتریک.'
          : 'High-end personal bodybuilding routines, clean bulk and fat loss with biometric tracking.',
        highlights: [
          isFa ? 'طراحی رژیم‌های دقیق ماکروشمار' : 'Precision macro-based diet formulation',
        ],
      },
      {
        id: 'fallback_3',
        club: isFa ? 'باشگاه بدنسازی طلایی فرمانیه' : 'Farmanieh Golden Gym',
        role: isFa ? 'مربی بدنسازی و فیتنس مسابقه‌ای' : 'Bodybuilding & Fitness Coach',
        period: isFa ? '۱۳۹۷ - ۱۳۹۹' : '2018 - 2020',
        isCurrent: false,
        location: isFa ? 'تهران، فرمانیه' : 'Tehran, Farmanieh',
        description: isFa
          ? 'راهبری تمرینات اسپلیت پیشرفته و آموزش فیگورینگ تخصصی مسابقات فیزیک.'
          : 'Advanced workout split scheduling and stage posing guidance.',
        highlights: [],
      },
    ]
  }

  // Default / CrossFit & Hypertrophy
  return [
    {
      id: 'fallback_1',
      club: isFa ? 'مجموعه ورزشی انقلاب (شعبه مرکزی)' : 'Enghelab Sports Complex (Main Branch)',
      role: isFa ? 'سرمربی ارشد کراس‌فیت و هایپرتروفی پیشرفته' : 'Head Coach, CrossFit & Advanced Hypertrophy',
      period: isFa ? '۱۴۰۲ - اکنون' : '2023 - Present',
      isCurrent: true,
      location: isFa ? 'تهران، خیابان سئول' : 'Tehran, Seoul St.',
      description: isFa
        ? 'مدیریت و هدایت کلاس‌های قهرمانی، طراحی دوره‌های توان‌افزایی و رکوردگیری ورزشکاران نخبه.'
        : 'Coaching competitive athletes, strength progression programs and elite athlete development.',
      highlights: [
        isFa ? 'هدایت بیش از ۱۲۰ ورزشکار قهرمانی' : 'Coached 120+ competitive athletes',
        isFa ? 'برگزاری کارگاه‌های بیومکانیک لیفت‌ها' : 'Conducted biomechanical lifting workshops',
      ],
    },
    {
      id: 'fallback_2',
      club: isFa ? 'باشگاه اکسیژن پرو (Oxygen Pro)' : 'Oxygen Pro Fitness Club',
      role: isFa ? 'مربی ارشد بدنسازی و آمادگی جسمانی' : 'Senior Strength & Conditioning Coach',
      period: isFa ? '۱۴۰۰ - ۱۴۰۲' : '2021 - 2023',
      isCurrent: false,
      location: isFa ? 'تهران، زعفرانیه' : 'Tehran, Zaferanieh',
      description: isFa
        ? 'طراحی برنامه‌های تمرینی تخصصی کراس‌فیت و هایپرتروفی برای ورزشکاران حرفه‌ای.'
        : 'CrossFit conditioning and hypertrophy programming for dedicated trainees.',
      highlights: [
        isFa ? 'افزایش ۲۵٪ میانگین رکوردهای تیمی' : '25% average increase in team PRs',
      ],
    },
    {
      id: 'fallback_3',
      club: isFa ? 'باشگاه بدنسازی نخبگان پایتخت' : 'Capital Elites Fitness Club',
      role: isFa ? 'مربی بدنسازی و وزنه‌برداری قدرتی' : 'Powerlifting & Bodybuilding Coach',
      period: isFa ? '۱۳۹۸ - ۱۴۰۰' : '2019 - 2021',
      isCurrent: false,
      location: isFa ? 'تهران، سعادت‌آباد' : 'Tehran, Saadat Abad',
      description: isFa
        ? 'مربیگری تیم استانی پاورلیفتینگ و آماده‌سازی ورزشکاران برای رقابت‌های کشوری.'
        : 'Powerlifting team coaching and national championship competition prep.',
      highlights: [
        isFa ? 'کسب مقام نایب‌قهرمانی تیمی استان تهران' : 'Runner-up title in Tehran provincial games',
      ],
    },
    {
      id: 'fallback_4',
      club: isFa ? 'باشگاه هیربد اسپرت' : 'Hirbod Sport Center',
      role: isFa ? 'مربی بدنسازی و فیتنس عمومی' : 'General Fitness & Strength Coach',
      period: isFa ? '۱۳۹۶ - ۱۳۹۸' : '2017 - 2019',
      isCurrent: false,
      location: isFa ? 'تهران، یوسف‌آباد' : 'Tehran, Yousef Abad',
      description: isFa
        ? 'آغاز فعالیت مربیگری حرفه‌ای، آموزش فرم صحیح حرکات پایه و اصلاح ساختار قامتی.'
        : 'Initial professional coaching, foundational lifting technique and general fitness.',
      highlights: [],
    },
  ]
}
