import { isoOf, toPersianDigits } from '@shared/lib/i18n/format.js'
import { addGlp1Injection, initialGlp1State } from './glp1-store.js'

export const GLP1_USAGE_STATUS_OPTIONS = [
  { id: 'active', label: 'آره، الان مصرف می‌کنم' },
  { id: 'starting', label: 'می‌خوام شروع کنم' },
  { id: 'not_using', label: 'نه، مصرف نمی‌کنم' },
]

export const GLP1_ONBOARDING_DRUGS = [
  {
    id: 'spartina',
    label: 'اسپارتینا',
    subtitle: 'تزریق هفتگی',
    drugId: 'tirzepatide',
    brandName: 'Spartina',
    frequency: 'weekly',
    route: 'injection',
    dosesMg: [2.5, 5, 7.5, 10, 12.5, 15],
  },
  {
    id: 'zikorpa',
    label: 'زیکورپا',
    subtitle: 'تزریق هفتگی',
    drugId: 'tirzepatide',
    brandName: 'Zikorpa',
    frequency: 'weekly',
    route: 'injection',
    dosesMg: [2.5, 5, 7.5, 10, 12.5, 15],
  },
  {
    id: 'mounjaro',
    label: 'مانجارو',
    subtitle: 'تزریق هفتگی',
    drugId: 'tirzepatide',
    brandName: 'Mounjaro',
    frequency: 'weekly',
    route: 'injection',
    dosesMg: [2.5, 5, 7.5, 10, 12.5, 15],
  },
  {
    id: 'zepbound',
    label: 'زپ‌باند',
    subtitle: 'تزریق هفتگی',
    drugId: 'tirzepatide',
    brandName: 'Zepbound',
    frequency: 'weekly',
    route: 'injection',
    dosesMg: [2.5, 5, 7.5, 10, 12.5, 15],
  },
  {
    id: 'ozempic',
    label: 'اوزمپیک',
    subtitle: 'تزریق هفتگی',
    drugId: 'semaglutide',
    brandName: 'Ozempic',
    frequency: 'weekly',
    route: 'injection',
    dosesMg: [0.25, 0.5, 1, 2],
  },
  {
    id: 'wegovy',
    label: 'وگووی',
    subtitle: 'تزریق هفتگی',
    drugId: 'semaglutide',
    brandName: 'Wegovy',
    frequency: 'weekly',
    route: 'injection',
    dosesMg: [0.25, 0.5, 1, 1.7, 2.4],
  },
  {
    id: 'trulicity',
    label: 'ترولیسیتی',
    subtitle: 'تزریق هفتگی',
    drugId: 'custom',
    brandName: 'Trulicity',
    frequency: 'weekly',
    route: 'injection',
    dosesMg: [0.75, 1.5, 3, 4.5],
  },
  {
    id: 'saxenda',
    label: 'ساکسندا',
    subtitle: 'تزریق روزانه',
    drugId: 'liraglutide',
    brandName: 'Saxenda',
    frequency: 'daily',
    route: 'injection',
    dosesMg: [0.6, 1.2, 1.8, 2.4, 3],
  },
  {
    id: 'victoza',
    label: 'ویکتوزا',
    subtitle: 'تزریق روزانه',
    drugId: 'liraglutide',
    brandName: 'Victoza',
    frequency: 'daily',
    route: 'injection',
    dosesMg: [0.6, 1.2, 1.8],
  },
  {
    id: 'rybelsus',
    label: 'ریبلسوس',
    subtitle: 'خوراکی روزانه',
    drugId: 'custom',
    brandName: 'Rybelsus',
    frequency: 'daily',
    route: 'oral',
    dosesMg: [3, 7, 14],
  },
  {
    id: 'other',
    label: 'داروی دیگه',
    subtitle: 'تزریق هفتگی',
    drugId: 'custom',
    brandName: 'داروی سفارشی',
    frequency: 'weekly',
    route: 'injection',
    dosesMg: [0.25, 0.5, 1, 2.5, 5, 7.5, 10],
  },
]

export const GLP1_LAST_SHOT_OPTIONS = [
  { daysAgo: 0, label: 'امروز' },
  { daysAgo: 1, label: 'دیروز' },
  { daysAgo: 2, label: '۲ روز پیش' },
  { daysAgo: 3, label: '۳ روز پیش' },
  { daysAgo: 4, label: '۴ روز پیش' },
  { daysAgo: 5, label: '۵ روز پیش' },
  { daysAgo: 6, label: '۶ روز پیش' },
  { daysAgo: 7, label: '۷ روز پیش' },
]

export const GLP1_SITE_PILLS = [
  { id: 'abdomen_left', label: 'شکم چپ' },
  { id: 'abdomen_right', label: 'شکم راست' },
  { id: 'thigh_left', label: 'ران چپ' },
  { id: 'thigh_right', label: 'ران راست' },
  { id: 'arm_left', label: 'بازو چپ' },
  { id: 'arm_right', label: 'بازو راست' },
]

const PERSIAN_ORDINALS = {
  1: 'یکم',
  2: 'دوم',
  3: 'سوم',
  4: 'چهارم',
  5: 'پنجم',
  6: 'ششم',
  7: 'هفتم',
  8: 'هشتم',
  9: 'نهم',
  10: 'دهم',
}

/**
 * Exact Jalali (Solar Hijri) to Gregorian ISO (YYYY-MM-DD) conversion.
 */
export function jalaliToIso(jy, jm, jd) {
  const year = Number(jy)
  const month = Number(jm)
  const day = Number(jd)
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) return null

  const gyBase = year <= 979 ? 621 : 1600
  const jyAdj = year <= 979 ? year : year - 979
  let days = (365 * jyAdj)
    + Math.floor(jyAdj / 33) * 8
    + Math.floor(((jyAdj % 33) + 3) / 4)
    + 78
    + day
    + (month < 7 ? (month - 1) * 31 : ((month - 7) * 30) + 186)

  let gy = gyBase + 400 * Math.floor(days / 146097)
  days %= 146097
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524)
    days %= 36524
    if (days >= 365) days += 1
  }
  gy += 4 * Math.floor(days / 1461)
  days %= 1461
  if (days > 365) {
    gy += Math.floor((days - 1) / 365)
    days = (days - 1) % 365
  }

  let gd = days + 1
  const isLeap = (gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0)
  const salA = [0, 31, isLeap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  let gm = 1
  while (gm <= 12 && gd > salA[gm]) {
    gd -= salA[gm]
    gm += 1
  }

  return `${String(gy).padStart(4, '0')}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`
}

export function formatDoseMgFa(doseMg) {
  const num = Number(doseMg)
  if (!Number.isFinite(num) || num <= 0) return ''
  return `${toPersianDigits(String(num).replace('.', '/'))} میلی‌گرم`
}

export function getDoseStepLabel(doseMg, dosesMg = [], titration = null, hasStarted = false) {
  if (titration?.plan?.length > 0 && hasStarted) {
    const idx = titration.plan.indexOf(titration.currentStep)
    if (idx >= 0) {
      return PERSIAN_ORDINALS[idx + 1] || `پلهٔ ${toPersianDigits(idx + 1)}`
    }
  }
  const num = Number(doseMg)
  if (Number.isFinite(num) && num > 0 && Array.isArray(dosesMg) && dosesMg.length > 0) {
    const sorted = [...dosesMg].sort((a, b) => a - b)
    const idx = sorted.findIndex(d => Math.abs(Number(d) - num) < 0.001)
    if (idx >= 0) {
      return PERSIAN_ORDINALS[idx + 1] || `پلهٔ ${toPersianDigits(idx + 1)}`
    }
  }
  return 'تعیین نشده'
}

export function getTreatmentWeekBadge(startIso, now = new Date()) {
  if (!startIso) return 'هفته یکم درمان'
  const startMs = Date.parse(`${startIso.slice(0, 10)}T12:00:00`)
  if (!Number.isFinite(startMs)) return 'هفته یکم درمان'
  const todayMs = Date.parse(`${isoOf(now)}T12:00:00`)
  const diffDays = Math.max(0, Math.floor((todayMs - startMs) / 86400000))
  const weekNum = Math.floor(diffDays / 7) + 1
  const ordinal = PERSIAN_ORDINALS[weekNum]
  return ordinal ? `هفته ${ordinal} درمان` : `هفته ${toPersianDigits(weekNum)} درمان`
}

export function getNextDoseInfo(daysAgo, frequency = 'weekly', now = new Date()) {
  const intervalDays = frequency === 'daily' ? 1 : 7
  const safeDaysAgo = Number.isFinite(Number(daysAgo)) ? Math.max(0, Math.round(Number(daysAgo))) : 0
  const daysUntilNext = Math.max(0, intervalDays - safeDaysAgo)
  const nextDate = new Date(now)
  nextDate.setDate(nextDate.getDate() + daysUntilNext)
  const nextIso = isoOf(nextDate)

  let labelFa = ''
  if (daysUntilNext === 0) {
    labelFa = 'دوز بعدی امروزه'
  } else if (daysUntilNext === 1) {
    labelFa = 'دوز بعدی فرداست'
  } else {
    labelFa = `دوز بعدی ${toPersianDigits(daysUntilNext)} روز دیگه`
  }

  return { daysUntilNext, nextDate, nextIso, labelFa }
}

/**
 * Returns true when the user has not completed GLP-1 onboarding
 * and has no existing injections or configured schedule/start date.
 */
export function isGlp1OnboardingNeeded(glp1) {
  if (!glp1) return true
  if (glp1.protocol?.onboardingCompleted) return false
  if (Array.isArray(glp1.injections) && glp1.injections.length > 0) return false
  if (glp1.protocol?.courseStartDate || glp1.protocol?.scheduleStart) return false
  return true
}

/**
 * Applies the completed onboarding questionnaire answers into the S.glp1 slice.
 */
export function applyGlp1Onboarding(state = initialGlp1State(), answers = {}, now = new Date()) {
  const base = state && typeof state === 'object' ? state : initialGlp1State()
  const baseProtocol = { ...initialGlp1State().protocol, ...(base.protocol || {}) }

  const preset = GLP1_ONBOARDING_DRUGS.find(item => item.id === answers.drugPresetId) || GLP1_ONBOARDING_DRUGS[0]
  const isOther = preset.id === 'other'
  const customDrugName = isOther
    ? ((answers.customDrugName || '').trim() || 'داروی سفارشی')
    : preset.label
  const parsedDose = Number(answers.doseMg)
  const currentDoseMg = Number.isFinite(parsedDose) && parsedDose > 0 ? parsedDose : null
  const reminderTime = /^\d{2}:\d{2}$/.test(answers.reminderTime || '') ? answers.reminderTime : '09:00'
  const reminderEnabled = Boolean(answers.reminderEnabled)

  const frequency = preset.frequency === 'daily' ? 'daily' : 'weekly'
  let scheduleStartDateIso = isoOf(now)
  if (answers.usageStatus === 'active' && answers.lastShotDaysAgo != null) {
    scheduleStartDateIso = getNextDoseInfo(answers.lastShotDaysAgo, frequency, now).nextIso
  } else if (answers.nextDoseIso) {
    scheduleStartDateIso = answers.nextDoseIso
  }
  const scheduleStart = `${scheduleStartDateIso}T${reminderTime}`

  const courseStartDate = answers.courseStartUnknown
    ? null
    : (answers.courseStartDate || null)

  const lastSite = answers.lastSiteUnknown ? null : (answers.lastSite || null)

  let nextState = {
    ...base,
    protocol: {
      ...baseProtocol,
      onboardingCompleted: true,
      onboardingCompletedAt: now.toISOString(),
      usageStatus: answers.usageStatus || 'active',
      drugPresetId: preset.id,
      drugId: preset.drugId,
      brandName: preset.brandName,
      customDrugName,
      customFrequencyType: frequency,
      customFrequencyDays: frequency === 'daily' ? 1 : 7,
      route: preset.route,
      currentDoseMg: currentDoseMg ?? baseProtocol.currentDoseMg,
      courseStartDate,
      courseStartUnknown: Boolean(answers.courseStartUnknown),
      lastSite: lastSite || baseProtocol.lastSite,
      reminderEnabled,
      reminderTime,
      scheduleStart,
    },
  }

  // If the user is actively taking the medication and reported their last injection,
  // record that injection so the dashboard immediately reflects their real cycle.
  if (
    answers.usageStatus === 'active'
    && answers.lastShotDaysAgo != null
    && Number.isFinite(Number(answers.lastShotDaysAgo))
    && currentDoseMg
  ) {
    const shotDate = new Date(now)
    shotDate.setDate(shotDate.getDate() - Math.max(0, Math.round(Number(answers.lastShotDaysAgo))))
    const [hh, mm] = reminderTime.split(':').map(Number)
    shotDate.setHours(Number.isFinite(hh) ? hh : 9, Number.isFinite(mm) ? mm : 0, 0, 0)
    // Ensure shotDate is not in the future if daysAgo === 0
    if (shotDate > now) {
      shotDate.setTime(now.getTime())
    }

    const existingSameDay = (nextState.injections || []).some(
      item => item?.date && isoOf(new Date(item.date)) === isoOf(shotDate)
    )

    if (!existingSameDay) {
      nextState = addGlp1Injection(nextState, {
        date: shotDate.toISOString(),
        doseMg: currentDoseMg,
        drugId: preset.drugId,
        site: lastSite || 'abdomen_left',
        note: 'ثبت‌شده از پرسشنامه شروع همراه درمان',
      })
    }
  }

  return nextState
}
