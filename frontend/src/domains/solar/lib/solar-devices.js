import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const SOLAR_DEVICES = [
  {
    id: 'device_stand_1',
    name: 'دستگاه ایستاده ۱ (Smart Turbo)',
    shortName: 'ایستاده ۱',
    type: 'stand',
    lamps: '۵۲ لامپ توربو فرابنفش',
    uvMax: 9,
    accent: '#F59E0B',
    badge: 'توربو',
  },
  {
    id: 'device_lie_2',
    name: 'دستگاه خوابیده ۲ (Collagen Relax)',
    shortName: 'خوابیده ۲',
    type: 'lie',
    lamps: '۴۸ لامپ کلاژن‌ساز و UV',
    uvMax: 7,
    accent: '#EC4899',
    badge: 'کلاژن',
  },
]

export const SOLAR_PROGRESSION_STEPS = [
  { stage: 1, sessions: 'جلسه ۱ و ۲', minutes: 6, label: 'تست تحمل پوست و آماده‌سازی اولیه', uv: 5, spf: 30 },
  { stage: 2, sessions: 'جلسه ۳ و ۴', minutes: 8, label: 'تحریک تولید ملانین پایه', uv: 6, spf: 30 },
  { stage: 3, sessions: 'جلسه ۵ و ۶', minutes: 10, label: 'تثبیت رنگ طلایی یکدست', uv: 7, spf: 15 },
  { stage: 4, sessions: 'جلسه ۷ به بعد', minutes: 12, label: 'برنزه‌سازی عمیق و درخشان', uv: 8, spf: 15 },
]

export function getRecommendedSolarMinutes(sessionIndex = 1) {
  if (sessionIndex <= 2) return 6
  if (sessionIndex <= 4) return 8
  if (sessionIndex <= 6) return 10
  if (sessionIndex <= 8) return 12
  return 15
}

export function checkIntervalSafety(lastVisitDate, targetDate) {
  if (!lastVisitDate || !targetDate) return { safe: true, diffHours: 999 }
  const d1 = new Date(lastVisitDate)
  const d2 = new Date(targetDate)
  const diffHours = Math.round(Math.abs(d2 - d1) / (1000 * 60 * 60))
  const safe = diffHours >= 48
  return {
    safe,
    diffHours,
    message: safe
      ? 'فاصله استراحت پوست (بیش از ۴۸ ساعت) رعایت شده است.'
      : `هشدار ایمنی: فاصله با جلسه قبل حدود ${toPersianDigits(diffHours)} ساعت است (حداقل ۴۸ ساعت ریکاوری توصیه می‌شود).`,
  }
}

/**
 * Generates regular slots (e.g. from 09:00 to 21:40 in 20-min intervals)
 */
export function generateTimeSlots(startHour = 9, endHour = 22, intervalMinutes = 20) {
  const slots = []
  for (let h = startHour; h < endHour; h++) {
    for (let m = 0; m < 60; m += intervalMinutes) {
      const startH = String(h).padStart(2, '0')
      const startM = String(m).padStart(2, '0')
      const startTime = `${startH}:${startM}`

      const totalEnd = h * 60 + m + intervalMinutes
      const endH = String(Math.floor(totalEnd / 60)).padStart(2, '0')
      const endM = String(totalEnd % 60).padStart(2, '0')
      const endTime = `${endH}:${endM}`

      slots.push({
        id: `slot_${startH}_${startM}`,
        startTime,
        endTime,
        startTimeFa: toPersianDigits(startTime),
        endTimeFa: toPersianDigits(endTime),
        hour: h,
        minute: m,
      })
    }
  }
  return slots
}

// Persian week order (Saturday first). `day` is the JS getDay() number, so closing-days and the
// strip both read the same key the backend stores.
export const SOLAR_WEEKDAYS = [
  { day: 6, labelFa: 'شنبه', shortFa: 'ش' },
  { day: 0, labelFa: 'یکشنبه', shortFa: 'ی' },
  { day: 1, labelFa: 'دوشنبه', shortFa: 'د' },
  { day: 2, labelFa: 'سهشنبه', shortFa: 'س' },
  { day: 3, labelFa: 'چهارشنبه', shortFa: 'چ' },
  { day: 4, labelFa: 'پنجشنبه', shortFa: 'پ' },
  { day: 5, labelFa: 'جمعه', shortFa: 'ج' },
]

export const SOLAR_SLOT_OPTIONS = [10, 15, 20, 30, 60]
export const SOLAR_HOUR_OPTIONS = Array.from({ length: 19 }, (_, i) => i + 5) // 5:00 … 23:00

export const SOLAR_DEFAULT_SETTINGS = {
  openHour: 9,
  closeHour: 22,
  slotMinutes: 20,
  closedWeekdays: [],
}

export const SOLAR_BLOCK_REASONS = ['سرویس و نگهداری', 'نظافت و ضدعفونی', 'استفاده شخصی', 'تعطیلی موقت']

export function shiftISODate(isoDate, deltaDays) {
  const d = new Date((isoDate || todayISO()) + 'T12:00:00')
  d.setDate(d.getDate() + Number(deltaDays || 0))
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

export function weekdayOfISO(isoDate) {
  return new Date(isoDate + 'T12:00:00').getDay()
}

export function weekdayLabelFa(isoDate) {
  return SOLAR_WEEKDAYS.find(w => w.day === weekdayOfISO(isoDate))?.labelFa || ''
}

export function normalizeSolarSettings(raw) {
  const openHour = Number(raw?.openHour)
  const closeHour = Number(raw?.closeHour)
  const slotMinutes = Number(raw?.slotMinutes)
  return {
    openHour: Number.isFinite(openHour) && openHour >= 0 && openHour <= 24 ? openHour : SOLAR_DEFAULT_SETTINGS.openHour,
    closeHour: Number.isFinite(closeHour) && closeHour > 0 && closeHour <= 24 ? closeHour : SOLAR_DEFAULT_SETTINGS.closeHour,
    slotMinutes: SOLAR_SLOT_OPTIONS.includes(slotMinutes) ? slotMinutes : SOLAR_DEFAULT_SETTINGS.slotMinutes,
    closedWeekdays: Array.isArray(raw?.closedWeekdays)
      ? [...new Set(raw.closedWeekdays.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
      : [],
  }
}

export function isClosedOnDate(settings, isoDate) {
  return Boolean(settings?.closedWeekdays?.includes(weekdayOfISO(isoDate)))
}

// The dates a weekly series lands on, so the booking sheet can preview before it is sent.
export function solarSeriesDates({ startDate, weeks = 2, everyWeeks = 1, skipDates = [] } = {}) {
  if (!startDate) return []
  const step = Math.max(1, Number(everyWeeks) || 1) * 7
  const count = Math.max(1, Math.min(26, Number(weeks) || 1))
  const skip = new Set(Array.isArray(skipDates) ? skipDates : [])
  const dates = []
  for (let i = 0; i < count; i++) {
    const date = shiftISODate(startDate, i * step)
    if (!skip.has(date)) dates.push(date)
  }
  return dates
}

