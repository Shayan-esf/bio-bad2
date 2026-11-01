// Gym detail shape shared by the admin editor and the gym portal. Store-free.

// A new gym starts with the same two sessions the server seeds, so what the admin sees is
// what gets stored. Days stay empty until the admin picks them: no days means "not published".
export const DEFAULT_SESSIONS = [
  { id: 'men', title: 'سانس آقایان', time: '۱۴:۰۰ الی ۲۳:۰۰', gender: 'men', days: [], note: '', private: false },
  { id: 'women', title: 'سانس بانوان', time: '۰۸:۰۰ الی ۱۳:۳۰', gender: 'women', days: [], note: '', private: false },
]

export const DEFAULT_PEAK_HOURS = [
  { key: 'morning', slot: 'صبح', hours: '۰۶:۰۰ - ۱۰:۰۰', level: 'low', pct: 25, status: 'خلوت', tone: 'emerald' },
  { key: 'noon', slot: 'ظهر', hours: '۱۰:۰۰ - ۱۴:۰۰', level: 'medium', pct: 50, status: 'متوسط', tone: 'amber' },
  { key: 'afternoon', slot: 'عصر', hours: '۱۴:۰۰ - ۱۷:۰۰', level: 'low', pct: 40, status: 'مناسب', tone: 'emerald' },
  { key: 'evening', slot: 'غروب', hours: '۱۷:۰۰ - ۲۱:۰۰', level: 'peak', pct: 90, status: 'اوج شلوغی', tone: 'rose' },
  { key: 'night', slot: 'شب', hours: '۲۱:۰۰ - ۲۴:۰۰', level: 'low', pct: 35, status: 'خلوت', tone: 'emerald' },
]

const asInput = value => (value === undefined || value === null || value === '' || !Number.isFinite(Number(value)) ? '' : String(value))

const asNumber = value => {
  const raw = String(value ?? '').trim()
  if (!raw) return undefined
  const n = Number(raw)
  return Number.isFinite(n) ? n : undefined
}

const asDays = value => (Array.isArray(value)
  ? [...new Set(value.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
  : [])

export function detailFromGym(gym) {
  const sessions = Array.isArray(gym?.sessions) && gym.sessions.length
    ? gym.sessions
      .filter(s => s && typeof s === 'object')
      .map(s => ({
        id: s.id,
        title: s.title || s.label || '',
        time: s.time || (s.start && s.end ? `${s.start} - ${s.end}` : ''),
        gender: ['women', 'men', 'general'].includes(s.gender)
          ? s.gender
          : (/بانو|زن|خانم/.test(s.title || s.label || '') ? 'women' : /آقا|مرد/.test(s.title || s.label || '') ? 'men' : 'general'),
        days: asDays(s.days),
        note: s.note || '',
        private: Boolean(s.private || s.isPrivate),
      }))
    : DEFAULT_SESSIONS

  const defaultPlans = [
    {
      id: 'plan_monthly',
      title: 'شهریه ماهانه آزاد',
      durationDays: 30,
      sessionsCount: '۲۴',
      price: gym?.membershipFeeMonthly || 2200000,
      discountPct: '',
      badge: 'پرمخاطب',
      isVip: false,
      features: 'ورود با گیت هوشمند بیوپاد، کمد الکترونیکی در سانس، ثبت سوابق تمرینی',
    },
    {
      id: 'plan_vip',
      title: 'پکیج VIP و رزرو اختصاصی',
      durationDays: 30,
      sessionsCount: '۱۲',
      price: gym?.vipPackagePrice || 3500000,
      discountPct: '',
      badge: 'VIP طلایی',
      isVip: true,
      features: 'مربی رسمی مستقر در سالن، برنامه غذایی و مکمل اختصاصی، پایش هفتگی',
    },
  ]

  const plans = Array.isArray(gym?.plans) && gym.plans.length
    ? gym.plans.map(p => ({
        id: p.id || `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: p.title || p.name || '',
        durationDays: p.durationDays || p.duration || 30,
        sessionsCount: p.sessionsCount || p.sessions || '',
        price: p.price ?? '',
        discountPct: p.discountPct || p.discount || '',
        badge: p.badge || '',
        isVip: Boolean(p.isVip),
        features: Array.isArray(p.features) ? p.features.join('، ') : (p.features || ''),
      }))
    : defaultPlans

  return {
    membershipFeeMonthly: asInput(gym?.membershipFeeMonthly),
    vipPackagePrice: asInput(gym?.vipPackagePrice),
    rating: asInput(gym?.rating),
    currentAttendance: asInput(gym?.currentAttendance),
    coachCount: asInput(gym?.coachCount),
    activeClassesCount: asInput(gym?.activeClassesCount),
    sessions,
    plans,
    peakHours: Array.isArray(gym?.peakHours) && gym.peakHours.length
      ? gym.peakHours
      : DEFAULT_PEAK_HOURS,
    establishedYear: gym?.establishedYear || gym?.established || '',
    hallArea: gym?.hallArea || gym?.area || '',
    managerQuote: gym?.managerQuote || gym?.managerBio || '',
    closedOnWeekends: Boolean(gym?.closedOnWeekends),
    closedOnHolidays: Boolean(gym?.closedOnHolidays),
    hoursNote: gym?.hoursNote || '',
    privateBooking: Boolean(gym?.privateBooking || gym?.isPrivate || gym?.privateOnly),
    coaches: Array.isArray(gym?.coaches) ? gym.coaches.filter(Boolean).join('\n') : '',
    features: Array.isArray(gym?.features)
      ? gym.features
      : ['گیت هوشمند بیوپاد', 'استخر اختصاصی', 'پارکینگ اختصاصی', 'کافه سلامت'],
    contractServices: Array.isArray(gym?.contractServices)
      ? gym.contractServices
      : ['smart_gate', 'ai_workouts', 'coach_portal', 'telemetry', 'retention_crm'],
    promotions: Array.isArray(gym?.promotions) && gym.promotions.length
      ? gym.promotions
      : [
          { icon: 'tag', label: '۱۵٪ تخفیف شهریه ماه اول', sub: 'کد تخفیف اختصاصی اعضای بیوپاد', tone: 'text-amber-500', code: 'BIOPOD15' },
          { icon: 'sparkles', label: 'آنالیز بیومکانیک و پاسچر رایگان', sub: 'یک جلسه اسکن با هوش مصنوعی', tone: 'text-emerald-500', code: 'SCANFREE' },
          { icon: 'creditCard', label: 'صدور کارت دیجیتال بدون کارمزد', sub: 'تحویل آنی روی گوشی شما', tone: 'text-blue-500', code: 'CARDPASS' },
        ],
  }
}

export function detailPayload(detail = {}) {
  const sessions = (Array.isArray(detail.sessions) ? detail.sessions : [])
    .map(s => ({
      ...(s?.id ? { id: s.id } : {}),
      title: String(s?.title || '').trim(),
      time: String(s?.time || '').trim(),
      gender: ['women', 'men', 'general'].includes(s?.gender) ? s.gender : 'general',
      days: asDays(s?.days),
      note: String(s?.note || '').trim().slice(0, 120),
      private: Boolean(s?.private),
    }))
    .filter(s => s.title || s.time)
    .slice(0, 12)

  const coaches = String(detail.coaches || '')
    .split(/[\n،,]+/)
    .map(name => name.trim())
    .filter(Boolean)
    .slice(0, 20)

  const plans = (Array.isArray(detail.plans) ? detail.plans : [])
    .map(p => ({
      id: p.id || `p_${Date.now()}`,
      title: String(p.title || '').trim(),
      durationDays: asNumber(p.durationDays) || 30,
      sessionsCount: String(p.sessionsCount || '').trim(),
      price: asNumber(p.price) || 0,
      discountPct: String(p.discountPct || '').trim(),
      badge: String(p.badge || '').trim(),
      isVip: Boolean(p.isVip),
      features: String(p.features || '')
        .split(/[،,\n]+/)
        .map(f => f.trim())
        .filter(Boolean),
    }))
    .filter(p => p.title && p.price > 0)
    .slice(0, 10)

  return {
    membershipFeeMonthly: asNumber(detail.membershipFeeMonthly),
    vipPackagePrice: asNumber(detail.vipPackagePrice),
    rating: asNumber(detail.rating),
    currentAttendance: asNumber(detail.currentAttendance),
    coachCount: asNumber(detail.coachCount),
    activeClassesCount: asNumber(detail.activeClassesCount),
    sessions,
    plans,
    peakHours: (Array.isArray(detail.peakHours) ? detail.peakHours : DEFAULT_PEAK_HOURS)
      .map(p => ({
        slot: p.slot,
        hours: p.hours,
        level: p.level || 'low',
        pct: p.level === 'peak' ? 90 : p.level === 'medium' ? 55 : 30,
        status: p.level === 'peak' ? 'اوج شلوغی' : p.level === 'medium' ? 'متوسط' : 'خلوت',
        tone: p.level === 'peak' ? 'rose' : p.level === 'medium' ? 'amber' : 'emerald',
      })),
    establishedYear: String(detail.establishedYear || '').trim(),
    hallArea: asNumber(detail.hallArea) || undefined,
    managerQuote: String(detail.managerQuote || '').trim().slice(0, 250),
    closedOnWeekends: Boolean(detail.closedOnWeekends),
    closedOnHolidays: Boolean(detail.closedOnHolidays),
    hoursNote: String(detail.hoursNote || '').trim().slice(0, 200),
    privateBooking: Boolean(detail.privateBooking),
    coaches,
    features: Array.isArray(detail.features)
      ? detail.features.map(f => String(f).trim()).filter(Boolean)
      : undefined,
    contractServices: Array.isArray(detail.contractServices)
      ? detail.contractServices
      : undefined,
    promotions: Array.isArray(detail.promotions)
      ? detail.promotions
          .map(pr => ({
            icon: pr.icon || 'tag',
            label: String(pr.label || '').trim(),
            sub: String(pr.sub || '').trim(),
            tone: pr.tone || 'text-amber-500',
            code: String(pr.code || '').trim(),
          }))
          .filter(pr => pr.label)
      : undefined,
  }
}
