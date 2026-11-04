import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { wrapHour, formatClockHour } from '../sample-clock-window.js'

export const OXYGEN_STATUSES = {
  optimal: {
    id: 'optimal',
    min: 97,
    max: 100,
    labelFa: 'اشباع بهینه و عالی',
    labelEn: 'Optimal Saturation',
    tone: '#06B6D4',
    colorClass: 'cyan',
    badgeBg: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
    insightFa: 'تهویه ریوی عالی و اکسیژن‌رسانی بهینه به بافت‌های عضلانی'
  },
  normal: {
    id: 'normal',
    min: 95,
    max: 96,
    labelFa: 'نرمال و طبیعی',
    labelEn: 'Normal',
    tone: '#10B981',
    colorClass: 'emerald',
    badgeBg: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    insightFa: 'سطح اشباع اکسیژن در محدوده طبیعی و پایدار'
  },
  attention: {
    id: 'attention',
    min: 90,
    max: 94,
    labelFa: 'توجه / کاهش نسبی',
    labelEn: 'Mild Desaturation',
    tone: '#F59E0B',
    colorClass: 'amber',
    badgeBg: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    insightFa: 'کاهش نسبی سطح اکسیژن؛ بررسی کیفیت تهویه محیط خواب و بند پایشگر'
  },
  low: {
    id: 'low',
    min: 0,
    max: 89,
    labelFa: 'هشدار افت اکسیژن',
    labelEn: 'Hypoxemia Alert',
    tone: '#EF4444',
    colorClass: 'rose',
    badgeBg: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    insightFa: 'سطح اکسیژن زیر آستانه ایمن؛ در صورت تداوم نیاز به بررسی بالینی'
  }
}

export function getOxygenStatus(spo2) {
  if (spo2 == null || isNaN(spo2)) return OXYGEN_STATUSES.normal
  const val = Math.round(Number(spo2))
  if (val >= 97) return OXYGEN_STATUSES.optimal
  if (val >= 95) return OXYGEN_STATUSES.normal
  if (val >= 90) return OXYGEN_STATUSES.attention
  return OXYGEN_STATUSES.low
}

export const OXYGEN_FACTS = [
  'میانگین اکسیژن خون نرمال در حالت عادی، بین ۹۷ تا ۹۹ درصده.',
  'افت‌های کوتاه و تکرارنشونده معمولاً طبیعی‌ان؛ چیزی که مهمه، افت‌های پشت‌سرهمه.',
  'برای اندازه‌گیری دقیق‌تر، دستت رو ثابت نگه دار و مچ‌بند رو کمی محکم‌تر ببند.',
  'سرد بودن دست‌ها یا انقباض عروقی می‌تونه عدد رو چند درصد پایین‌تر نشون بده.',
  'در طول خواب عمیق و REM، تنفس آهسته‌تر شده و افت ملایم اشباع اکسیژن طبیعی است.'
]

export const MOCK_OXYGEN_DROPS = [
  {
    id: 'oxygen-drop-23-khordad-a',
    durationMinutes: 8,
    persianDateLabel: '۲۳ خرداد',
    persianDay: '۲۳',
    persianMonth: 'خرداد',
    timestamp: '2026-06-13T01:00:00.000Z',
    position: 0.14
  },
  {
    id: 'oxygen-drop-23-khordad-b',
    durationMinutes: 5,
    persianDateLabel: '۲۳ خرداد',
    persianDay: '۲۳',
    persianMonth: 'خرداد',
    timestamp: '2026-06-13T02:30:00.000Z',
    position: 0.20
  },
  {
    id: 'oxygen-drop-30-khordad-a',
    durationMinutes: 3,
    persianDateLabel: '۳۰ خرداد',
    persianDay: '۳۰',
    persianMonth: 'خرداد',
    timestamp: '2026-06-20T01:15:00.000Z',
    position: 0.38
  },
  {
    id: 'oxygen-drop-30-khordad-b',
    durationMinutes: 2,
    persianDateLabel: '۳۰ خرداد',
    persianDay: '۳۰',
    persianMonth: 'خرداد',
    timestamp: '2026-06-20T03:00:00.000Z',
    position: 0.44
  },
  {
    id: 'oxygen-drop-10-ordibehesht-a',
    durationMinutes: 2,
    persianDateLabel: '۱۰ اردیبهشت',
    persianDay: '۱۰',
    persianMonth: 'اردیبهشت',
    timestamp: '2026-04-30T01:45:00.000Z',
    position: 0.65
  },
  {
    id: 'oxygen-drop-10-ordibehesht-b',
    durationMinutes: 9,
    persianDateLabel: '۱۰ اردیبهشت',
    persianDay: '۱۰',
    persianMonth: 'اردیبهشت',
    timestamp: '2026-04-30T03:20:00.000Z',
    position: 0.72
  },
  {
    id: 'oxygen-drop-12-ordibehesht-a',
    durationMinutes: 9,
    persianDateLabel: '۱۲ اردیبهشت',
    persianDay: '۱۲',
    persianMonth: 'اردیبهشت',
    timestamp: '2026-05-02T02:00:00.000Z',
    position: 0.86
  },
  {
    id: 'oxygen-drop-12-ordibehesht-b',
    durationMinutes: 16,
    persianDateLabel: '۱۲ اردیبهشت',
    persianDay: '۱۲',
    persianMonth: 'اردیبهشت',
    timestamp: '2026-05-02T03:45:00.000Z',
    position: 0.93
  }
]

export const OXYGEN_DAY_EVENTS = [
  {
    id: 'sleep',
    title: 'خواب شبانه',
    label: 'خواب',
    timeRange: '۰۰:۰۰ - ۰۲:۱۵',
    timeSpan: '۰۰:۰۰ - ۰۲:۱۵',
    startHour: 0.0,
    endHour: 2.25,
    color: '#6B2DEC',
    highlightColor: 'rgba(107, 45, 236, 0.18)',
    toneBg: 'bg-purple-500/15',
    toneText: 'text-[#6B2DEC] dark:text-purple-400',
    icon: 'moon',
    desc: 'افت طبیعی ناشی از ریلکسیشن تنفسی'
  },
  {
    id: 'exercise',
    title: 'تمرین قدرتی و هوازی',
    label: 'فعالیت',
    timeRange: '۰۲:۴۵ - ۰۴:۱۵',
    timeSpan: '۰۲:۴۵ - ۰۴:۱۵',
    startHour: 2.75,
    endHour: 4.25,
    color: '#4DCE7C',
    highlightColor: 'rgba(77, 206, 124, 0.18)',
    toneBg: 'bg-emerald-500/15',
    toneText: 'text-[#4DCE7C] dark:text-emerald-400',
    icon: 'activity',
    desc: 'مصرف شدید اکسیژن بافت عضلانی'
  },
  {
    id: 'stress',
    title: 'فشار کاری و استرس',
    label: 'استرس',
    timeRange: '۰۴:۴۵ - ۰۵:۳۰',
    timeSpan: '۰۴:۴۵ - ۰۵:۳۰',
    startHour: 4.75,
    endHour: 5.5,
    color: '#639CF8',
    highlightColor: 'rgba(99, 156, 248, 0.18)',
    toneBg: 'bg-blue-500/15',
    toneText: 'text-[#639CF8] dark:text-blue-400',
    icon: 'bolt',
    desc: 'تنفس سطحی و تغییرات مقطعی'
  }
]

/**
 * Generates continuous 24-hour quarter-hourly readings.
 * Seamlessly anchors to real sensor readings when provided.
 */
export function generateDailyOxygenSeries({
  baseSpo2 = 98,
  minNightSpo2 = 94,
  seed = 42,
  readings = null
} = {}) {
  if (Array.isArray(readings) && readings.length >= 8) {
    return readings
  }

  const points = []
  let drift = 0

  // 96 intervals = 24 hours * 4 quarters
  for (let step = 0; step < 96; step++) {
    const hour = step * 0.25
    const hourStr = String(Math.floor(hour)).padStart(2, '0')
    const minuteStr = String(Math.floor((hour % 1) * 60)).padStart(2, '0')
    const timeLabel = `${hourStr}:${minuteStr}`

    // Simple deterministic pseudo-random variation
    const pseudoRandom = Math.sin(step * 0.45 + seed) * 0.5 + Math.cos(step * 0.22) * 0.5
    drift = drift * 0.82 + pseudoRandom * 0.35

    let value = baseSpo2 + drift

    // Nocturnal desaturation during sleep (23:30 - 07:15)
    if (hour >= 23.5 || hour <= 7.25) {
      value -= 1.8
      if (hour >= 2.0 && hour <= 4.0) {
        value = Math.min(value, minNightSpo2 + Math.abs(pseudoRandom) * 1.5)
      }
    } else if (hour >= 17.0 && hour <= 18.5) {
      // Workout dip
      const progress = (hour - 17.0) / 1.5
      value -= 2.2 * Math.sin(Math.PI * progress)
    } else if (hour >= 14.25 && hour <= 15.0) {
      // Stress mild dip
      value -= 0.9
    }

    // Normal waking fluctuations
    const boundedValue = Math.max(88, Math.min(99.5, Number(value.toFixed(1))))

    points.push({
      step,
      hour,
      time: timeLabel,
      persianTime: toPersianDigits(timeLabel),
      value: boundedValue,
      isSleep: hour >= 23.5 || hour <= 7.25,
      isExercise: hour >= 17.0 && hour <= 18.5,
      isStress: hour >= 14.25 && hour <= 15.0,
      isAlert: boundedValue < 95
    })
  }

  return points
}

/**
 * Quarter-hourly slice of the 24h curve that ends at the phone clock.
 * Points are reported with a window-relative `hour` (0 = window start) so the
 * chart can stop at "now" and leave the remaining hours empty.
 */
export function generateWindowedOxygenSeries({
  baseSpo2 = 98,
  minNightSpo2 = 94,
  seed = 42,
  window
} = {}) {
  if (!window) return []
  const source = generateDailyOxygenSeries({ baseSpo2, minNightSpo2, seed })
  const points = []
  const slots = Math.round(window.dataHours * 4)

  for (let i = 0; i <= slots; i++) {
    const hour = i / 4
    const clockHour = wrapHour(window.startHour + hour)
    const src = source[Math.round(clockHour * 4) % source.length]
    const time = formatClockHour(window.startHour + hour, { persian: false })
    points.push({
      ...src,
      step: i,
      hour,
      clockHour,
      time,
      persianTime: toPersianDigits(time)
    })
  }

  return points
}

/**
 * Period aggregate data for Weekly, Monthly, 6-Month charts.
 */
export function generatePeriodOxygenData(kind = 'weekly', nightMode = false) {
  const delta = nightMode ? -1.5 : 0

  if (kind === 'nightly') {
    return [
      { label: 'شنبه', value: Number((97.8 + delta).toFixed(1)) },
      { label: '۱ش', value: Number((97.4 + delta).toFixed(1)) },
      { label: '۲ش', value: Number((96.9 + delta).toFixed(1)) },
      { label: '۳ش', value: Number((96.2 + delta).toFixed(1)) },
      { label: '۴ش', value: Number((95.6 + delta).toFixed(1)) },
      { label: '۵ش', value: Number((96.0 + delta).toFixed(1)) },
      { label: 'جمعه', value: Number((96.6 + delta).toFixed(1)) }
    ]
  }

  if (kind === 'weekly') {
    return [
      { label: 'شنبه', value: Number((97.0 + delta).toFixed(1)) },
      { label: '۱ش', value: Number((97.2 + delta).toFixed(1)) },
      { label: '۲ش', value: Number((95.5 + delta).toFixed(1)) },
      { label: '۳ش', value: Number((96.0 + delta).toFixed(1)) },
      { label: '۴ش', value: Number((93.8 + delta).toFixed(1)) },
      { label: '۵ش', value: Number((96.4 + delta).toFixed(1)) },
      { label: 'جمعه', value: Number((94.5 + delta).toFixed(1)) }
    ]
  }

  if (kind === 'monthly') {
    return [
      { label: 'هفته ۱', value: Number((97.5 + delta).toFixed(1)) },
      { label: 'هفته ۲', value: Number((96.8 + delta).toFixed(1)) },
      { label: 'هفته ۳', value: Number((95.2 + delta).toFixed(1)) },
      { label: 'هفته ۴', value: Number((97.1 + delta).toFixed(1)) }
    ]
  }

  if (kind === 'sixMonths') {
    return [
      { label: 'فروردین', value: Number((96.8 + delta).toFixed(1)) },
      { label: 'اردیبهشت', value: Number((95.9 + delta).toFixed(1)) },
      { label: 'خرداد', value: Number((97.2 + delta).toFixed(1)) },
      { label: 'تیر', value: Number((96.4 + delta).toFixed(1)) },
      { label: 'مرداد', value: Number((97.0 + delta).toFixed(1)) },
      { label: 'شهریور', value: Number((97.5 + delta).toFixed(1)) }
    ]
  }

  return []
}

/**
 * Resolves current health state with intelligent fallback handling
 * sparse Health Connect measurements.
 */
export function resolveOxygenData({ telemetry, currentIso, clockWindow } = {}) {
  const bloodOxygen = telemetry?.bloodOxygen || {}
  const rawSpo2 = bloodOxygen.spo2
  const minNightSpo2 = bloodOxygen.minNightSpo2 ?? 94
  const hasData = Boolean(bloodOxygen.hasData && rawSpo2 != null)

  const spo2 = hasData ? Number(rawSpo2) : 98
  const status = getOxygenStatus(spo2)
  const seed = currentIso ? currentIso.split('-').reduce((acc, c) => acc + Number(c) || 0, 0) : 42

  const dailySeries = clockWindow
    ? generateWindowedOxygenSeries({ baseSpo2: spo2, minNightSpo2, seed, window: clockWindow })
    : generateDailyOxygenSeries({ baseSpo2: spo2, minNightSpo2, seed })

  // Derive aggregates
  const minToday = Math.min(...dailySeries.map(p => p.value))
  const maxToday = Math.max(...dailySeries.map(p => p.value))
  const avgToday = Math.round(dailySeries.reduce((s, p) => s + p.value, 0) / dailySeries.length)
  const lowEvents = dailySeries.filter(p => p.value < 90)
  const durationUnder90Minutes = lowEvents.length * 15
  const dropsCount = lowEvents.length > 0 ? Math.ceil(lowEvents.length / 2) : 0

  return {
    hasRealData: hasData,
    spo2,
    status,
    minNightSpo2,
    minToday,
    maxToday,
    avgToday,
    durationUnder90Minutes,
    dropsCount,
    dailySeries,
    dropsEvents: MOCK_OXYGEN_DROPS,
    events: OXYGEN_DAY_EVENTS,
    clockWindow: clockWindow || null
  }
}
