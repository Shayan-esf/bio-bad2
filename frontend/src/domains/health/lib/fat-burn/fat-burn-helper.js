/**
 * Pure client-side calculations and domain models for Fat Burn & Metabolic Substrate Distribution.
 */

export const FAT_BURN_ZONES_DEF = [
  {
    id: 'z1',
    key: 'warmup',
    nameFa: 'زون ۱: گرم‌کردن و ریکاوری فعال',
    nameEn: 'Zone 1: Warm-up & Recovery',
    shortFa: 'گرم‌کردن',
    shortEn: 'Warm-up',
    rangeFa: '< ۶۰٪ HRmax',
    rangeEn: '< 60% HRmax',
    fatSharePct: 85,
    carbSharePct: 15,
    color: '#06B6D4',
    bg: 'rgba(6, 182, 212, 0.12)',
    descFa: 'سوخت غالب اسیدهای چرب آزاد، اکسیژن‌رسانی به عضلات و ریکاوری فعال'
  },
  {
    id: 'z2',
    key: 'fatBurn',
    nameFa: 'زون ۲: چربی‌سوزی بهینه (MFO)',
    nameEn: 'Zone 2: Optimal Fat Oxidation',
    shortFa: 'چربی‌سوزی',
    shortEn: 'Fat Burn',
    rangeFa: '۶۰٪ تا ۷۰٪ HRmax',
    rangeEn: '60% - 70% HRmax',
    fatSharePct: 70,
    carbSharePct: 30,
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.12)',
    descFa: 'حداکثر راندمان اکسیداسیون چربی، تکثیر میتوکندری و تقویت پایداری قلبی'
  },
  {
    id: 'z3',
    key: 'cardio',
    nameFa: 'زون ۳: استقامت هوازی',
    nameEn: 'Zone 3: Aerobic Endurance',
    shortFa: 'هوازی',
    shortEn: 'Aerobic',
    rangeFa: '۷۰٪ تا ۸۰٪ HRmax',
    rangeEn: '70% - 80% HRmax',
    fatSharePct: 50,
    carbSharePct: 50,
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.12)',
    descFa: 'تعادل ۵۰-۵۰ بین مصرف چربی و قند، تقویت گنجایش ریوی و گردش خون'
  },
  {
    id: 'z4',
    key: 'anaerobic',
    nameFa: 'زون ۴: بی‌هوازی / آستانه لاکتات',
    nameEn: 'Zone 4: Anaerobic Threshold',
    shortFa: 'بی‌هوازی',
    shortEn: 'Anaerobic',
    rangeFa: '۸۰٪ تا ۹۰٪ HRmax',
    rangeEn: '80% - 90% HRmax',
    fatSharePct: 20,
    carbSharePct: 80,
    color: '#F97316',
    bg: 'rgba(249, 115, 22, 0.12)',
    descFa: 'سوخت اصلی گلیکوژن و قند، انباشت لاکتات و افزایش استقامت قدرتی'
  },
  {
    id: 'z5',
    key: 'peak',
    nameFa: 'زون ۵: بیشینه و توان انفجاری',
    nameEn: 'Zone 5: Peak Intensity',
    shortFa: 'بیشینه',
    shortEn: 'Peak',
    rangeFa: '> ۹۰٪ HRmax',
    rangeEn: '> 90% HRmax',
    fatSharePct: 5,
    carbSharePct: 95,
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.12)',
    descFa: 'فشار حداکثری سیستم قلبی، گلیکولیز سریع و تمرینات پرشدت اینتروال'
  }
]

export const FAT_BURN_EDUCATIONAL_POINTS = [
  {
    id: 'mfo',
    titleFa: 'نقطه بیشینه اکسیداسیون چربی (MFO) چیست؟',
    titleEn: 'What is Maximal Fat Oxidation (MFO)?',
    descFa: 'شدتی از تمرین (معمولاً بین ۶۰٪ تا ۷۰٪ حداکثر ضربان یا زون ۲) که در آن بدن بالاترین گرم چربی در دقیقه را می‌سوزاند. با افزایش بیشتر ضربان قلب، بدن به ناچار مصرف قند (گلیکوژن) را جایگزین چربی می‌کند.'
  },
  {
    id: 'epoc',
    titleFa: 'اثر پس‌سوزی کالری (EPOC)',
    titleEn: 'Excess Post-exercise Oxygen Consumption',
    descFa: 'پس از تمرینات اینتروال یا قدرتی، مصرف اکسیژن بدن تا ساعت‌ها بالا می‌ماند. در این فاز ریکاوری، منبع اصلی تأمین انرژی بدن اسیدهای چرب است تا ذخایر گلیکوژن بازسازی شوند.'
  },
  {
    id: 'mitochondria',
    titleFa: 'نقش میتوکندری در چربی‌سوزی پایدار',
    titleEn: 'Mitochondrial Density & Fat Adaptation',
    descFa: 'تمرین مستمر در زون ۲ تعداد و کارایی میتوکندری‌ها را در فیبرهای عضلانی نوع ۱ بالا می‌برد و باعث می‌شود حتی در حالت استراحت چربی بیشتری بسوزانید.'
  }
]

/**
 * Generate 6-hour heart rate and Zone 2 activity curve (25 fine 15-minute slots)
 */
export function generateDailyFatBurnTimeline() {
  const points = []
  for (let i = 0; i <= 24; i++) {
    const totalMinutes = i * 15
    const hour = Math.floor(totalMinutes / 60)
    const min = totalMinutes % 60
    const timeStr = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`

    let bpm = 68
    let zoneId = 'z1'

    // Resting/sleep phase (00:00 to 02:30)
    if (hour < 2 || (hour === 2 && min <= 30)) {
      bpm = 60 + Math.round(Math.sin(i * 0.4) * 4)
      zoneId = 'z1'
    }
    // Zone 2 Aerobic activity (03:00 to 04:30)
    else if ((hour === 3 && min >= 0) || (hour === 4 && min <= 30)) {
      bpm = 122 + Math.round(Math.sin(i * 0.8) * 8)
      zoneId = 'z2'
    }
    // Recovery & post-exercise baseline (04:45 to 06:00)
    else {
      bpm = 74 + Math.round(Math.sin(i * 0.3) * 6)
      zoneId = 'z1'
    }

    points.push({
      slot: i,
      time: timeStr,
      bpm,
      fatBurnGramsPerHour: bpm,
      zoneId
    })
  }
  return points
}

/**
 * Generate 7-day fat burn minutes comparison
 */
export function generateWeeklyFatBurnSeries() {
  const daysFa = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه']
  const daysEn = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']
  const targets = 45 // 45 min daily goal

  return daysFa.map((dFa, idx) => {
    const mins = [52, 40, 65, 30, 58, 70, 48][idx]
    const fatGrams = Math.round(mins * 0.48 * 10) / 10
    return {
      dayFa: dFa,
      dayEn: daysEn[idx],
      fatBurnMinutes: mins,
      fatGrams,
      targetMinutes: targets,
      achieved: mins >= targets
    }
  })
}

/**
 * Generates sample mock dataset for Fat Burn and Zone 2 development previews
 */
export function getSampleFatBurnData(date) {
  const mockZones = [
    { ...FAT_BURN_ZONES_DEF[0], percent: 18, minutes: 16, fatCalories: 65, carbCalories: 12 },
    { ...FAT_BURN_ZONES_DEF[1], percent: 46, minutes: 42, fatCalories: 210, carbCalories: 90 },
    { ...FAT_BURN_ZONES_DEF[2], percent: 24, minutes: 22, fatCalories: 90, carbCalories: 90 },
    { ...FAT_BURN_ZONES_DEF[3], percent: 9, minutes: 8, fatCalories: 20, carbCalories: 80 },
    { ...FAT_BURN_ZONES_DEF[4], percent: 3, minutes: 3, fatCalories: 5, carbCalories: 75 }
  ]

  return {
    hasData: true,
    date: date || new Date().toISOString().slice(0, 10),
    activeMinutes: 91,
    fatBurnMinutes: 42,
    activeCalories: 647,
    totalFatCalories: 390,
    totalCarbCalories: 347,
    fatGrams: 42.8,
    carbGrams: 84.6,
    overallFatPercentage: 60,
    qualityScore: 88,
    qualityGrade: 'optimal',
    qualityLabelFa: 'اکسیداسیون حداکثری و ایده‌آل (MFO)',
    avgBpm: 126,
    peakBpm: 168,
    minBpm: 64,
    zones: mockZones,
    timeline: generateDailyFatBurnTimeline(),
    weekly: generateWeeklyFatBurnSeries()
  }
}

/**
 * Resolves Fat Burn data across Live, Sample, and Empty states
 */
export function resolveFatBurnData({ telemetry, liveAnalysis, mode = 'live', date, isLocalhost = false } = {}) {
  if (mode === 'empty') {
    return {
      hasData: false,
      date: date || new Date().toISOString().slice(0, 10),
      activeMinutes: 0,
      fatBurnMinutes: 0,
      activeCalories: 0,
      totalFatCalories: 0,
      totalCarbCalories: 0,
      fatGrams: 0,
      carbGrams: 0,
      overallFatPercentage: 0,
      qualityScore: 0,
      qualityGrade: 'none',
      qualityLabelFa: 'داده‌ای ثبت نشده است',
      avgBpm: 0,
      peakBpm: 0,
      minBpm: 0,
      zones: FAT_BURN_ZONES_DEF.map(z => ({ ...z, percent: 0, minutes: 0, fatCalories: 0 })),
      timeline: [],
      weekly: []
    }
  }

  if (mode === 'sample') {
    return getSampleFatBurnData(date)
  }

  // Live Server or Telemetry Hookup from Health Connect
  const hasLive = liveAnalysis && (
    (Array.isArray(liveAnalysis.zones) && liveAnalysis.zones.some(z => (z.minutes || 0) > 0 || (z.percent || 0) > 0)) ||
    (liveAnalysis.activeMinutes || 0) > 0 ||
    (liveAnalysis.fatBurnMinutes || 0) > 0 ||
    (liveAnalysis.activeCalories || 0) > 0
  )

  if (hasLive) {
    return {
      hasData: true,
      ...liveAnalysis,
      timeline: Array.isArray(liveAnalysis.timeline) && liveAnalysis.timeline.length > 0
        ? liveAnalysis.timeline
        : generateDailyFatBurnTimeline(),
      weekly: Array.isArray(liveAnalysis.weekly) && liveAnalysis.weekly.length > 0
        ? liveAnalysis.weekly
        : generateWeeklyFatBurnSeries()
    }
  }

  // Localhost development fallback: when on localhost and no watch telemetry is synced yet,
  // fall back to rich sample data so charts and Zone 2 metrics can be visualized and verified.
  if (isLocalhost) {
    return {
      ...getSampleFatBurnData(date),
      isSampleFallback: true
    }
  }

  return {
    hasData: false,
    date: date || new Date().toISOString().slice(0, 10),
    activeMinutes: 0,
    fatBurnMinutes: 0,
    activeCalories: 0,
    totalFatCalories: 0,
    totalCarbCalories: 0,
    fatGrams: 0,
    carbGrams: 0,
    overallFatPercentage: 0,
    qualityScore: 0,
    qualityGrade: 'none',
    qualityLabelFa: 'داده‌ای ثبت نشده است',
    avgBpm: 0,
    peakBpm: 0,
    minBpm: 0,
    zones: FAT_BURN_ZONES_DEF.map(z => ({ ...z, percent: 0, minutes: 0, fatCalories: 0 })),
    timeline: [],
    weekly: []
  }
}
