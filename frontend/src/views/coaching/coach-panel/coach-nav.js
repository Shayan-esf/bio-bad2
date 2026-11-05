export const COACH_PAGES = [
  'overview',
  'students',
  'classes',
  'requests',
  'program_bank',
  'dossier',
]

export const PRIMARY_PAGES = ['overview', 'students', 'classes', 'requests']

export const PAGE_TITLES = {
  overview: 'داشبورد',
  students: 'شاگردان',
  classes: 'کلاس‌ها',
  requests: 'درخواست‌ها',
  program_bank: 'بانک برنامه',
  dossier: 'پرونده شاگرد',
}

const LEGACY_PAGES = {
  dashboard: 'overview',
  trainee_dossier: 'dossier',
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
    ],
  },
  {
    caption: 'ابزارها',
    items: [
      { page: 'program_bank', label: 'بانک برنامه', icon: 'bookmark' },
      { page: 'dossier', label: 'پرونده شاگرد', icon: 'fileText' },
    ],
  },
]

export const ACCOUNT_ITEMS = [
  { action: 'profile', label: 'پروفایل و پکیج‌ها', icon: 'gear' },
  { action: 'exit', label: 'بازگشت به اپلیکیشن', icon: 'arrowLeft' },
]
