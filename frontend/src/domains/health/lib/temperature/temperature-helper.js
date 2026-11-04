/**
 * Pure domain logic for Nightly & Circadian Skin Temperature Telemetry
 * Derived from Health Connect & Wearable wrist temperature sensors.
 */

import { wrapHour, formatClockHour } from '../sample-clock-window.js'

export const TEMPERATURE_STATUSES = {
  stable: {
    id: 'stable',
    labelFa: 'پایدار در محدوده همیشگی',
    labelEn: 'Within Personal Baseline',
    color: '#10B981',
    bg: 'rgba(16, 185, 129, 0.1)',
    badgeBg: '#F3FAF8',
    badgeText: '#18B88A',
    insightFa: 'دمای پوست در محدوده طبیعی و پایدار؛ ریکاوری عضلانی و هورمونی بدون تنش التهابی.',
    insightEn: 'Skin temperature is stable within typical range; recovery optimal.'
  },
  elevated: {
    id: 'elevated',
    labelFa: 'افزایش ملایم دما',
    labelEn: 'Slightly Elevated',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.1)',
    badgeBg: '#FEF3C7',
    badgeText: '#D97706',
    insightFa: 'دمای پوستت دیشب کمی بالاتر از محدوده همیشگی‌ات بوده؛ احتمال التهاب تمرینی یا شام دیرهنگام.',
    insightEn: 'Skin temperature was slightly elevated; potential training strain or late meal.'
  },
  high_fever: {
    id: 'high_fever',
    labelFa: 'افزایش قابل‌توجه / التهاب',
    labelEn: 'High Deviation / Strain',
    color: '#EF4444',
    bg: 'rgba(239, 68, 68, 0.1)',
    badgeBg: '#FEE2E2',
    badgeText: '#DC2626',
    insightFa: 'انحراف دما بیش از ۱٫۰+ درجه؛ بررسی نشانه‌های خستگی مفرط، عفونت خفیف یا واکنش ایمنی.',
    insightEn: 'High deviation over +1.0°C; monitor for systemic fatigue or early illness.'
  },
  drop: {
    id: 'drop',
    labelFa: 'کاهش دما نسبت به پایه',
    labelEn: 'Lower Than Baseline',
    color: '#0284C7',
    bg: 'rgba(2, 132, 199, 0.1)',
    badgeBg: '#E0F2FE',
    badgeText: '#0284C7',
    insightFa: 'افت دما حین خواب عمیق؛ گردش خون محیطی و سیستم خنک‌سازی طبیعی بدن فعال بوده است.',
    insightEn: 'Temperature lower than baseline; healthy circadian heat-shedding during deep sleep.'
  }
}

export function getTemperatureStatus(delta) {
  if (delta == null || !Number.isFinite(delta)) return TEMPERATURE_STATUSES.stable
  if (delta > 1.0) return TEMPERATURE_STATUSES.high_fever
  if (delta > 0.4) return TEMPERATURE_STATUSES.elevated
  if (delta < -0.4) return TEMPERATURE_STATUSES.drop
  return TEMPERATURE_STATUSES.stable
}

export const TEMPERATURE_DAY_EVENTS = [
  {
    id: 'sleep',
    titleFa: 'خواب شبانه (اتساع عروقی)',
    titleEn: 'Sleep (Vasodilation)',
    timeRangeFa: '۰۰:۰۰ - ۰۲:۱۵',
    timeRangeEn: '00:00 - 02:15',
    deltaLabel: '+۰٫۲۸ °C',
    color: '#6B2DEC',
    startHour: 0,
    endHour: 2.25
  },
  {
    id: 'exercise',
    titleFa: 'تمرین ورزشی (جریان خون پوستی)',
    titleEn: 'Workout (Skin Perfusion)',
    timeRangeFa: '۰۲:۴۵ - ۰۴:۱۵',
    timeRangeEn: '02:45 - 04:15',
    deltaLabel: '+۰٫۸۵ °C',
    color: '#4DCE7C',
    startHour: 2.75,
    endHour: 4.25
  },
  {
    id: 'stress',
    titleFa: 'فشار کاری و استرس روزمره',
    titleEn: 'Mental Stress & Vasoconstriction',
    timeRangeFa: '۰۴:۴۵ - ۰۵:۳۰',
    timeRangeEn: '04:45 - 05:30',
    deltaLabel: '-۰٫۳۵ °C',
    color: '#639CF8',
    startHour: 4.75,
    endHour: 5.5
  }
]

export const TEMPERATURE_EDUCATIONAL_POINTS = [
  {
    titleFa: 'چرا دمای پوست با دمای مرکزی بدن فرق دارد؟',
    titleEn: 'Core vs Wrist Skin Temperature',
    descFa: 'ساعت‌های هوشمند دمای سطح مچ دست را پایش می‌کنند، نه دمای درونی دهان یا هسته بدن. در طول خواب، رگ‌های سطحی پوست باز می‌شوند تا حرارت اضافی را دفع کنند؛ بنابراین پوست گرم‌تر شده و دمای هسته کاهش می‌یابد.',
    descEn: 'Smartwatches measure wrist skin temperature, not core body temperature. During sleep, peripheral vasodilation sheds internal heat through the skin to facilitate deep sleep.'
  },
  {
    titleFa: 'محدودیت داده‌های Health Connect و ساعت‌ها',
    titleEn: 'Health Connect & Wearable Limitations',
    descFa: 'اندروید Health Connect و حسگرهای معتبر (Pixel Watch, Galaxy Watch, Apple Watch) معمولاً دمای پیوسته در روز ثبت نمی‌کنند؛ این سنسورها فقط در طول حداقل ۴ ساعت خواب مداوم شبانه انحراف دمای پوست از خط پایه را محاسبه می‌کنند.',
    descEn: 'Health Connect and smart wearables record skin temperature deviation primarily during sleep (requiring 4+ hours of consistent sleep telemetry) rather than continuous waking readings.'
  },
  {
    titleFa: 'کالیبراسیون و خط پایه فردی (Personal Baseline)',
    titleEn: 'Personal Baseline Calibration',
    descFa: 'الگوریتم برای ایجاد خط پایه شما نیاز به پایش ۳ تا ۵ شب متوالی دارد. انحراف‌های بین ۰٫۵- تا ۰٫۵+ کاملاً نرمال و بخشی از ریتم بیولوژیک طبیعی بدن هستند.',
    descEn: 'The algorithm requires 3-5 consecutive nights to establish your circadian baseline. Fluctuations within ±0.5°C reflect natural physiological cycles.'
  }
]

/**
 * Generates a consistent 6-hour timeline of temperature deviations (48 fine steps)
 */
export function generateDailyTemperatureSeries(seed = 42, targetDelta = 0.2) {  const points = []
  // 48 steps for 6 hours (every 7.5 min: 00:00 to 06:00)
  for (let step = 0; step < 48; step++) {
    const hour = (step / 47) * 6
    const hourInt = Math.floor(hour)
    const minInt = Math.floor((hour % 1) * 60)
    const timeStr = `${String(hourInt).padStart(2, '0')}:${String(minInt).padStart(2, '0')}`

    const isSleep = hour >= 0.5 && hour <= 2.25
    const isExercise = hour >= 2.75 && hour <= 4.25
    const isStress = hour >= 4.75 && hour <= 5.5

    // Circadian model
    let delta = 0
    if (isSleep) {
      // Warmest at night (heat dump)
      const progress = (hour - 0.5) / 1.75
      delta = targetDelta + 0.28 * Math.sin(Math.PI * progress) + ((step % 3) * 0.04 - 0.06)
    } else if (isExercise) {
      // High exertion rise
      const progress = (hour - 2.75) / 1.5
      delta = 0.65 + 0.45 * Math.sin(Math.PI * progress)
    } else if (isStress) {
      // Mild drop due to peripheral vasoconstriction
      delta = -0.32
    } else {
      // Daytime natural baseline
      const wakingProgress = hour / 6
      delta = -0.15 + 0.25 * Math.sin(Math.PI * wakingProgress) + ((step % 4) * 0.03 - 0.04)
    }

    // Clamp between -1.45 and +1.45 to match medical chart scale
    const clampedDelta = Math.max(-1.45, Math.min(1.45, Number(delta.toFixed(2))))
    const absTemp = Number((36.6 + clampedDelta).toFixed(2))

    points.push({
      time: timeStr,
      hour,
      delta: clampedDelta,
      absTemp,
      isSleep,
      isExercise,
      isStress,
      isAlert: Math.abs(clampedDelta) >= 1.0
    })
  }
  return points
}

function sampleTemperatureAt(source, domainHour) {
  const pos = Math.max(0, Math.min(source.length - 1, (domainHour / 6) * (source.length - 1)))
  const lo = Math.floor(pos)
  const hi = Math.min(source.length - 1, lo + 1)
  const t = pos - lo
  const a = source[lo]
  const b = source[hi]
  const delta = Number((a.delta + (b.delta - a.delta) * t).toFixed(2))
  const absTemp = Number((a.absTemp + (b.absTemp - a.absTemp) * t).toFixed(2))
  return {
    ...a,
    delta,
    absTemp,
    isAlert: Math.abs(delta) >= 1
  }
}

/**
 * 5-minute slice of the 6h circadian curve that ends at the phone clock.
 * The curve is compressed into the window's data span (last 3 hours) and
 * reported with a window-relative `hour`.
 */
export function generateWindowedTemperatureSeries({ seed = 42, targetDelta = 0.2, window } = {}) {
  if (!window) return []
  const source = generateDailyTemperatureSeries(seed, targetDelta)
  const slotsPerHour = 12
  const slots = Math.round(window.dataHours * slotsPerHour)
  const points = []

  for (let i = 0; i <= slots; i++) {
    const hour = i / slotsPerHour
    const src = sampleTemperatureAt(source, (hour / window.dataHours) * 6)
    const time = formatClockHour(window.startHour + hour, { persian: false })
    points.push({
      ...src,
      hour,
      clockHour: wrapHour(window.startHour + hour),
      time
    })
  }

  return points
}

/**
 * Multi-period trends (Weekly, Monthly, 6 Months)
 */
export function generatePeriodTemperatureData(period = 'weekly', isNightOnly = false) {
  if (period === 'weekly') {
    const days = [
      { labelFa: 'شنبه', labelEn: 'Sat', delta: 0.55 },
      { labelFa: 'یکشنبه', labelEn: 'Sun', delta: 0.42 },
      { labelFa: 'دوشنبه', labelEn: 'Mon', delta: 0.02 },
      { labelFa: 'سه‌شنبه', labelEn: 'Tue', delta: 0.25 },
      { labelFa: 'چهارشنبه', labelEn: 'Wed', delta: -0.10 },
      { labelFa: 'پنج‌شنبه', labelEn: 'Thu', delta: 0.55 },
      { labelFa: 'جمعه', labelEn: 'Fri', delta: 0.28 }
    ]
    return days.map(d => ({
      ...d,
      delta: isNightOnly ? Number((d.delta + 0.12).toFixed(2)) : d.delta,
      value: isNightOnly ? Number((d.delta + 0.12).toFixed(2)) : d.delta,
      unit: '°C'
    }))
  }

  if (period === 'monthly') {
    const weeks = [
      { labelFa: 'هفته ۱', labelEn: 'W1', delta: 0.34 },
      { labelFa: 'هفته ۲', labelEn: 'W2', delta: 0.18 },
      { labelFa: 'هفته ۳', labelEn: 'W3', delta: 0.06 },
      { labelFa: 'هفته ۴', labelEn: 'W4', delta: 0.42 },
      { labelFa: 'هفته ۵', labelEn: 'W5', delta: -0.08 }
    ]
    return weeks.map(w => ({
      ...w,
      delta: isNightOnly ? Number((w.delta + 0.1).toFixed(2)) : w.delta,
      value: isNightOnly ? Number((w.delta + 0.1).toFixed(2)) : w.delta,
      unit: '°C'
    }))
  }

  if (period === 'sixMonths') {
    const months = [
      { labelFa: 'اسفند', labelEn: 'Mar', delta: 0.36 },
      { labelFa: 'فروردین', labelEn: 'Apr', delta: 0.12 },
      { labelFa: 'اردیبهشت', labelEn: 'May', delta: -0.28 },
      { labelFa: 'خرداد', labelEn: 'Jun', delta: -0.44 },
      { labelFa: 'تیر', labelEn: 'Jul', delta: -0.16 },
      { labelFa: 'مرداد', labelEn: 'Aug', delta: 0.30 }
    ]
    return months.map(m => ({
      ...m,
      delta: isNightOnly ? Number((m.delta + 0.15).toFixed(2)) : m.delta,
      value: isNightOnly ? Number((m.delta + 0.15).toFixed(2)) : m.delta,
      unit: '°C'
    }))
  }

  return []
}

/**
 * Resolves comprehensive temperature data combining live/backend telemetry with fallbacks
 */
export function resolveTemperatureData({ telemetry, currentIso, clockWindow } = {}) {
  const baselineCelsius = 36.6
  const hasTelemetry = telemetry?.skinTemperature?.hasData && telemetry?.skinTemperature?.deltaCelsius != null
  const deltaCelsius = hasTelemetry ? telemetry.skinTemperature.deltaCelsius : 0.2
  const status = getTemperatureStatus(deltaCelsius)
  const currentTemp = Number((baselineCelsius + deltaCelsius).toFixed(1))

  const dailySeries = clockWindow
    ? generateWindowedTemperatureSeries({ targetDelta: deltaCelsius, window: clockWindow })
    : generateDailyTemperatureSeries(42, deltaCelsius)
  const nightReadings = dailySeries.filter(p => p.isSleep)
  const dayReadings = dailySeries.filter(p => !p.isSleep)

  const nightAvg = nightReadings.length
    ? Number((nightReadings.reduce((sum, p) => sum + p.delta, 0) / nightReadings.length).toFixed(2))
    : deltaCelsius

  const dayAvg = dayReadings.length
    ? Number((dayReadings.reduce((sum, p) => sum + p.delta, 0) / dayReadings.length).toFixed(2))
    : -0.05

  const baselineDiff = Number(((dayAvg + nightAvg) / 2).toFixed(2))

  return {
    hasData: hasTelemetry,
    deltaCelsius,
    baselineCelsius,
    currentTemp,
    status,
    nightAvg,
    dayAvg,
    baselineDiff,
    dailySeries,
    events: TEMPERATURE_DAY_EVENTS,
    educationalPoints: TEMPERATURE_EDUCATIONAL_POINTS,
    clockWindow: clockWindow || null
  }
}
