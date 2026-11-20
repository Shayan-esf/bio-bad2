// Coach panel package, subscription, and pricing model & utilities.

export const DEFAULT_COACH_PACKAGE_CONFIG = {
  festival: {
    active: true,
    discountPct: 20,
    endDate: '1405/12/29',
    title: 'جشنوارهٔ ۲۰٪ تخفیف',
  },
  pricing: {
    sendWorkoutDiet: {
      base: 99000,
      festival: 79200,
      label: 'برنامهٔ تمرینی یا غذایی',
    },
    sendSupplementQuiz: {
      base: 49000,
      festival: 39200,
      label: 'برنامهٔ مکمل یا پرسشنامه',
    },
    proMonthly: {
      base: 199000,
      festival: 159200,
      label: 'اشتراک PRO ماهانه',
    },
    proHalfYear: {
      baseMonthly: 166500,
      festivalMonthly: 133200,
      totalBase: 999000,
      totalFestival: 799200,
      label: 'اشتراک PRO ۶ ماهه',
    },
  },
  proQuota: {
    discountPct: 50,
    workoutPlans: 6,
    dietPlans: 2,
    supplementPlans: 2,
    questionnaires: 10,
  },
  freeQuota: {
    trainees: 10,
  },
  planBullets: {
    free: [
      'ساخت و ویرایش پیشنویس رایگان',
      'PDF پیشنویس رایگان',
      'ویرایش رایگان تا ۳۰ روز بعد از ارسال',
    ],
    pro: [
      'شاگرد نامحدود بدون سقف',
      'یک جلسه آموزش آنلاین راهاندازی پنل',
      'دسترسی به تمام فیچرهای پریمیوم',
      'بازگشت بدون ریسک به پلن رایگان',
    ],
  },
  packageFeatures: {
    free: ['workout_bank', 'diet_bank', 'supplement_bank'],
    pro: [
      'shop',
      'workout_bank',
      'diet_bank',
      'supplement_bank',
      'bundles_compare',
      'challenge_studio',
      'video_studio',
      'solar',
      'gym',
    ],
  },
}

export const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

/**
 * Recursively fills a (possibly partial) saved config with the shipped defaults. Arrays are
 * replaced wholesale so an admin who clears a list keeps it cleared.
 */
function mergeDeep(base, override) {
  if (Array.isArray(base) || Array.isArray(override)) {
    return Array.isArray(override) ? override : base
  }
  if (base && typeof base === 'object') {
    const out = { ...base }
    const src = override && typeof override === 'object' ? override : {}
    for (const key of Object.keys(src)) {
      out[key] = key in base ? mergeDeep(base[key], src[key]) : src[key]
    }
    return out
  }
  return override === undefined ? base : override
}

/**
 * A complete, usable package config: the saved value layered over the shipped defaults, so a
 * store holding an older config still exposes every editable field (and never trips the editors).
 */
export function resolveCoachPackageConfig(partial) {
  return mergeDeep(DEFAULT_COACH_PACKAGE_CONFIG, partial)
}

/**
 * Checks if coach has an active PRO subscription.
 */
export function isCoachPro(coach) {
  if (!coach) return false
  const sub = coach.subscription
  if (!sub || sub.tier !== 'pro') return false
  if (!sub.expiresAt) return true
  return new Date(sub.expiresAt).getTime() > Date.now()
}

/**
 * Returns current tier id for coach: 'pro' | 'pay_per_send'
 */
export function getCoachTier(coach) {
  return isCoachPro(coach) ? 'pro' : 'pay_per_send'
}

/**
 * Max trainees a free (pay-per-send) coach may keep. The PRO tier is uncapped.
 */
export function getFreeTraineeCap(config = DEFAULT_COACH_PACKAGE_CONFIG) {
  const fallback = DEFAULT_COACH_PACKAGE_CONFIG.freeQuota.trainees
  const cap = Number(config?.freeQuota?.trainees ?? fallback)
  return Number.isFinite(cap) && cap >= 0 ? cap : fallback
}

/**
 * True once a free coach has reached the trainee cap. PRO coaches are never capped.
 */
export function isTraineeCapReached(coach, currentCount, config = DEFAULT_COACH_PACKAGE_CONFIG) {
  if (isCoachPro(coach)) return false
  return Number(currentCount) >= getFreeTraineeCap(config)
}

/**
 * Checks if a specific feature is enabled for the coach based on their package tier
 * and any explicit personal overrides.
 */
export function isPackageFeatureAllowed(coach, featureId, config = DEFAULT_COACH_PACKAGE_CONFIG) {
  // Personal overrides in coach.features always win if explicitly defined
  if (coach?.features && typeof coach.features[featureId] === 'boolean') {
    return coach.features[featureId]
  }
  // Solar historical flag
  if (featureId === 'solar' && coach?.solarEnabled !== undefined) {
    return Boolean(coach.solarEnabled)
  }

  const rawTier = getCoachTier(coach)
  const tier = rawTier === 'pay_per_send' ? 'free' : rawTier
  const allowedInTier =
    config?.packageFeatures?.[tier] ||
    config?.packageFeatures?.[rawTier] ||
    DEFAULT_COACH_PACKAGE_CONFIG.packageFeatures[tier] ||
    DEFAULT_COACH_PACKAGE_CONFIG.packageFeatures[rawTier] ||
    []
  return allowedInTier.includes(featureId)
}

/**
 * Checks if a plan or questionnaire send is within the 30-day free edit grace window.
 */
export function isWithinFreeEditWindow(lastSentAt) {
  if (!lastSentAt) return false
  const time = new Date(lastSentAt).getTime()
  if (Number.isNaN(time)) return false
  return Date.now() - time <= THIRTY_DAYS_MS
}

/**
 * Days remaining in 30-day edit window
 */
export function getFreeEditDaysRemaining(lastSentAt) {
  if (!lastSentAt) return 0
  const time = new Date(lastSentAt).getTime()
  if (Number.isNaN(time)) return 0
  const diff = THIRTY_DAYS_MS - (Date.now() - time)
  return Math.max(0, Math.ceil(diff / (24 * 60 * 60 * 1000)))
}

/**
 * Checks if the plan or questionnaire is inherently free (e.g. unedited FitAdmin full-body or physical assessment).
 */
export function isFreePlanOrQuiz(titleOrId = '') {
  const clean = String(titleOrId || '').trim().toLowerCase()
  return (
    clean.includes('ارزیابی بدنی') ||
    clean.includes('تمام‌بدنِ عمومی') ||
    clean.includes('تمام بدن عمومی') ||
    clean.includes('fitadmin_fullbody') ||
    clean.includes('physical_assessment')
  )
}

/**
 * Calculates send pricing breakdown for a plan/questionnaire.
 */
export function calculateSendCost({
  sendType = 'workout', // 'workout' | 'diet' | 'supplement' | 'questionnaire'
  coach,
  isFreeItem = false,
  isWithinEditWindow = false,
  config = DEFAULT_COACH_PACKAGE_CONFIG,
}) {
  if (isFreeItem) {
    return {
      price: 0,
      originalPrice: 0,
      isFree: true,
      reason: 'برنامه یا پرسشنامه عمومی رایگان فیت‌ادمین',
      usedQuota: false,
    }
  }

  if (isWithinEditWindow) {
    return {
      price: 0,
      originalPrice: 0,
      isFree: true,
      reason: 'ویرایش رایگان در بازهٔ ۳۰ روزه از ارسال قبلی',
      usedQuota: false,
    }
  }

  const isWorkoutOrDiet = sendType === 'workout' || sendType === 'diet'
  const pricingRule = isWorkoutOrDiet
    ? config.pricing?.sendWorkoutDiet || DEFAULT_COACH_PACKAGE_CONFIG.pricing.sendWorkoutDiet
    : config.pricing?.sendSupplementQuiz || DEFAULT_COACH_PACKAGE_CONFIG.pricing.sendSupplementQuiz

  const basePrice = pricingRule.base
  const festivalPrice = pricingRule.festival

  const pro = isCoachPro(coach)
  const quotaMap = coach?.subscription?.quota || {}

  let quotaKey = 'workoutPlans'
  if (sendType === 'diet') quotaKey = 'dietPlans'
  else if (sendType === 'supplement') quotaKey = 'supplementPlans'
  else if (sendType === 'questionnaire') quotaKey = 'questionnaires'

  const quotaRecord = quotaMap[quotaKey] || { used: 0, max: config.proQuota?.[quotaKey] || 0 }
  const hasRemainingQuota = pro && quotaRecord.used < quotaRecord.max

  if (hasRemainingQuota) {
    const discountPct = config.proQuota?.discountPct || 50
    const finalPrice = Math.round(festivalPrice * (1 - discountPct / 100))
    return {
      price: finalPrice,
      originalPrice: festivalPrice,
      basePrice,
      isFree: false,
      reason: `تخفیف ۵۰٪ اشتراک PRO (سهمیه باقیمانده: ${quotaRecord.max - quotaRecord.used} از ${quotaRecord.max})`,
      usedQuota: true,
      quotaKey,
      quotaRemaining: quotaRecord.max - quotaRecord.used,
    }
  }

  return {
    price: festivalPrice,
    originalPrice: basePrice,
    basePrice,
    isFree: false,
    reason: pro
      ? 'سهمیه تخفیف ۵۰٪ ماهانه مصرف شده (محاسبه با قیمت جشنواره)'
      : 'قیمت مصوب جشنواره ۲۰٪ بیوپاد',
    usedQuota: false,
  }
}
