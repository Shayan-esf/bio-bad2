// Presentation tokens for the profile schedule: the week strip, the per-gender colour map and
// the Persian label of each day state. Kept next to the other gym lib modules so the schedule
// component stays a single render body.

export const WEEK_DAYS = [
  { id: 6, name: 'شنبه', short: 'ش' },
  { id: 0, name: 'یکشنبه', short: 'ی' },
  { id: 1, name: 'دوشنبه', short: 'د' },
  { id: 2, name: 'سه‌شنبه', short: 'س' },
  { id: 3, name: 'چهارشنبه', short: 'چ' },
  { id: 4, name: 'پنجشنبه', short: 'پ' },
  { id: 5, name: 'جمعه', short: 'ج' },
]

export const GENDERS = {
  women: {
    key: 'women',
    label: 'بانوان',
    icon: 'flower',
    chip: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-300',
    dot: 'bg-fuchsia-500',
    rail: 'bg-fuchsia-500',
    tabActive: 'bg-fuchsia-500 text-white border-fuchsia-500 shadow-sm shadow-fuchsia-500/25',
    tabIdle: 'bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-500/20',
    banner: 'bg-fuchsia-500/[0.08] border-fuchsia-500/25',
    bannerIcon: 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300',
  },
  men: {
    key: 'men',
    label: 'آقایان',
    icon: 'person',
    chip: 'bg-blue-500/12 text-blue-600 dark:text-blue-300',
    dot: 'bg-blue-500',
    rail: 'bg-blue-500',
    tabActive: 'bg-blue-500 text-white border-blue-500 shadow-sm shadow-blue-500/25',
    tabIdle: 'bg-blue-500/10 text-blue-600 dark:text-blue-300 border-blue-500/20',
    banner: 'bg-blue-500/[0.08] border-blue-500/25',
    bannerIcon: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
  },
  general: {
    key: 'general',
    label: 'عمومی',
    icon: 'users',
    chip: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    rail: 'bg-emerald-500',
    tabActive: 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/25',
    tabIdle: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border-emerald-500/20',
    banner: 'bg-emerald-500/[0.08] border-emerald-500/25',
    bannerIcon: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  },
}

export const DAY_STATE_LABEL = {
  closed: 'تعطیل',
  women: 'بانوان',
  men: 'آقایان',
  general: 'عمومی',
  unknown: '—',
}
