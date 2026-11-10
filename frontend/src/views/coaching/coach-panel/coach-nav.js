export const COACH_PAGES = [
  'overview',
  'students',
  'classes',
  'requests',
  'workout_bank',
  'diet_bank',
  'supplement_bank',
  'bundles_compare',
  'challenge_studio',
  'video_studio',
  'dossier',
]

export const PRIMARY_PAGES = ['overview', 'students', 'classes', 'requests']

export const PAGE_TITLES = {
  overview: 'داشبورد',
  students: 'شاگردان',
  classes: 'کلاس‌ها',
  requests: 'درخواست‌ها',
  workout_bank: 'بانک برنامه تمرینی',
  diet_bank: 'بانک رژیم',
  supplement_bank: 'بانک مکمل',
  bundles_compare: 'پکیج ۳۶۰ و مقایسه',
  challenge_studio: 'پکیج و چالش ۳۰ روزه',
  video_studio: 'استودیو دوره ویدیویی',
  dossier: 'پرونده شاگرد',
}

const LEGACY_PAGES = {
  dashboard: 'overview',
  trainee_dossier: 'dossier',
  // The single bank page became four tools; old links still mean the workout bank.
  program_bank: 'workout_bank',
}

export function normalizePage(raw) {
  const page = LEGACY_PAGES[raw] || raw
  return COACH_PAGES.includes(page) ? page : 'overview'
}

export const NAV_GROUPS = [
  {
    caption: 'مدیریت',
    items: [
      { page: 'overview', label: 'داشبورد', icon: 'grid' },
      { page: 'students', label: 'شاگردان', icon: 'users' },
      { page: 'classes', label: 'کلاس‌ها', icon: 'dumbbell' },
      { page: 'requests', label: 'درخواست‌ها', icon: 'bell' },
      { page: 'challenge_studio', label: 'پکیج و چالش ۳۰ روزه', icon: 'trophy' },
      { page: 'video_studio', label: 'استودیو دوره ویدیویی', icon: 'video' },
    ],
  },
  {
    caption: 'ابزارها',
    items: [
      { page: 'workout_bank', label: 'بانک برنامه تمرینی', icon: 'barbell' },
      { page: 'diet_bank', label: 'بانک رژیم', icon: 'apple' },
      { page: 'supplement_bank', label: 'بانک مکمل', icon: 'pill' },
      { page: 'bundles_compare', label: 'پکیج ۳۶۰ و مقایسه', icon: 'layers' },
      { page: 'dossier', label: 'پرونده شاگرد', icon: 'fileText' },
    ],
  },
]

export const ACCOUNT_ITEMS = [
  { action: 'profile', label: 'پروفایل و پکیج‌ها', icon: 'gear' },
  { action: 'exit', label: 'بازگشت به اپلیکیشن', icon: 'arrowLeft' },
]
