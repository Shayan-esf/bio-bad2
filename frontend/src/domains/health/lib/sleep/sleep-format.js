/**
 * Pure sleep constants and time/duration formatters.
 * Extracted from sleep-model.js to keep core analytics concise and readable.
 */
import { fmtNum } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'

export const BASE_SLEEP_NEED_MINUTES = 450 // 7.5 hours baseline for active adults

export const NAP_PRESETS = [
  { minutes: 15, labelFa: 'چرت سریع (۱۵ دقیقه)', labelEn: 'Power Nap (15m)', descFa: 'تجدید هوشیاری بدون ورود به خواب سنگین', icon: 'bolt' },
  { minutes: 25, labelFa: 'چرت بازیابی هوشیاری (۲۵ دقیقه)', labelEn: 'Alertness Reset (25m)', descFa: 'بهینه‌سازی تمرکز و پاکسازی آدنوزین مغز', icon: 'sparkles' },
  { minutes: 45, labelFa: 'چرت ریکاوری عضلانی (۴۵ دقیقه)', labelEn: 'Muscle Recovery (45m)', descFa: 'ترشح هورمون رشد و ترمیم فیبرهای آسیب‌دیده', icon: 'dumbbell' },
  { minutes: 90, labelFa: 'چرخه کامل خواب (۹۰ دقیقه)', labelEn: 'Full Sleep Cycle (90m)', descFa: 'یک سیکل کامل NREM و REM برای بازسازی عصب و عضله', icon: 'moon' },
]

export const SLEEP_QUALITY_OPTIONS = [
  { id: 'excellent', score: 100, labelFa: 'عالی و عمیق', labelEn: 'Deep & Restorative', icon: 'sparkles', tone: '#10B981', stars: 5 },
  { id: 'good', score: 85, labelFa: 'خوب و پیوسته', labelEn: 'Solid & Rested', icon: 'check', tone: '#0284C7', stars: 4 },
  { id: 'fair', score: 70, labelFa: 'معمولی با وقفه', labelEn: 'Fair / Fragmented', icon: 'clock', tone: '#F59E0B', stars: 3 },
  { id: 'poor', score: 50, labelFa: 'ناآرام و سطحی', labelEn: 'Light / Restless', icon: 'cloud', tone: '#FB923C', stars: 2 },
  { id: 'terrible', score: 30, labelFa: 'بی‌خوابی و فرسوده', labelEn: 'Very Poor / Drained', icon: 'warning', tone: '#EF4444', stars: 1 },
]

export const SLEEP_FACTORS = [
  { id: 'dark_room', labelFa: 'اتاق خنک و تاریک', labelEn: 'Dark & Cool Room', positive: true, icon: 'moon' },
  { id: 'no_screens', labelFa: 'قطع اسکرین قبل خواب', labelEn: 'No Screens 1h Prior', positive: true, icon: 'sparkles' },
  { id: 'magnesium', labelFa: 'مصرف منیزیم / جوشان', labelEn: 'Magnesium Supplement', positive: true, icon: 'pill' },
  { id: 'hot_shower', labelFa: 'دوش آب گرم قبل خواب', labelEn: 'Warm Shower / Sauna', positive: true, icon: 'drop' },
  { id: 'late_caffeine', labelFa: 'کافئین در ساعات پایانی', labelEn: 'Late Caffeine', positive: false, icon: 'coffee' },
  { id: 'heavy_meal', labelFa: 'غذای سنگین شبانه', labelEn: 'Late Heavy Meal', positive: false, icon: 'utensils' },
  { id: 'mental_stress', labelFa: 'مشغله ذهنی یا استرس', labelEn: 'Mental Stress / Work', positive: false, icon: 'warning' },
  { id: 'late_screen', labelFa: 'کار با گوشی در رختخواب', labelEn: 'Screen in Bed', positive: false, icon: 'phone' },
]

/**
 * Converts "HH:mm" 24h string into minutes from midnight (0 - 1439).
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return 0
  const parts = timeStr.split(':').map(Number)
  const h = Number.isFinite(parts[0]) ? Math.max(0, Math.min(23, parts[0])) : 0
  const m = Number.isFinite(parts[1]) ? Math.max(0, Math.min(59, parts[1])) : 0
  return h * 60 + m
}

/**
 * Converts minutes from midnight into "HH:mm" formatted 24h string.
 */
export function formatMinutesToTime(totalMins) {
  const normalized = ((Math.round(totalMins) % 1440) + 1440) % 1440
  const h = Math.floor(normalized / 60)
  const m = normalized % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/**
 * Calculates net elapsed sleep duration between bedTime and wakeTime.
 * Handles crossing midnight cleanly (e.g. 23:30 to 07:15 = 465 mins / 7h 45m).
 */
export function calcSleepDurationMinutes(bedTimeStr, wakeTimeStr) {
  if (!bedTimeStr || !wakeTimeStr) return 0
  const bedM = parseTimeToMinutes(bedTimeStr)
  const wakeM = parseTimeToMinutes(wakeTimeStr)
  if (wakeM >= bedM) return wakeM - bedM
  return (1440 - bedM) + wakeM
}

/**
 * Formats duration in minutes to natural localized string (e.g. «۷ ساعت و ۳۰ دقیقه»).
 */
export function formatDurationFa(minutes) {
  const m = Math.max(0, Math.round(minutes || 0))
  const hrs = Math.floor(m / 60)
  const mins = m % 60
  if (hrs > 0 && mins > 0) return `${toPersianDigits(hrs)} ساعت و ${toPersianDigits(mins)} دقیقه`
  if (hrs > 0) return `${toPersianDigits(hrs)} ساعت`
  return `${toPersianDigits(mins)} دقیقه`
}

/**
 * Localized format duration in hours and minutes.
 */
export function formatDuration(minutes) {
  if (baseLang(getLang()) === 'fa') return formatDurationFa(minutes)
  const m = Math.max(0, Math.round(minutes || 0))
  const hrs = Math.floor(m / 60)
  const mins = m % 60
  if (hrs > 0 && mins > 0) return t('{0}h {1}m', fmtNum(hrs), fmtNum(mins))
  if (hrs > 0) return t('{0}h', fmtNum(hrs))
  return t('{0}m', fmtNum(mins))
}

/**
 * Formats duration in minutes to compact string (e.g. «۷:۳۰ س»).
 */
export function formatDurationCompactFa(minutes) {
  const m = Math.max(0, Math.round(minutes || 0))
  const hrs = Math.floor(m / 60)
  const mins = m % 60
  return `${toPersianDigits(hrs)}:${String(mins).padStart(2, '0')} س`
}
