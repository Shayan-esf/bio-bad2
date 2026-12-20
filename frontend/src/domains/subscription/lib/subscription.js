import { t } from '@shared/lib/i18n/i18n-core.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const PLAN_TIERS = {
  basic: {
    id: 'basic',
    titleFa: 'پایه',
    titleEn: 'Basic',
    taglineFa: 'ثبت تمرین و رکوردهای ورزشی — برای همیشه رایگان',
    taglineEn: 'Daily tracking and workout logging — free forever',
    descriptionFa: 'امکانات پایه برای شروع مسیر تندرستی بدون هزینه',
    descriptionEn: 'Core essentials to start your fitness journey',
    monthlyPrice: 0,
    halfYearPrice: 0,
    color: '#64748b',
    badgeFa: 'رایگان',
    badgeEn: 'Free',
    features: [
      { textFa: 'ثبت نامحدود تمرین‌ها، ست‌ها، وزنه‌ها و RPE', textEn: 'Unlimited workouts & exercise logs', included: true },
      { textFa: 'دسترسی کامل به کاتالوگ و ویدیوی حرکات', textEn: 'Full exercise catalog & video guides', included: true },
      { textFa: 'پایش پایه وزن، آب، یادداشت‌ها و گام‌شمار', textEn: 'Water, weight, daily notes & steps tracking', included: true },
      { textFa: 'لاگ دستی کالری و رژیم غذایی روزانه', textEn: 'Manual calorie & daily meals logging', included: true },
      { textFa: 'همگام‌سازی چند دستگاهی و ذخیره ابری', textEn: 'Multi-device cloud sync & backup', included: true },
      { textFa: 'دسترسی به صفحه سلامت و اتصال دستبند هوشمند', textEn: 'Health dashboard & smartwatch sync', included: false },
      { textFa: 'برنامه اختصاصی و مشاوره با مربی واقعی', textEn: 'Dedicated human coach & custom plan', included: false },
    ],
  },
  plus: {
    id: 'plus',
    titleFa: 'پلاس',
    titleEn: 'Plus',
    taglineFa: 'اتصال به گجت‌های پوشیدنی و پایش جامع سلامت فردی',
    taglineEn: 'Wearables sync & comprehensive health monitoring',
    descriptionFa: 'دسترسی به صفحه سلامت، اتصال ساعت هوشمند، اسکن بارکد و دستیار هوش مصنوعی',
    descriptionEn: 'Health dashboard, smartwatch sync, barcode scan & AI Coach',
    monthlyPrice: 99000,
    halfYearPrice: 475200, // 79,200 * 6 (20% discount on 99,000 * 6 = 594,000)
    color: '#0284c7',
    badgeFa: 'محبوب‌ترین',
    badgeEn: 'Most Popular',
    isPopular: true,
    features: [
      { textFa: 'تمام امکانات پلن پایه', textEn: 'All Basic plan features', included: true },
      { textFa: 'دسترسی کامل به صفحه سلامت و اتصال به ساعت/دستبند', textEn: 'Full Health dashboard & smartwatch sync', included: true },
      { textFa: 'پایش ضربان قلب زنده، نبض استراحت و بدهی خواب', textEn: 'Heart rate, resting BPM & sleep debt analytics', included: true },
      { textFa: 'اسکن بارکد مواد غذایی و آنالیز متابولیسم TDEE', textEn: 'Barcode scan & adaptive TDEE nutrition analytics', included: true },
      { textFa: 'پایش پنجره خواب و کات‌آف کافئین اختصاصی', textEn: 'Caffeine cutoff window & sleep impact tracker', included: true },
      { textFa: 'دستیار هوش مصنوعی با سهمیه ماهانه (۵۰ پیام)', textEn: 'AI Coach with monthly quota (50 msgs)', included: true },
      { textFa: 'خروجی گزارش جامع PDF پزشک و مربی', textEn: 'Full health & progress PDF report export', included: true },
      { textFa: 'برنامه اختصاصی مربی و چالش‌های ۳۰ روزه VIP', textEn: 'Personal human coach & VIP 30-day challenges', included: false },
    ],
  },
  premium: {
    id: 'premium',
    titleFa: 'پریمیوم',
    titleEn: 'Premium',
    taglineFa: 'نهایت تحول با برنامه مربی واقعی، هوش مصنوعی زنده و چالش‌های VIP',
    taglineEn: 'Elite coaching with human trainer, live AI & VIP challenges',
    descriptionFa: 'برنامه و مشاوره مربی اختصاصی، چالش‌های ۳۰ روزه، هوش مصنوعی نامحدود و تله‌متری بالینی',
    descriptionEn: 'Dedicated human coach, 30-day challenges, unlimited AI & clinical telemetry',
    monthlyPrice: 189000,
    halfYearPrice: 907200, // 151,200 * 6 (20% discount on 189,000 * 6 = 1,134,000)
    color: '#8b5cf6',
    badgeFa: 'کامل‌ترین',
    badgeEn: 'Complete',
    features: [
      { textFa: 'تمام امکانات پلن پلاس', textEn: 'All Plus plan features', included: true },
      { textFa: 'برنامه تمرین و رژیم اختصاصی + مشاوره ماهانه با مربی واقعی', textEn: 'Custom workout & diet plan + human coach consultation', included: true },
      { textFa: 'دسترسی کامل به چالش‌های ۳۰ روزه اختصاصی (VIP Challenges)', textEn: 'Exclusive VIP 30-day challenges & prestige badges', included: true },
      { textFa: 'دستیار هوش مصنوعی نامحدود + مربی بینایی ماشین (Vision Coach)', textEn: 'Unlimited AI Coach + Computer Vision form analysis', included: true },
      { textFa: 'تحلیل پیشرفته HRV، اکسیژن خون (SpO2) و استیج‌های خواب', textEn: 'Advanced HRV, SpO2 & deep/REM sleep stages', included: true },
      { textFa: 'باتری آمادگی عصبی (CNS) و هشدارهای پیشگیری از بیش‌تمرینی', textEn: 'CNS readiness battery & overtraining alert engine', included: true },
      { textFa: 'هم‌قدم سلامت (اشتراک وضعیت با ۵ عضو خانواده یا دوستان)', textEn: 'Up to 5 health companions (Family/Friends sharing)', included: true },
      { textFa: 'موتور تداخل مکمل‌ها، خروجی داده‌ها و پشتیبانی VIP', textEn: 'Supplement interaction alerts & VIP priority support', included: true },
    ],
  },
}

export const BILLING_CYCLES = {
  monthly: {
    id: 'monthly',
    months: 1,
    titleFa: 'ماهانه',
    titleEn: 'Monthly',
    discountPct: 0,
  },
  halfYear: {
    id: 'halfYear',
    months: 6,
    titleFa: 'شش‌ماهه',
    titleEn: '6 Months',
    discountPct: 20,
    badgeFa: '۲۰٪ تخفیف',
    badgeEn: '20% OFF',
  },
}

export const KNOWN_COUPONS = {
  BIOPAD20: { code: 'BIOPAD20', discountPct: 20, description: 'کد تخفیف ۲۰٪ ویژه همراهان بیوپاد' },
  NEWSPORT: { code: 'NEWSPORT', discountPct: 30, description: 'کد تخفیف ۳۰٪ جشنواره ورزشی' },
  VIP50: { code: 'VIP50', discountPct: 50, description: 'کد تخفیف ۵۰٪ عضویت ویژه' },
}

export const DEFAULT_PLAN_TIERS = { ...PLAN_TIERS }

/**
 * Get active plan tiers (merged from admin configuration or store)
 */
export function getActivePlanTiers(S) {
  if (S?.subscriptionPlansConfig?.tiers && Object.keys(S.subscriptionPlansConfig.tiers).length > 0) {
    return S.subscriptionPlansConfig.tiers
  }
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('biopod_admin_plan_tiers')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          return parsed
        }
      }
    } catch {}
  }
  return PLAN_TIERS
}

/**
 * Get active discount coupons
 */
export function getActiveCoupons(S) {
  if (S?.subscriptionPlansConfig?.coupons && Object.keys(S.subscriptionPlansConfig.coupons).length > 0) {
    return S.subscriptionPlansConfig.coupons
  }
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('biopod_admin_coupons')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          return parsed
        }
      }
    } catch {}
  }
  return KNOWN_COUPONS
}

/**
 * Get active module tier assignments (merged from admin configuration or store)
 */
export function getActiveModuleTiers(S) {
  if (S?.subscriptionPlansConfig?.moduleTiers && Object.keys(S.subscriptionPlansConfig.moduleTiers).length > 0) {
    return S.subscriptionPlansConfig.moduleTiers
  }
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem('biopod_admin_module_tiers')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
          return parsed
        }
      }
    } catch {}
  }
  return null
}

/**
 * Save admin subscription configuration to store and localStorage
 */
export function saveAdminSubscriptionConfig(update, { tiers, coupons, moduleTiers }) {
  if (typeof window !== 'undefined') {
    try {
      if (tiers) localStorage.setItem('biopod_admin_plan_tiers', JSON.stringify(tiers))
      if (coupons) localStorage.setItem('biopod_admin_coupons', JSON.stringify(coupons))
      if (moduleTiers) localStorage.setItem('biopod_admin_module_tiers', JSON.stringify(moduleTiers))
    } catch {}
  }
  if (update) {
    update(draft => {
      if (!draft.subscriptionPlansConfig) draft.subscriptionPlansConfig = {}
      if (tiers) draft.subscriptionPlansConfig.tiers = tiers
      if (coupons) draft.subscriptionPlansConfig.coupons = coupons
      if (moduleTiers) draft.subscriptionPlansConfig.moduleTiers = moduleTiers
    })
  }
}

/**
 * Reset admin subscription configuration to system defaults
 */
export function resetAdminSubscriptionConfig(update) {
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('biopod_admin_plan_tiers')
      localStorage.removeItem('biopod_admin_coupons')
      localStorage.removeItem('biopod_admin_module_tiers')
    } catch {}
  }
  if (update) {
    update(draft => {
      delete draft.subscriptionPlansConfig
    })
  }
}

/**
 * Format currency in Toman with Persian or English numerals
 */
export function formatToman(amount, isFa = true) {
  if (amount == null) return ''
  const num = Number(amount) || 0
  if (num === 0) return t("Free")

  const formatted = num.toLocaleString('en-US')
  if (isFa) {
    // Persian thousands separator, not the Latin comma: ۹۹٬۰۰۰
    return `${toPersianDigits(formatted).replace(/,/g, '٬')} تومان`
  }
  return `${formatted} Toman`
}

/**
 * Calculate pricing and monthly equivalent for any tier and cycle
 */
export function calcPlanPrice(tierId, cycleId = 'halfYear', couponCode = null, customTiers = null) {
  const tiers = customTiers || PLAN_TIERS
  const tier = tiers[tierId] || tiers.basic || PLAN_TIERS.basic
  const cycle = BILLING_CYCLES[cycleId] || BILLING_CYCLES.halfYear

  if (tier.id === 'basic' || tier.monthlyPrice === 0) {
    return {
      total: 0,
      monthlyEquivalent: 0,
      discountPct: 0,
      originalTotal: 0,
      savings: 0,
    }
  }

  const rawTotal = cycle.id === 'halfYear'
    ? (tier.halfYearPrice || Math.round(tier.monthlyPrice * cycle.months * 0.8))
    : tier.monthlyPrice * cycle.months
  const originalMonthly = tier.monthlyPrice
  const originalTotal = originalMonthly * cycle.months
  let total = rawTotal

  let couponDiscountPct = 0
  if (couponCode && KNOWN_COUPONS[couponCode.trim().toUpperCase()]) {
    couponDiscountPct = KNOWN_COUPONS[couponCode.trim().toUpperCase()].discountPct
    total = Math.round(total * (1 - couponDiscountPct / 100))
  }

  const monthlyEquivalent = Math.round(total / cycle.months)
  const savings = Math.max(0, originalTotal - total)
  const totalDiscountPct = originalTotal > 0 ? Math.round((savings / originalTotal) * 100) : 0

  return {
    total,
    monthlyEquivalent,
    discountPct: totalDiscountPct,
    originalTotal,
    savings,
    couponDiscountPct,
  }
}

/**
 * Default subscription state for user store (Free Basic plan by default)
 */
export const DEFAULT_SUBSCRIPTION = {
  tier: 'basic',
  cycle: 'monthly',
  autoRenew: false,
  daysLeft: null,
  periodDays: null,
  isTrial: false,
  trialGrantedAt: null,
  profileBonusClaimed: false,
  welcomeModalSeen: false,
  renewalDate: null,
  renewalDateISO: null,
  invoices: [],
}

/**
 * Grants 10-day welcome trial for new users
 */
export function grantWelcomeTrial(subscription = {}, profile = {}) {
  const sub = { ...(subscription || DEFAULT_SUBSCRIPTION) }
  const now = Date.now()

  if (!sub.trialGrantedAt && (!sub.tier || sub.tier === 'basic' || sub.isTrial)) {
    sub.tier = 'plus'
    sub.isTrial = true
    sub.daysLeft = 10
    sub.periodDays = 10
    sub.trialGrantedAt = now
    sub.profileBonusClaimed = false

    if (profile && !profile.firstLoginAt) {
      profile.firstLoginAt = now
    }

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('biopod_trial_granted', 'true')
        if (!localStorage.getItem('biopod_first_login_at')) {
          localStorage.setItem('biopod_first_login_at', String(now))
        }
      } catch {}
    }
  }

  return sub
}

/**
 * Grants +20 bonus days upon profile questionnaire completion (total 30 days)
 */
export function grantProfileBonus(subscription = {}) {
  const sub = { ...(subscription || DEFAULT_SUBSCRIPTION) }

  if (!sub.profileBonusClaimed) {
    sub.profileBonusClaimed = true
    sub.tier = 'plus'
    sub.isTrial = true
    sub.daysLeft = Math.max(30, (Number(sub.daysLeft) || 10) + 20)
    sub.periodDays = 30

    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('biopod_profile_bonus_claimed', 'true')
      } catch {}
    }
    return { granted: true, daysLeft: sub.daysLeft, sub }
  }

  return { granted: false, daysLeft: sub.daysLeft, sub }
}

/**
 * Milliseconds since the account was made. `account.created` is the server's stamp (ISO string,
 * or epoch ms) and is the answer whenever it is there; a record from before that stamp existed
 * falls back to the first-login time this app remembers for it. null when neither is known —
 * a guest, or an account this device has never seen sign in.
 */
export function accountAgeMs(account = null, profile = {}) {
  const candidates = [account?.created, profile?.firstLoginAt]
  if (typeof window !== 'undefined') {
    try { candidates.push(Number(localStorage.getItem('biopod_first_login_at'))) } catch {}
  }
  for (const raw of candidates) {
    if (raw == null) continue
    const made = typeof raw === 'number' ? raw : Date.parse(raw)
    if (Number.isFinite(made)) return Math.max(0, Date.now() - made)
  }
  return null
}

/**
 * A profile that registered less than `days` ago. Used to keep announcements (the changelog
 * popup) off someone still finding their way around the app.
 */
export function isNewAccountWithinDays(account = null, profile = {}, days = 7) {
  const age = accountAgeMs(account, profile)
  return age !== null && age < days * 24 * 60 * 60 * 1000
}

/**
 * Normalizes subscription state and cleanses legacy mock/trial gift data
 */
export function effectiveSubscription(sub) {
  // Give local Vite development the full, non-expiring plan so premium flows can be
  // exercised without changing persisted account data or affecting production builds.
  const hostname = typeof window !== 'undefined' ? window.location?.hostname : ''
  const localHost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1' || hostname.endsWith('.localhost')
  if (import.meta.env?.DEV === true && localHost && !window.IS_REACT_ACT_ENVIRONMENT) {
    return {
      ...(sub && typeof sub === 'object' ? sub : DEFAULT_SUBSCRIPTION),
      tier: 'premium',
      isTrial: false,
      daysLeft: null,
      periodDays: null,
      autoRenew: true,
      renewalDate: null,
      renewalDateISO: null,
    }
  }
  if (!sub || typeof sub !== 'object') return { ...DEFAULT_SUBSCRIPTION }
  // Cleanse legacy hardcoded mock invoice or demo trial
  if (
    sub.tier === 'plus' &&
    (sub.isTrial || sub.daysLeft === 38) &&
    sub.invoices?.some(inv => inv.id === 'inv_1042')
  ) {
    return { ...DEFAULT_SUBSCRIPTION }
  }
  return sub
}

/**
 * Whether a subscription has Plus or Pro/Premium access.
 */
export function hasPlusOrProSubscription(sub) {
  const current = effectiveSubscription(sub)
  return current.tier === 'plus' || current.tier === 'premium' || current.tier === 'pro'
}
