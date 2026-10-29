import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const PLAN_TIERS = {
  basic: {
    id: 'basic',
    titleFa: 'پایه',
    titleEn: 'Basic',
    taglineFa: 'پایش روزانه و ثبت تمرین‌ها — برای همیشه رایگان',
    taglineEn: 'Daily tracking and workout logging — free forever',
    descriptionFa: 'امکانات پایه برای شروع مسیر تندرستی بدون هزینه',
    descriptionEn: 'Core essentials to start your fitness journey',
    monthlyPrice: 0,
    halfYearPrice: 0,
    color: '#64748b',
    badgeFa: 'رایگان',
    badgeEn: 'Free',
    features: [
      { textFa: 'ثبت بدون محدودیت تمرین‌ها و رکوردها', textEn: 'Unlimited workouts & exercise logs', included: true },
      { textFa: 'پایش کافئین، آب، وزن و اندازه‌گیری‌ها', textEn: 'Caffeine, water, weight & body measurements', included: true },
      { textFa: 'همگام‌سازی چند دستگاهی و ذخیره ابری', textEn: 'Multi-device cloud sync & backup', included: true },
      { textFa: 'دستیار هوشمند و تحلیل رژیم غذایی', textEn: 'AI Coach & smart nutrition scanning', included: false },
      { textFa: 'گزارش‌های پیشرفته تندرستی و خروجی PDF', textEn: 'Advanced health analytics & PDF export', included: false },
      { textFa: 'هشدارهای تخصصی آمادگی و بازیابی خواب', textEn: 'Readiness & sleep architecture alerts', included: false },
      { textFa: 'پشتیبانی VIP و اولویت اختصاصی', textEn: 'VIP priority support', included: false },
    ],
  },
  plus: {
    id: 'plus',
    titleFa: 'پلاس',
    titleEn: 'Plus',
    taglineFa: 'محبوب‌ترین پلن برای ورزشکاران جدی',
    taglineEn: 'Most popular plan for serious fitness enthusiasts',
    descriptionFa: 'دستیار هوش مصنوعی، تحلیل هوشمند عضلات و پیش‌بینی خستگی',
    descriptionEn: 'AI Coach, muscle balance intelligence & recovery tracking',
    monthlyPrice: 99000,
    halfYearPrice: 475200, // 79,200 * 6 (20% discount on 99,000 * 6 = 594,000)
    color: '#0284c7',
    badgeFa: 'محبوب‌ترین',
    badgeEn: 'Most Popular',
    isPopular: true,
    features: [
      { textFa: 'تمام امکانات پلن پایه', textEn: 'All Basic plan features', included: true },
      { textFa: 'تحلیل هوشمند توازن عضلانی و پیشنهاد حرکات', textEn: 'Smart structural balance & exercise recommendations', included: true },
      { textFa: 'اسکن بارکد و دستیار هوشمند تغذیه', textEn: 'Barcode scan & smart nutrition logging', included: true },
      { textFa: 'خروجی گزارش جامع PDF پزشک و مربی', textEn: 'Full health & progress PDF report export', included: true },
      { textFa: 'پایش پنجره خواب و کات‌آف کافئین اختصاصی', textEn: 'Custom caffeine half-life & sleep window tracking', included: true },
      { textFa: 'تحلیل پیشرفته ضربان و بازیابی ورزشی', textEn: 'Advanced cardio & HRV recovery analysis', included: false },
      { textFa: 'پشتیبانی اولویت‌دار و پاسخگویی ۲۴ ساعته', textEn: 'Priority 24/7 dedicated support', included: false },
    ],
  },
  premium: {
    id: 'premium',
    titleFa: 'پریمیوم',
    titleEn: 'Premium',
    taglineFa: 'بالاترین سطح تندرستی و همراهی هوشمند',
    taglineEn: 'Ultimate health intelligence & elite coaching',
    descriptionFa: 'همه امکانات بیوپاد، هم‌قدم‌های سلامت و پشتیبانی VIP اختصاصی',
    descriptionEn: 'Every BioPad feature, health companions & direct VIP assistance',
    monthlyPrice: 189000,
    halfYearPrice: 907200, // 151,200 * 6 (20% discount on 189,000 * 6 = 1,134,000)
    color: '#8b5cf6',
    badgeFa: 'کامل‌ترین',
    badgeEn: 'Complete',
    features: [
      { textFa: 'تمام امکانات پلن پلاس', textEn: 'All Plus plan features', included: true },
      { textFa: 'تا ۵ هم‌قدم سلامت (اشتراک با خانواده و دوستان)', textEn: 'Up to 5 health companions (Family/Friends sharing)', included: true },
      { textFa: 'هشدارهای زودهنگام افت آمادگی جسمانی و بیش‌تمرینی', textEn: 'Early overtraining & CNS fatigue alerts', included: true },
      { textFa: 'برنامه‌ریزی فوق‌پیشرفته بر پایه الگوریتم‌های RPE/RIR', textEn: 'Elite autoregulated programming with RPE/RIR', included: true },
      { textFa: 'خروجی بی‌نهایت داده‌ها و بک‌آپ رمزنگاری‌شده', textEn: 'Unlimited data export & encrypted cloud backup', included: true },
      { textFa: 'ارتباط مستقیم با کارشناسان تندرستی و پشتیبانی VIP', textEn: 'Direct health coach access & VIP hotline', included: true },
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
 * Save admin subscription configuration to store and localStorage
 */
export function saveAdminSubscriptionConfig(update, { tiers, coupons }) {
  if (typeof window !== 'undefined') {
    try {
      if (tiers) localStorage.setItem('biopod_admin_plan_tiers', JSON.stringify(tiers))
      if (coupons) localStorage.setItem('biopod_admin_coupons', JSON.stringify(coupons))
    } catch {}
  }
  if (update) {
    update(draft => {
      if (!draft.subscriptionPlansConfig) draft.subscriptionPlansConfig = {}
      if (tiers) draft.subscriptionPlansConfig.tiers = tiers
      if (coupons) draft.subscriptionPlansConfig.coupons = coupons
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
  if (num === 0) return isFa ? 'رایگان' : 'Free'

  const formatted = num.toLocaleString('en-US')
  if (isFa) {
    return `${toPersianDigits(formatted)} تومان`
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
