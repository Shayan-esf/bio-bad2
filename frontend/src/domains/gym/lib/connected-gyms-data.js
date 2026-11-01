import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const FALLBACK_COVER = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80'

/* Default hero copy — overridable from Admin > هدر باشگاه‌های همکار */
export const DEFAULT_HERO = {
  enabled: true,
  badge: '',
  title: 'باشگاه‌های تحت پوشش بیوپاد',
  subtitle: 'برنامه هوشمند تمرینی · کارت عضویت دیجیتال · رزرو آنلاین سانس · مربی مستقر · پرداخت هوشمند',
  footerNote: '',
}

// Rotating marketing/promo banners shown above the catalogue — focus: BioPad Smart Program, blue brand.
// Only the copy is a CMS field: the gradient and icon belong to the slide position.
export const PROMOS = [
  {
    id: 'program',
    icon: 'chartLine',
    tag: 'تبلیغ · برنامه هوشمند بیوپاد',
    title: 'برنامه هوشمند، متناسب با بدن تو',
    desc: 'بیوپاد با تحلیل سابقه تمرین و آمادگی جسمانی، برنامه‌ی هفته‌ات را در هر باشگاه همکار به‌روز می‌کند.',
    grad: 'from-blue-600 via-blue-600/90 to-indigo-700/85',
  },
  {
    id: 'adaptive',
    icon: 'bolt',
    tag: 'تبلیغ · اپ بیوپاد',
    title: 'هر جلسه، یک پله جلوتر',
    desc: 'وزنه‌ها و تکرارهای پیشنهادی بر اساس آخرین جلسه‌ات تنظیم می‌شود؛ روی دستگاه‌های باشگاه همکار قابل اجراست.',
    grad: 'from-indigo-600 via-blue-700/90 to-sky-800/85',
  },
  {
    id: 'partners',
    icon: 'crown',
    tag: 'فرصت همکاری',
    title: 'مدیر باشگاه هستید؟',
    desc: 'مجموعه‌تان را به شبکه‌ی همکاران بیوپاد بپیوندید؛ برنامه هوشمند، مزیت فروش جدید شما می‌شود.',
    grad: 'from-sky-700 via-blue-700/90 to-indigo-800/85',
  },
]

const clean = value => (typeof value === 'string' ? value.trim() : '')

export function mergeHero(stored) {
  const src = stored && typeof stored === 'object' ? stored : {}
  return {
    enabled: src.enabled !== false,
    badge: clean(src.badge),
    title: clean(src.title) || DEFAULT_HERO.title,
    subtitle: clean(src.subtitle) || DEFAULT_HERO.subtitle,
    footerNote: clean(src.footerNote),
  }
}

export function mergePromos(stored) {
  const list = Array.isArray(stored) ? stored : []
  return PROMOS.map(base => {
    const hit = list.find(p => p && p.id === base.id) || {}
    return {
      ...base,
      tag: clean(hit.tag) || base.tag,
      title: clean(hit.title) || base.title,
      desc: clean(hit.desc) || base.desc,
    }
  })
}

export const SORTS = [
  { id: 'featured', label: 'منتخب' },
  { id: 'rating', label: 'بالاترین امتیاز' },
  { id: 'capacity', label: 'بزرگ‌ترین سالن' },
  { id: 'price', label: 'شهریه اقتصادی' },
]

export function ratingFilterLabel(min) {
  return min > 0 ? `${toPersianDigits(min)}+` : 'همه'
}

/* Compact price for the small spec cell, e.g. «۱.۸م» */
export function feeCompact(value) {
  if (!(Number(value) > 0)) return '—'
  const v = Number(value)
  if (v >= 1e6) {
    const m = v / 1e6
    const s = Number.isInteger(m) ? String(m) : m.toFixed(1).replace(/\.0$/, '')
    return `${toPersianDigits(s)}م`
  }
  return toPersianDigits(v.toLocaleString('en-US'))
}
