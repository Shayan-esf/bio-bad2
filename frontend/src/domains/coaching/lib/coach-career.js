import { t } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function normalizeCareerTimeline(coach = {}, isFa = true) {
  if (Array.isArray(coach.careerTimeline) && coach.careerTimeline.length > 0) {
    return coach.careerTimeline.map((item, index) => ({
      id: item.id || `career_${index + 1}`,
      club: item.club || (t("Fitness Club")),
      role: item.role || (t("Fitness Coach")),
      period: item.period ? (isFa ? toPersianDigits(item.period) : item.period) : (t("Tenure")),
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
        club: t("Palladium Fitness Complex"),
        role: t("Head of Corrective Exercise & Pilates"),
        period: t("2022 - Present"),
        isCurrent: true,
        location: t("Tehran, Zaferanieh"),
        description: isFa
          ? 'ارزیابی ناهنجاری‌های قامتی، طراحی پروتکل‌های توانبخشی اسکلتی و جلسات تخصصی ریفرمر پیلاتس.'
          : 'Postural assessment, musculoskeletal rehabilitation protocols and specialized reformer sessions.',
        highlights: [
          t("Resolved chronic back pain for 90+ trainees"),
          t("Workplace ergonomics routine design"),
        ],
      },
      {
        id: 'fallback_2',
        club: t("Razi Sports Rehabilitation Clinic"),
        role: t("Exercise Therapist & Rehabilitation Specialist"),
        period: t("2020 - 2022"),
        isCurrent: false,
        location: t("Tehran, Vanak"),
        description: isFa
          ? 'همکاری با پزشکان متخصص ارتوپدی در بازتوانی پس از آسیب‌دیدگی‌های زانو، شانه و ستون فقرات.'
          : 'Collaborated with orthopedists on shoulder, knee, and spinal post-injury rehabilitation.',
        highlights: [
          t("Successful return-to-sport protocols execution"),
        ],
      },
      {
        id: 'fallback_3',
        club: t("Mahtab Women Fitness Club"),
        role: t("Senior Pilates & Functional Coach"),
        period: t("2018 - 2020"),
        isCurrent: false,
        location: t("Tehran, Mirdamad"),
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
        club: t("Champ Fitness Academy"),
        role: t("Head Coach for Physique & Bodybuilding"),
        period: t("2022 - Present"),
        isCurrent: true,
        location: t("Tehran, Velenjak"),
        description: isFa
          ? 'آماده‌سازی ورزشکاران برای مسابقات استانی و کشوری، تنظیم دوره‌های کات عضلانی و تخلیه/بارگیری گلیکوژن.'
          : 'Competition prep for national stages, peaking protocols and scientific hypertrophy management.',
        highlights: [
          t("3 Gold medals & 2 Overall championship titles"),
          t("Guided 40+ athletes to stage readiness"),
        ],
      },
      {
        id: 'fallback_2',
        club: t("A Good Life Athletic Club"),
        role: t("Senior VIP Hypertrophy Coach"),
        period: t("2020 - 2022"),
        isCurrent: false,
        location: t("Tehran, Argentina Sq."),
        description: isFa
          ? 'ارائه برنامه‌های اختصاصی بدنسازی، کات علمی و افزایش حجم خشک عضلانی با پایش بیومتریک.'
          : 'High-end personal bodybuilding routines, clean bulk and fat loss with biometric tracking.',
        highlights: [
          t("Precision macro-based diet formulation"),
        ],
      },
      {
        id: 'fallback_3',
        club: t("Farmanieh Golden Gym"),
        role: t("Bodybuilding & Fitness Coach"),
        period: t("2018 - 2020"),
        isCurrent: false,
        location: t("Tehran, Farmanieh"),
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
      club: t("Enghelab Sports Complex (Main Branch)"),
      role: t("Head Coach, CrossFit & Advanced Hypertrophy"),
      period: t("2023 - Present"),
      isCurrent: true,
      location: t("Tehran, Seoul St."),
      description: isFa
        ? 'مدیریت و هدایت کلاس‌های قهرمانی، طراحی دوره‌های توان‌افزایی و رکوردگیری ورزشکاران نخبه.'
        : 'Coaching competitive athletes, strength progression programs and elite athlete development.',
      highlights: [
        t("Coached 120+ competitive athletes"),
        t("Conducted biomechanical lifting workshops"),
      ],
    },
    {
      id: 'fallback_2',
      club: t("Oxygen Pro Fitness Club"),
      role: t("Senior Strength & Conditioning Coach"),
      period: t("2021 - 2023"),
      isCurrent: false,
      location: t("Tehran, Zaferanieh"),
      description: isFa
        ? 'طراحی برنامه‌های تمرینی تخصصی کراس‌فیت و هایپرتروفی برای ورزشکاران حرفه‌ای.'
        : 'CrossFit conditioning and hypertrophy programming for dedicated trainees.',
      highlights: [
        t("25% average increase in team PRs"),
      ],
    },
    {
      id: 'fallback_3',
      club: t("Capital Elites Fitness Club"),
      role: t("Powerlifting & Bodybuilding Coach"),
      period: t("2019 - 2021"),
      isCurrent: false,
      location: t("Tehran, Saadat Abad"),
      description: isFa
        ? 'مربیگری تیم استانی پاورلیفتینگ و آماده‌سازی ورزشکاران برای رقابت‌های کشوری.'
        : 'Powerlifting team coaching and national championship competition prep.',
      highlights: [
        t("Runner-up title in Tehran provincial games"),
      ],
    },
    {
      id: 'fallback_4',
      club: t("Hirbod Sport Center"),
      role: t("General Fitness & Strength Coach"),
      period: t("2017 - 2019"),
      isCurrent: false,
      location: t("Tehran, Yousef Abad"),
      description: isFa
        ? 'آغاز فعالیت مربیگری حرفه‌ای، آموزش فرم صحیح حرکات پایه و اصلاح ساختار قامتی.'
        : 'Initial professional coaching, foundational lifting technique and general fitness.',
      highlights: [],
    },
  ]
}
