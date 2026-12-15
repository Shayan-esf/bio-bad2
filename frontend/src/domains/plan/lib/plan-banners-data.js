// Static & default promotional banners configuration for the Plan view
// Can be customized and overridden dynamically from the Admin Panel.

export const BANNER_GRADIENTS = {
  indigo: {
    bg: 'from-indigo-600 via-indigo-700 to-purple-800',
    border: 'border-indigo-400/30',
    badge: 'bg-indigo-500/25 text-indigo-100 border-indigo-400/30',
    btn: 'bg-white text-indigo-950 hover:bg-indigo-50 shadow-indigo-950/20',
    accent: 'text-indigo-200',
    dot: 'bg-indigo-400',
    glow: 'rgba(99, 102, 241, 0.35)',
    label: 'نیلی و بنفش سلطنتی',
  },
  amber: {
    bg: 'from-amber-600 via-orange-600 to-rose-700',
    border: 'border-amber-400/30',
    badge: 'bg-amber-500/25 text-amber-100 border-amber-400/30',
    btn: 'bg-white text-amber-950 hover:bg-amber-50 shadow-amber-950/20',
    accent: 'text-amber-200',
    dot: 'bg-amber-400',
    glow: 'rgba(245, 158, 11, 0.35)',
    label: 'آتشین و کهربایی',
  },
  emerald: {
    bg: 'from-emerald-600 via-teal-700 to-cyan-800',
    border: 'border-emerald-400/30',
    badge: 'bg-emerald-500/25 text-emerald-100 border-emerald-400/30',
    btn: 'bg-white text-emerald-950 hover:bg-emerald-50 shadow-emerald-950/20',
    accent: 'text-emerald-200',
    dot: 'bg-emerald-400',
    glow: 'rgba(16, 185, 129, 0.35)',
    label: 'زمردی و فیروزه‌ای',
  },
  rose: {
    bg: 'from-rose-600 via-pink-600 to-purple-700',
    border: 'border-rose-400/30',
    badge: 'bg-rose-500/25 text-rose-100 border-rose-400/30',
    btn: 'bg-white text-rose-950 hover:bg-rose-50 shadow-rose-950/20',
    accent: 'text-rose-200',
    dot: 'bg-rose-400',
    glow: 'rgba(244, 63, 94, 0.35)',
    label: 'رز و یاقوتی',
  },
  blue: {
    bg: 'from-blue-600 via-blue-700 to-indigo-800',
    border: 'border-blue-400/30',
    badge: 'bg-blue-500/25 text-blue-100 border-blue-400/30',
    btn: 'bg-white text-blue-950 hover:bg-blue-50 shadow-blue-950/20',
    accent: 'text-blue-200',
    dot: 'bg-blue-400',
    glow: 'rgba(59, 130, 246, 0.35)',
    label: 'آبی اقیانوسی',
  },
  purple: {
    bg: 'from-purple-600 via-violet-700 to-fuchsia-800',
    border: 'border-purple-400/30',
    badge: 'bg-purple-500/25 text-purple-100 border-purple-400/30',
    btn: 'bg-white text-purple-950 hover:bg-purple-50 shadow-purple-950/20',
    accent: 'text-purple-200',
    dot: 'bg-purple-400',
    glow: 'rgba(168, 85, 247, 0.35)',
    label: 'بنفش و سرخابی',
  },
  sunset: {
    bg: 'from-orange-600 via-amber-600 to-stone-800',
    border: 'border-amber-400/30',
    badge: 'bg-amber-500/25 text-amber-100 border-amber-400/30',
    btn: 'bg-white text-amber-950 hover:bg-amber-50 shadow-amber-950/20',
    accent: 'text-amber-200',
    dot: 'bg-amber-400',
    glow: 'rgba(217, 119, 6, 0.38)',
    label: 'نارنجی و سنگی',
  },
  ember: {
    bg: 'from-amber-600 via-orange-700 to-stone-900',
    border: 'border-amber-400/30',
    badge: 'bg-amber-500/25 text-amber-100 border-amber-400/30',
    btn: 'bg-white text-amber-950 hover:bg-amber-50 shadow-amber-950/20',
    accent: 'text-amber-200',
    dot: 'bg-amber-400',
    glow: 'rgba(180, 83, 9, 0.4)',
    label: 'کهربایی و دودی',
  },
  dusk: {
    bg: 'from-stone-800 via-amber-900 to-orange-900',
    border: 'border-stone-400/30',
    badge: 'bg-stone-500/25 text-stone-100 border-stone-400/30',
    btn: 'bg-white text-stone-950 hover:bg-stone-50 shadow-stone-950/20',
    accent: 'text-stone-200',
    dot: 'bg-amber-400',
    glow: 'rgba(68, 64, 60, 0.45)',
    label: 'دودی و کهربایی',
  },
}

export const DEFAULT_PLAN_BANNERS = {
  enabled: true,
  autoPlay: true,
  interval: 6500,
  slides: [
    {
      id: 'coach_mentorship',
      active: true,
      tag: 'مربیان رسمی و تخصصی',
      badge: 'برنامه اختصاصی',
      title: 'هدفت رو به مربی حرفه‌ای بسپار',
      subtitle: 'به جای آزمون و خطا، برنامه تمرینی و تغذیه اختصاصی و نظارت آنلاین از بهترین مربیان کشور دریافت کن.',
      ctaText: 'مشاهده لیست مربیان',
      ctaAction: 'route',
      ctaTarget: '/coaches',
      icon: 'dumbbell',
      grad: 'indigo',
    },
    {
      id: 'thirty_day_challenges',
      active: true,
      tag: 'چالش‌های فعال بیوپاد',
      badge: '۳۰ روز استمرار',
      title: 'چالش ۳۰ روزه تحول و انگیزه',
      subtitle: 'با چالش‌های ۳۰ روزه ورزشی عادت تمرین منظم بساز، روزشمار داشته باش و همراه جامعه ورزشکاران پیش برو.',
      ctaText: 'ورود به چالش‌های ۳۰ روزه',
      ctaAction: 'route',
      ctaTarget: '/thirty-day-challenges',
      icon: 'trophy',
      grad: 'amber',
    },
    {
      id: 'video_challenges',
      active: true,
      tag: 'چالش‌های ویدیویی بیوپاد',
      badge: 'آماده شروع',
      title: 'چالش‌های ویدیویی آماده‌ست',
      subtitle: 'همراه ویدیوهای آموزشی قدم‌به‌قدم تمرین کن؛ از فهرست کارت‌های آموزش ویدیویی، دوره متناسب با هدف و سطح خودت را انتخاب کن.',
      ctaText: 'مشاهده آموزش‌های ویدیویی',
      ctaAction: 'route',
      ctaTarget: '/video-courses',
      icon: 'video',
      grad: 'blue',
    },
    {
      id: 'starter_ready_plans',
      active: true,
      tag: 'بانک برنامه‌های استاندارد',
      badge: 'شروع سریع',
      title: 'برنامه‌های تمرینی آماده و منتخب',
      subtitle: 'برنامه نداری؟ از بین ده‌ها برنامه استاندارد بدنسازی، هایپرتروفی و فیتنس مناسب سطح خودت انتخاب کن.',
      ctaText: 'انتخاب از روتین‌های آماده',
      ctaAction: 'starter_plans',
      ctaTarget: '',
      icon: 'clipboard',
      grad: 'emerald',
    },
  ],
}

const clean = val => (typeof val === 'string' ? val.trim() : '')

// A placement may gate the whole block on who is looking — the diet page hides it for athletes who
// built no plan, a self-built plan, or a coach prescription. Placements that declare no audience
// keep none, so the slider never gates them.
const AUDIENCE_KEYS = ['noPlan', 'hasPlan', 'coachPrescribed']

function mergeAudience(stored, fallback) {
  const hasStored = stored && typeof stored === 'object'
  const hasFallback = fallback && typeof fallback === 'object'
  if (!hasStored && !hasFallback) return undefined
  const src = hasStored ? stored : {}
  const base = hasFallback ? fallback : {}
  const merged = {}
  for (const key of AUDIENCE_KEYS) {
    merged[key] = src[key] === undefined ? base[key] !== false : src[key] !== false
  }
  return merged
}

export function mergeBanners(defaults, stored) {
  const config = defaults || DEFAULT_PLAN_BANNERS
  if (!stored || typeof stored !== 'object') {
    return { ...config }
  }

  const rawSlides = Array.isArray(stored.slides) ? stored.slides : config.slides
  const defaultSlides = Array.isArray(config.slides) ? config.slides : []
  const slides = rawSlides.map((slide, idx) => {
    const s = slide || {}
    const slideId = clean(s.id) || `slide_${idx + 1}`
    const defaultMatch = defaultSlides.find(d => d && d.id && d.id === slideId)
    const gradKey = s.grad && BANNER_GRADIENTS[s.grad] ? s.grad : 'indigo'
    return {
      id: slideId,
      active: s.active !== false,
      tag: clean(s.tag),
      tagEn: clean(s.tagEn),
      badge: clean(s.badge),
      title: clean(s.title) || 'برنامه تمرینی بیوپاد',
      titleEn: clean(s.titleEn),
      subtitle: clean(s.subtitle) || '',
      subtitleEn: clean(s.subtitleEn),
      ctaText: clean(s.ctaText) || 'مشاهده بیشتر',
      ctaAction: ['route', 'starter_plans', 'external_url'].includes(s.ctaAction) ? s.ctaAction : 'route',
      ctaTarget: clean(s.ctaTarget),
      icon: clean(s.icon) || 'sparkles',
      grad: gradKey,
      image: clean(s.image) || clean(defaultMatch?.image),
    }
  })

  return {
    enabled: stored.enabled !== false,
    autoPlay: stored.autoPlay !== false,
    interval: Number(stored.interval) > 1000 ? Number(stored.interval) : 6500,
    audience: mergeAudience(stored.audience, config.audience),
    slides: slides.length > 0 ? slides : config.slides,
  }
}

export function mergePlanBanners(stored) {
  return mergeBanners(DEFAULT_PLAN_BANNERS, stored)
}
