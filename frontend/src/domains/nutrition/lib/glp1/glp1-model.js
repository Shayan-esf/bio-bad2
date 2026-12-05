/**
 * GLP-1 Metabolic Companion Pure Model & Pharmacokinetics Engine
 *
 * Provides pure mathematical models for GLP-1 receptor agonists:
 * - Half-life elimination and estimated plasma levels
 * - Weekly vs Daily injection phase calculations
 * - Lean muscle protection protein targets
 * - Shot schedule & countdown calculations
 */

export const GLP1_DRUGS = {
  semaglutide: {
    id: 'semaglutide',
    brandName: 'Ozempic / Wegovy',
    brandFa: 'اوزمپیک / وگووی',
    type: 'weekly',
    frequencyHours: 168,
    halfLifeHours: 168,
    dosesMg: [0.25, 0.5, 1.0, 1.7, 2.4],
    defaultDoseMg: 0.5,
    unit: 'mg',
  },
  tirzepatide: {
    id: 'tirzepatide',
    brandName: 'Mounjaro / Zepbound',
    brandFa: 'مونجارو / زپ‌باند',
    type: 'weekly',
    frequencyHours: 168,
    halfLifeHours: 120,
    dosesMg: [2.5, 5.0, 7.5, 10.0, 12.5, 15.0],
    defaultDoseMg: 2.5,
    unit: 'mg',
  },
  liraglutide: {
    id: 'liraglutide',
    brandName: 'Saxenda / Victoza',
    brandFa: 'ساکسندا / ویکتوزا',
    type: 'daily',
    frequencyHours: 24,
    halfLifeHours: 13,
    dosesMg: [0.6, 1.2, 1.8, 2.4, 3.0],
    defaultDoseMg: 0.6,
    unit: 'mg',
  },
}

export function resolveGlp1Drug(protocol) {
  if (protocol?.drugId && GLP1_DRUGS[protocol.drugId]) {
    return GLP1_DRUGS[protocol.drugId]
  }
  if (protocol?.drugId === 'custom') {
    const type = protocol.customFrequencyType === 'daily' ? 'daily' : 'weekly'
    const customDays = Number(protocol.customFrequencyDays)
    const frequencyHours = Number.isFinite(customDays) && customDays > 0
      ? Math.round(customDays * 24)
      : (type === 'daily' ? 24 : 168)
    const baseDoses = [0.25, 0.5, 1.0, 2.5, 5.0]
    const extraDoses = [Number(protocol.currentDoseMg), Number(protocol.targetDoseMg)]
      .filter(v => Number.isFinite(v) && v > 0)
    const dosesMg = [...new Set([...baseDoses, ...extraDoses])].sort((a, b) => a - b)
    const label = (protocol.customDrugName || '').trim() || 'داروی سفارشی'
    return {
      id: 'custom',
      brandName: label,
      brandFa: label,
      type,
      frequencyHours,
      halfLifeHours: type === 'daily' ? 13 : Math.round(frequencyHours * 0.85),
      dosesMg,
      defaultDoseMg: Number(protocol.currentDoseMg) || 2.5,
      unit: protocol.customUnit || 'mg',
    }
  }
  return GLP1_DRUGS.semaglutide
}

export const INJECTION_SITES = [
  { id: 'abdomen_right', labelFa: 'شکم (سمت راست)', zone: 'abdomen' },
  { id: 'abdomen_left', labelFa: 'شکم (سمت چپ)', zone: 'abdomen' },
  { id: 'thigh_right', labelFa: 'ران (راست)', zone: 'thigh' },
  { id: 'thigh_left', labelFa: 'ران (چپ)', zone: 'thigh' },
  { id: 'arm_right', labelFa: 'بازو (راست)', zone: 'arm' },
  { id: 'arm_left', labelFa: 'بازو (چپ)', zone: 'arm' },
]

/**
 * Calculate estimated relative active drug level from past injections.
 */
export function calculateActiveDrugLevel(injections = [], referenceDate = new Date()) {
  if (!Array.isArray(injections) || injections.length === 0) return 0

  const refTime = new Date(referenceDate).getTime()
  let totalActive = 0

  for (const inj of injections) {
    if (!inj?.date || !inj?.doseMg) continue
    const injTime = new Date(inj.date).getTime()
    const elapsedHours = (refTime - injTime) / (3600 * 1000)
    if (elapsedHours < 0) continue

    const drug = GLP1_DRUGS[inj.drugId] || GLP1_DRUGS.semaglutide
    const halfLife = drug.halfLifeHours || 168
    const remaining = inj.doseMg * Math.pow(0.5, elapsedHours / halfLife)
    totalActive += remaining
  }

  return Number(totalActive.toFixed(2))
}

/**
 * Determine the metabolic/pharmacokinetic phase since the last injection.
 */
export function getInjectionPhase(hoursSinceShot, frequency = 'weekly') {
  if (hoursSinceShot === null || hoursSinceShot === undefined || hoursSinceShot < 0) {
    return {
      phase: 'pending_first_shot',
      labelFa: 'در انتظار اولین تزریق',
      descriptionFa: 'پروتکل تزریق هنوز شروع نشده است.',
      tone: 'neutral',
    }
  }

  if (frequency === 'daily') {
    if (hoursSinceShot < 4) {
      return {
        phase: 'absorption',
        labelFa: 'فاز جذب اولیه',
        descriptionFa: 'شروع انتشار روزانه دارو در جریان خون.',
        tone: 'blue',
      }
    }
    if (hoursSinceShot < 10) {
      return {
        phase: 'peak',
        labelFa: 'فاز اوج غلظت',
        descriptionFa: 'حداکثر تاخیر در تخلیه معده؛ از پرخوری پرهیز کنید.',
        tone: 'purple',
      }
    }
    if (hoursSinceShot < 18) {
      return {
        phase: 'steady',
        labelFa: 'فاز پایدار',
        descriptionFa: 'ثبات متابولیک و زمان بهینه برای تمرین و غذا.',
        tone: 'emerald',
      }
    }
    return {
      phase: 'trough',
      labelFa: 'پیش از دوز بعدی',
      descriptionFa: 'پایان بازه اثر ۲۴ ساعته دوز قبلی.',
      tone: 'amber',
    }
  }

  // Weekly regimen (Semaglutide / Tirzepatide)
  if (hoursSinceShot < 12) {
    return {
      phase: 'absorption',
      labelFa: 'فاز جذب اولیه',
      descriptionFa: 'شروع انتشار تدریجی دارو در پلاسما.',
      tone: 'blue',
    }
  }
  if (hoursSinceShot < 48) {
    return {
      phase: 'peak',
      labelFa: 'فاز اوج غلظت (پیک)',
      descriptionFa: 'حداکثر اثر سرکوب اشتها و تاخیر تخلیه معده؛ اولویت با وعده‌های سبک و غنی از پروتئین.',
      tone: 'purple',
    }
  }
  if (hoursSinceShot < 120) {
    return {
      phase: 'steady',
      labelFa: 'فاز پایدار',
      descriptionFa: 'ثبات سطح سرمی و تعادل گوارشی مناسب تمرینات قدرتی.',
      tone: 'emerald',
    }
  }
  return {
    phase: 'trough',
    labelFa: 'فاز افت غلظت و بازگشت اشتها',
    descriptionFa: 'کاهش نسبی اثر دارو و احتمال بازگشت هوس غذایی؛ آمادگی ذهنی و غذای حجیم کم‌کالری.',
    tone: 'amber',
  }
}

/**
 * Calculate lean muscle protection protein target range (1.6g/kg to 2.2g/kg).
 */
export function calculateGlp1ProteinTarget(bodyWeightKg = 70) {
  const bw = Math.max(30, Math.min(250, Number(bodyWeightKg) || 70))
  return {
    minGrams: Math.round(bw * 1.6),
    optimalGrams: Math.round(bw * 2.2),
  }
}

/**
 * Calculate countdown and overdue status for the next scheduled injection.
 */
export function getNextShotCountdown(lastShotDate, frequencyHours = 168, now = Date.now()) {
  if (!lastShotDate) {
    return { hoursRemaining: 0, daysRemaining: 0, isOverdue: false }
  }

  const lastTime = new Date(lastShotDate).getTime()
  const nextShotTime = lastTime + frequencyHours * 3600 * 1000
  const diff = nextShotTime - now

  const hoursRemaining = Math.max(0, Math.round(diff / (3600 * 1000)))
  const daysRemaining = Math.max(0, Math.ceil(diff / (24 * 3600 * 1000)))

  return {
    hoursRemaining,
    daysRemaining,
    isOverdue: diff < 0,
    nextShotTimeISO: new Date(nextShotTime).toISOString(),
  }
}
