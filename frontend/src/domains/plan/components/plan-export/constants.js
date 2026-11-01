import { CATALOGUE, EXIDX, gifSrc, imgSrc } from '@domains/exercises/lib/exercises.js'

export function resolveExerciseMedia(ex) {
  if (!ex) return { gif: null, img: null }
  let found = null
  if (ex.id && EXIDX[ex.id]) {
    found = EXIDX[ex.id]
  } else if (ex.name) {
    const rawName = String(ex.name).trim().toLowerCase()
    found = CATALOGUE.find(c =>
      c.n?.toLowerCase() === rawName ||
      c.nameFa === ex.name ||
      c.fa === ex.name ||
      (c.nameFa && rawName.includes(c.nameFa.toLowerCase())) ||
      (c.n && rawName.includes(c.n.toLowerCase()))
    )
  }
  const target = found || ex
  const gif = (target.gif ? gifSrc(target) : null) || target.gifUrl || target.gif || null
  const img = (target.img ? imgSrc(target) : null) || target.imgUrl || target.poster || null
  return { gif, img }
}

export const THEME_PALETTES = {
  blue: {
    id: 'blue',
    label: 'آبی بیوپاد (ورزشی و رسمی)',
    primaryColor: '#2563eb', // blue-600
    primaryLight: '#eff6ff', // blue-50
    primaryBorder: '#3b82f6', // blue-500
    accentBadge: 'bg-blue-500/15 text-blue-700 border-blue-500/30',
    headerBorder: 'border-blue-600',
    titleColor: 'text-blue-600',
    badgeColor: 'bg-blue-600 text-white',
    stampBorder: 'border-blue-500 text-blue-700 bg-blue-50/50',
  },
  navy: {
    id: 'navy',
    label: 'سرمه‌ای کلینیکال (پزشکی ورزشی)',
    primaryColor: '#1d4ed8', // blue-700
    primaryLight: '#eff6ff', // blue-50
    primaryBorder: '#2563eb', // blue-600
    accentBadge: 'bg-blue-600/15 text-blue-800 border-blue-600/30',
    headerBorder: 'border-blue-700',
    titleColor: 'text-blue-800',
    badgeColor: 'bg-blue-700 text-white',
    stampBorder: 'border-blue-700 text-blue-800 bg-blue-50/60',
  },
  orange: {
    id: 'orange',
    label: 'بیوپاد تیتانیوم (نارنجی)',
    primaryColor: '#ea580c', // orange-600
    primaryLight: '#fff7ed', // orange-50
    primaryBorder: '#f97316', // orange-500
    accentBadge: 'bg-orange-500/15 text-orange-600 border-orange-500/30',
    headerBorder: 'border-orange-500',
    titleColor: 'text-orange-600',
    badgeColor: 'bg-orange-600 text-white',
    stampBorder: 'border-orange-500 text-orange-700 bg-orange-50/50',
  },
  gold: {
    id: 'gold',
    label: 'مشکی طلایی لوکس (VIP)',
    primaryColor: '#b45309', // amber-700
    primaryLight: '#fefce8', // amber-50
    primaryBorder: '#f59e0b', // amber-500
    accentBadge: 'bg-amber-500/15 text-amber-700 border-amber-500/30',
    headerBorder: 'border-amber-500',
    titleColor: 'text-amber-700',
    badgeColor: 'bg-amber-600 text-white',
    stampBorder: 'border-amber-600 text-amber-800 bg-amber-50/60',
  },
  emerald: {
    id: 'emerald',
    label: 'سبز های‌ولنس (نشاط و سلامت)',
    primaryColor: '#059669', // emerald-600
    primaryLight: '#ecfdf5', // emerald-50
    primaryBorder: '#10b981', // emerald-500
    accentBadge: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    headerBorder: 'border-emerald-500',
    titleColor: 'text-emerald-700',
    badgeColor: 'bg-emerald-600 text-white',
    stampBorder: 'border-emerald-600 text-emerald-800 bg-emerald-50/60',
  },
}

export const MEAL_LABELS = {
  breakfast: 'صبحانه مقوی',
  morningSnack: 'میان‌وعده صبح',
  lunch: 'ناهار اصلی',
  afternoonSnack: 'میان‌وعده عصر (پیش‌تمرین)',
  dinner: 'شام سبک و ریکاوری',
  snack: 'میان‌وعده',
  bedtimeSnack: 'پیش از خواب (کازیین/پروتئین دیرجذب)',
}

export const MEAL_TIME_HINTS = {
  breakfast: '۰۸:۰۰ الی ۰۹:۰۰',
  morningSnack: '۱۱:۰۰ الی ۱۱:۳۰',
  lunch: '۱۳:۳۰ الی ۱۴:۳۰',
  afternoonSnack: '۱۷:۰۰ الی ۱۷:۳۰',
  dinner: '۲۰:۳۰ الی ۲۱:۳۰',
  snack: 'میان روز',
  bedtimeSnack: '۳۰ دقیقه قبل خواب',
}

export const WEEKDAY_NAMES = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه']
