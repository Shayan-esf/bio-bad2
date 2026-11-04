import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const HEART_ZONES = {
  resting: {
    id: 'resting',
    min: 0,
    max: 60,
    labelFa: 'استراحت بهینه',
    labelEn: 'Optimal Resting',
    tone: '#10B981',
    colorClass: 'emerald',
    descFa: 'ریکاوری و بازسازی قلبی در شرایط استراحت یا خواب',
  },
  warmup: {
    id: 'warmup',
    min: 60,
    max: 100,
    labelFa: 'گرم‌کردن و بازیابی',
    labelEn: 'Warm-up',
    tone: '#06B6D4',
    colorClass: 'cyan',
    descFa: 'فعالیت‌های روزمره و آمادگی اولیه عضلانی',
  },
  fatBurn: {
    id: 'fatBurn',
    min: 100,
    max: 140,
    labelFa: 'چربی‌سوزی',
    labelEn: 'Fat Burn',
    tone: '#F59E0B',
    colorClass: 'amber',
    descFa: 'شدت متوسط با تکیه بر اکسیداسیون بهینه اسیدهای چرب',
  },
  cardio: {
    id: 'cardio',
    min: 140,
    max: 170,
    labelFa: 'هوازی و استقامت',
    labelEn: 'Cardio',
    tone: '#F97316',
    colorClass: 'orange',
    descFa: 'تقویت ظرفیت قلبی-عروقی و افزایش حجم ضربه‌ای قلب',
  },
  peak: {
    id: 'peak',
    min: 170,
    max: 220,
    labelFa: 'اوج توان و بیشینه',
    labelEn: 'Peak Zone',
    tone: '#EF4444',
    colorClass: 'rose',
    descFa: 'توان بی‌هوازی و بالاترین آستانه لاکتات',
  },
}

export function getHeartZone(bpm) {
  if (bpm == null || isNaN(bpm)) return HEART_ZONES.resting
  if (bpm < 60) return HEART_ZONES.resting
  if (bpm < 100) return HEART_ZONES.warmup
  if (bpm < 140) return HEART_ZONES.fatBurn
  if (bpm < 170) return HEART_ZONES.cardio
  return HEART_ZONES.peak
}

export const HRV_STATUSES = {
  optimal: {
    id: 'optimal',
    labelFa: 'ریکاوری عالی',
    labelEn: 'Optimal Recovery',
    tone: '#10B981',
    insightFa: 'برتری سیستم پاراسمپاتیک؛ آمادگی کامل برای تمرین پرفشار و ثبت رکورد',
  },
  balanced: {
    id: 'balanced',
    labelFa: 'متعادل و پایدار',
    labelEn: 'Balanced',
    tone: '#8B5CF6',
    insightFa: 'سیستم عصبی خودکار در توازن مطلوب؛ آماده برای تمرینات استاندارد برنامه',
  },
  strained: {
    id: 'strained',
    labelFa: 'تنش عصبی / خستگی',
    labelEn: 'Sympathetic Strain',
    tone: '#EF4444',
    insightFa: 'غلبه سیستم سمپاتیک و خستگی عصبی؛ پیشنهاد ریکاوری فعال، خواب بیشتر و کاهش شدت',
  },
}

export function getHrvStatus(hrvMs, baselineMs = 58) {
  if (hrvMs == null) return HRV_STATUSES.balanced
  const diff = hrvMs - baselineMs
  if (diff >= 5) return HRV_STATUSES.optimal
  if (diff <= -8) return HRV_STATUSES.strained
  return HRV_STATUSES.balanced
}

export const HEART_MEASUREMENT_FACTS = [
  'ضربان قلب نرمال در حالت استراحت برای بزرگسالان بین ۶۰ تا ۱۰۰ ضربه در دقیقه است.',
  'ورزشکاران استقامتی به دلیل افزایش حجم ضربه‌ای قلب، ضربان استراحت ۴۰ تا ۵۵ دارند.',
  'تنوع ضربان قلب (HRV) بالا نشان‌دهنده انعطاف‌پذیری و آمادگی بالای سیستم عصبی خودکار است.',
  'چند نفس عمیق و ریتمیک (۴ ثانیه دم، ۶ ثانیه بازدم) فعالیت عصب واگ را تحریک می‌کند.',
  'کم‌آبی بدن و کمبود الکترولیت‌ها می‌توانند ضربان قلب استراحت را ۵ تا ۱۰ ضربه افزایش دهند.',
  'بهترین زمان سنجش ضربان قلب استراحت، بلافاصله پس از بیدار شدن قبل از برخاستن از تخت است.',
]

export const WEEKDAY_LABELS_FA = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه']

/**
 * Delband's exact Figma-matched Demo datasets and coordinates
 */
export const DELBAND_HEART_HUB_DEMO = {
  values: [60.0, 68.0, 84.0, 72.0, 58.0, 68.0, 58.0, 78.0, 67.0, 108.0, 102.0],
  xPositions: [0.0, 0.08, 0.18, 0.29, 0.40, 0.50, 0.61, 0.72, 0.82, 0.91, 1.0],
  weeklyValues: [64.0, 68.0, 63.0, 71.0, 66.0, 69.0, 65.0],
  axisLabels: ['۰۰:۰۰', '۰۱:۰۰', '۰۲:۰۰', '۰۳:۰۰', '۰۴:۰۰', '۰۵:۰۰', '۰۶:۰۰'],
}

export const DELBAND_TIMELINE_DEMO = {
  currentBpm: 99,
  baselineBpm: 80,
  timeRangeLabel: '۰۳:۳۰ - ۰۴:۱۵',
  samples: [
    { hour: 0.1, minBpm: 83, maxBpm: 101, averageBpm: 92 },
    { hour: 0.4, minBpm: 86, maxBpm: 105, averageBpm: 95 },
    { hour: 0.7, minBpm: 91, maxBpm: 114, averageBpm: 106 },
    { hour: 1.0, minBpm: 100, maxBpm: 136, averageBpm: 118 },
    { hour: 1.3, minBpm: 89, maxBpm: 119, averageBpm: 100 },
    { hour: 1.6, minBpm: 89, maxBpm: 117, averageBpm: 96 },
    { hour: 1.9, minBpm: 82, maxBpm: 104, averageBpm: 87 },
    { hour: 2.2, minBpm: 84, maxBpm: 105, averageBpm: 92 },
    { hour: 2.5, minBpm: 92, maxBpm: 112, averageBpm: 103 },
    { hour: 2.8, minBpm: 79, maxBpm: 98, averageBpm: 85 },
    { hour: 3.1, minBpm: 83, maxBpm: 106, averageBpm: 90 },
    { hour: 3.4, minBpm: 87, maxBpm: 116, averageBpm: 96 },
    { hour: 3.7, minBpm: 95, maxBpm: 128, averageBpm: 106 },
    { hour: 4.0, minBpm: 102, maxBpm: 145, averageBpm: 126 },
    { hour: 4.3, minBpm: 108, maxBpm: 133, averageBpm: 111 },
    { hour: 4.6, minBpm: 100, maxBpm: 115, averageBpm: 103 },
    { hour: 5.0, minBpm: 85, maxBpm: 109, averageBpm: 96 },
    { hour: 5.3, minBpm: 84, maxBpm: 101, averageBpm: 90 },
    { hour: 5.6, minBpm: 89, maxBpm: 112, averageBpm: 93 },
    { hour: 5.9, minBpm: 90, maxBpm: 116, averageBpm: 100 },
  ],
  events: [
    {
      kind: 'sleep',
      title: 'خواب',
      timeRangeLabel: '۰۰:۰۰ - ۰۲:۱۵',
      startHour: 0,
      endHour: 2.25,
      markerHour: 2.25,
      color: '#6B2DEC',
      guideColor: '#EDE7FF',
    },
    {
      kind: 'exercise',
      title: 'فعالیت',
      timeRangeLabel: '۰۲:۴۵ - ۰۴:۲۰',
      startHour: 2.75,
      endHour: 4.33,
      markerHour: 4.33,
      color: '#4DCE7C',
      guideColor: '#DDF4E5',
    },
    {
      kind: 'stress',
      title: 'استرس',
      timeRangeLabel: '۰۴:۵۰ - ۰۵:۳۰',
      startHour: 4.83,
      endHour: 5.5,
      markerHour: 5.5,
      color: '#75A9F8',
      guideColor: '#E2EDFE',
    },
  ],
  insightText: 'در طول بازه ۶ ساعته، نوسان ضربان قلبت متناسب با فازهای استراحت، تمرین و ریکاوری در محدوده سالم بوده است.',
}

/**
 * 6-Month Delband Heart Rate dataset matching Figma node 130:3448 exactly
 */
export const DELBAND_6MONTH_DEMO = {
  averageBpm: 70,
  minBpm: 60,
  maxBpm: 160,
  baselineBpm: 100,
  periodLabelFa: 'میانگین اسفند تا مرداد',
  periodLabelEn: 'Average Feb to Aug',
  months: ['اسفند', 'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد'],
  samples: [
    { label: 'اسفند', minBpm: 75, maxBpm: 105, averageBpm: 88 },
    { label: 'اسفند', minBpm: 82, maxBpm: 110, averageBpm: 91 },
    { label: 'اسفند', minBpm: 72, maxBpm: 103, averageBpm: 98 },
    { label: 'فروردین', minBpm: 90, maxBpm: 128, averageBpm: 116 },
    { label: 'فروردین', minBpm: 88, maxBpm: 142, averageBpm: 124 },
    { label: 'فروردین', minBpm: 86, maxBpm: 122, averageBpm: 112 },
    { label: 'اردیبهشت', minBpm: 82, maxBpm: 112, averageBpm: 102 },
    { label: 'اردیبهشت', minBpm: 85, maxBpm: 110, averageBpm: 95 },
    { label: 'اردیبهشت', minBpm: 72, maxBpm: 103, averageBpm: 88 },
    { label: 'اردیبهشت', minBpm: 70, maxBpm: 108, averageBpm: 90 },
    { label: 'خرداد', minBpm: 78, maxBpm: 122, averageBpm: 102 },
    { label: 'خرداد', minBpm: 65, maxBpm: 98, averageBpm: 87 },
    { label: 'خرداد', minBpm: 76, maxBpm: 112, averageBpm: 94 },
    { label: 'خرداد', minBpm: 82, maxBpm: 122, averageBpm: 98 },
    { label: 'تیر', minBpm: 98, maxBpm: 140, averageBpm: 114 },
    { label: 'تیر', minBpm: 110, maxBpm: 158, averageBpm: 132 },
    { label: 'تیر', minBpm: 98, maxBpm: 142, averageBpm: 122 },
    { label: 'تیر', minBpm: 88, maxBpm: 128, averageBpm: 112 },
    { label: 'مرداد', minBpm: 80, maxBpm: 118, averageBpm: 104 },
    { label: 'مرداد', minBpm: 76, maxBpm: 112, averageBpm: 94 },
    { label: 'مرداد', minBpm: 72, maxBpm: 108, averageBpm: 90 },
    { label: 'مرداد', minBpm: 82, maxBpm: 122, averageBpm: 103 },
  ],
  stats: {
    sleep: { labelFa: 'خواب', labelEn: 'Sleep', valueFa: 'میانگین: ۷.۲ ساعت', valueEn: 'Avg: 7.2 hrs' },
    exercise: { labelFa: 'ورزش', labelEn: 'Exercise', valueFa: '۸۵ روز فعال', valueEn: '85 active days' },
    stress: { labelFa: 'استرس', labelEn: 'Stress', valueFa: 'میانگین: ۴۰', valueEn: 'Avg: 40' },
  },
  insightFa: 'اواخر روز ضربان قلبت همزمان با افزایش استرس بالاتر رفت، اما این تغییر کوتاه بود و بعد به محدوده همیشگی برگشت.',
  insightEn: 'Later in the day your heart rate rose with stress levels, but returned to normal range shortly after.',
}

/**
 * Calculates smooth cubic bezier path string from list of {x, y} points
 * Exactly matching Delband Flutter: c1 = p1 + (p2 - p0)/6, c2 = p2 - (p3 - p1)/6
 */
export function buildSmoothCubicSpline(points) {
  if (!points || points.length === 0) return ''
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`
  if (points.length === 2) return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`

  let path = `M ${points[0].x} ${points[0].y}`
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = i === 0 ? points[i] : points[i - 1]
    const p1 = points[i]
    const p2 = points[i + 1]
    const p3 = i + 2 < points.length ? points[i + 2] : p2

    const c1x = p1.x + (p2.x - p0.x) / 6
    const c1y = p1.y + (p2.y - p0.y) / 6
    const c2x = p2.x - (p3.x - p1.x) / 6
    const c2y = p2.y - (p3.y - p1.y) / 6

    path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`
  }
  return path
}

export const DELBAND_CHART_GEOMETRY = {
  width: 296,
  height: 181,
  plotLeft: 19,
  plotRight: 272,
  dataLeft: 28,
  dataRight: 272,
  plotTop: 33,
  plotBottom: 161,
}

export const DELBAND_ZONE_STOPS = [
  { bpm: 180, y: 0 },
  { bpm: 160, y: 17 },
  { bpm: 140, y: 49 },
  { bpm: 100, y: 81 },
  { bpm: 60, y: 113 },
  { bpm: 40, y: 145 },
]

export const DELBAND_ZONE_LABELS = ['> 160', '160', '140', '100', '60', '< 60']

/**
 * Maps BPM value to Delband non-linear Y plot coordinate (0..145)
 */
export function delbandBpmToPlotY(bpm) {
  const val = Math.max(40, Math.min(180, Number(bpm) || 60))
  for (let i = 0; i < DELBAND_ZONE_STOPS.length - 1; i++) {
    const high = DELBAND_ZONE_STOPS[i]
    const low = DELBAND_ZONE_STOPS[i + 1]
    if (val <= high.bpm && val >= low.bpm) {
      const t = (high.bpm - val) / (high.bpm - low.bpm)
      return high.y + (low.y - high.y) * t
    }
  }
  return 145
}

/**
 * Maps 0..6 hour to Delband X plot coordinate
 */
export function delbandHourToPlotX(hour, dataLeft = 28, dataRight = 272, maxHours = 6) {
  const bounded = Math.max(0, Math.min(maxHours, Number(hour) || 0))
  return dataLeft + ((dataRight - dataLeft) * bounded) / maxHours
}

/**
 * Generate 24-hour timeline samples for daily chart
 */
export function getDailyTimelineData(currentBpm = 74, restingBpm = 58) {
  const base = restingBpm || 58
  const hours = [
    { hour: 0, label: '۰۰:۰۰', avg: base - 4, min: base - 8, max: base - 1 },
    { hour: 2, label: '۰۲:۰۰', avg: base - 6, min: base - 9, max: base - 2 },
    { hour: 4, label: '۰۴:۰۰', avg: base - 5, min: base - 8, max: base },
    { hour: 6, label: '۰۶:۰۰', avg: base + 2, min: base - 2, max: base + 8 },
    { hour: 8, label: '۰۸:۰۰', avg: base + 14, min: base + 4, max: base + 24 },
    { hour: 10, label: '۱۰:۰۰', avg: base + 18, min: base + 8, max: base + 30 },
    { hour: 12, label: '۱۲:۰۰', avg: base + 16, min: base + 6, max: base + 26 },
    { hour: 14, label: '۱۴:۰۰', avg: base + 12, min: base + 4, max: base + 20 },
    { hour: 16, label: '۱۶:۰۰', avg: base + 20, min: base + 8, max: base + 38 },
    { hour: 18, label: '۱۸:۰۰', avg: base + 82, min: base + 50, max: base + 104 }, // Workout spike
    { hour: 20, label: '۲۰:۰۰', avg: base + 24, min: base + 10, max: base + 36 },
    { hour: 22, label: '۲۲:۰۰', avg: base + 8, min: base, max: base + 15 },
  ]

  const events = [
    { id: 'sleep', hour: 4, time: '۰۴:۳۰', title: 'خواب عمیق', icon: 'moon', bpm: base - 7, note: 'افت طبیعی ضربان حین ریکاوری شبانه' },
    { id: 'workout', hour: 18, time: '۱۸:۱۵', title: 'تمرین بدنسازی', icon: 'dumbbell', bpm: base + 94, note: 'رسیدن به زون اوج توان (Peak Zone)' },
    { id: 'walk', hour: 20, time: '۲۰:۰۰', title: 'پیاده‌روی سبک', icon: 'steps', bpm: base + 26, note: 'فعالیت هوازی سبک و ریکاوری' },
  ]

  return {
    hours,
    events,
    minBpm: base - 9,
    maxBpm: base + 104,
    avgBpm: Math.round(hours.reduce((acc, h) => acc + h.avg, 0) / hours.length),
    baselineBpm: base,
  }
}

/**
 * Generate 7-day weekly heart rate data
 */
export function getWeeklyHeartRateData(restingBpm = 58) {
  const weeklyValues = [64, 68, 63, 71, 66, 69, restingBpm || 65]
  return WEEKDAY_LABELS_FA.map((day, idx) => ({
    day,
    dayIndex: idx,
    bpm: weeklyValues[idx],
    min: weeklyValues[idx] - 12,
    max: weeklyValues[idx] + 48,
    isToday: idx === 6,
  }))
}

/**
 * Generate HRV Trend Data for Daily & Nightly
 */
export function getHrvTrendData(range = 'week', mode = 'nightly', baselineMs = 58) {
  if (range === 'week') {
    const nightlyDeltas = [4, 8, 2, -3, 6, 9, 7]
    const dailyDeltas = [1, 3, -2, -5, 2, 4, 3]
    const deltas = mode === 'nightly' ? nightlyDeltas : dailyDeltas

    return WEEKDAY_LABELS_FA.map((day, idx) => {
      const hrvMs = baselineMs + deltas[idx]
      return {
        id: `hrv-w-${idx}`,
        label: day,
        hrvMs,
        baselineMs,
        diff: deltas[idx],
        status: getHrvStatus(hrvMs, baselineMs).id,
        isCompleted: true,
      }
    })
  }

  if (range === 'month') {
    return Array.from({ length: 30 }, (_, i) => {
      const dayNum = i + 1
      const wobble = Math.sin(i * 0.45) * 8 + (i % 3 === 0 ? 3 : -2)
      const hrvMs = Math.round(baselineMs + wobble)
      return {
        id: `hrv-m-${dayNum}`,
        label: toPersianDigits(dayNum),
        hrvMs,
        baselineMs,
        diff: Math.round(wobble),
        status: getHrvStatus(hrvMs, baselineMs).id,
      }
    })
  }

  // 6 months (24 weeks)
  return Array.from({ length: 24 }, (_, i) => {
    const weekNum = i + 1
    const wobble = Math.sin(i * 0.3) * 6 + ((i > 12) ? 4 : 0)
    const hrvMs = Math.round(baselineMs + wobble)
    return {
      id: `hrv-6m-${weekNum}`,
      label: `هـ ${toPersianDigits(weekNum)}`,
      hrvMs,
      baselineMs,
      diff: Math.round(wobble),
      status: getHrvStatus(hrvMs, baselineMs).id,
    }
  })
}

/**
 * Generate Resting Heart Rate (RHR) Trend Data
 */
export function getRestingHeartRateTrend(range = 'week', baselineBpm = 58) {
  if (range === 'week') {
    const values = [60, 59, 58, 62, 59, 58, baselineBpm]
    return WEEKDAY_LABELS_FA.map((day, idx) => ({
      id: `rhr-w-${idx}`,
      label: day,
      bpm: values[idx],
      baselineBpm,
      diff: values[idx] - baselineBpm,
    }))
  }

  if (range === 'month') {
    return Array.from({ length: 30 }, (_, i) => {
      const dayNum = i + 1
      const delta = Math.round(Math.sin(i * 0.5) * 3 + (i % 4 === 0 ? 2 : -1))
      return {
        id: `rhr-m-${dayNum}`,
        label: toPersianDigits(dayNum),
        bpm: baselineBpm + delta,
        baselineBpm,
        diff: delta,
      }
    })
  }

  // 6 months
  return Array.from({ length: 24 }, (_, i) => {
    const weekNum = i + 1
    const delta = Math.round(Math.cos(i * 0.3) * 2 - (i > 10 ? 1 : 0))
    return {
      id: `rhr-6m-${weekNum}`,
      label: `هـ ${toPersianDigits(weekNum)}`,
      bpm: baselineBpm + delta,
      baselineBpm,
      diff: delta,
    }
  })
}
