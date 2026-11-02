/**
 * Helper and calculation model for Steps & Mobility Details
 * Adapted from Delband activity and Health Connect architecture
 */

import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const STEPS_PALETTE = {
  ink: '#0A090A',
  muted: '#777677',
  surface: '#F7F7F7',
  green: '#4DCE7C',
  greenDeep: '#23A26D',
  greenTint: '#EAF9F1',
  amber: '#FFB71B',
  blue: '#41B0F1',
  violet: '#8B5BE8',
  rose: '#E5484D',
  teal: '#12A594',
  track: '#ECECEE',
}

export const STEPS_GOAL_KINDS = {
  steps: {
    id: 'steps',
    label: 'قدم',
    unit: 'قدم',
    icon: 'steps',
    color: STEPS_PALETTE.greenDeep,
    min: 4000,
    max: 20000,
    step: 500,
    presets: [6000, 8000, 10000, 12000],
    defaultGoal: 10000,
  },
  distance: {
    id: 'distance',
    label: 'مسافت',
    unit: 'کیلومتر',
    icon: 'distance',
    color: STEPS_PALETTE.blue,
    min: 2,
    max: 15,
    step: 0.5,
    presets: [3, 5, 7, 10],
    defaultGoal: 7,
  },
  calories: {
    id: 'calories',
    label: 'کالری',
    unit: 'کیلوکالری',
    icon: 'flame',
    color: STEPS_PALETTE.amber,
    min: 150,
    max: 900,
    step: 25,
    presets: [250, 350, 450, 600],
    defaultGoal: 450,
  },
  activeMinutes: {
    id: 'activeMinutes',
    label: 'دقایق فعال',
    unit: 'دقیقه',
    icon: 'timer',
    color: STEPS_PALETTE.violet,
    min: 15,
    max: 180,
    step: 5,
    presets: [30, 45, 60, 90],
    defaultGoal: 60,
  },
}

export const STEPS_HOURLY_DEMO = [
  { hour: 0, steps: 0 },
  { hour: 1, steps: 0 },
  { hour: 2, steps: 0 },
  { hour: 3, steps: 0 },
  { hour: 4, steps: 0 },
  { hour: 5, steps: 0 },
  { hour: 6, steps: 120 },
  { hour: 7, steps: 640 },
  { hour: 8, steps: 980 },
  { hour: 9, steps: 310 },
  { hour: 10, steps: 220 },
  { hour: 11, steps: 180 },
  { hour: 12, steps: 520 },
  { hour: 13, steps: 760 },
  { hour: 14, steps: 240 },
  { hour: 15, steps: 150 },
  { hour: 16, steps: 190 },
  { hour: 17, steps: 430 },
  { hour: 18, steps: 890 },
  { hour: 19, steps: 560 },
  { hour: 20, steps: 310 },
  { hour: 21, steps: 0 },
  { hour: 22, steps: 0 },
  { hour: 23, steps: 0 },
]

export const STEPS_CADENCE_DEMO = [
  0, 0, 0, 0, 0, 0, 58, 104, 118, 66, 52, 44,
  88, 112, 54, 38, 46, 82, 116, 96, 62, 0, 0, 0,
]

export const STEPS_DAILY_BADGES = [
  {
    id: 'early_bird',
    title: 'سحرخیز',
    requirement: '۵۰۰ قدم پیش از ساعت ۸ صبح',
    icon: 'sun',
    color: '#E8A400',
    progress: 1,
    earnedAt: '۰۷:۴۲',
    detail: 'حرکت در ساعت اول بیداری، ریتم شبانه‌روزی را تثبیت می‌کند و افت انرژی بعدازظهر را کمتر می‌کند.',
  },
  {
    id: 'after_lunch',
    title: 'ناهارگرد',
    requirement: 'پیاده‌روی تا یک ساعت پس از ناهار',
    icon: 'meal',
    color: '#41B0F1',
    progress: 1,
    earnedAt: '۱۳:۲۰',
    detail: 'ده دقیقه راه رفتن بعد از وعده، بیشترین اثر را روی قند خون پس از غذا دارد.',
  },
  {
    id: 'brisk',
    title: 'تندرو',
    requirement: '۲۰ دقیقه با آهنگ بالای ۱۰۰ قدم در دقیقه',
    icon: 'bolt',
    color: '#23A26D',
    progress: 1,
    earnedAt: '۱۸:۳۵',
    detail: 'پیاده‌روی تند همان فعالیت هوازی با شدت متوسط است و ریکاوری قلب را تسریع می‌کند.',
  },
  {
    id: 'unbroken',
    title: 'بی‌وقفه',
    requirement: 'هیچ بازه‌ی دو ساعته‌ی بی‌حرکت',
    icon: 'repeat',
    color: '#12A594',
    progress: 0.72,
    detail: 'شکستن نشستن‌های طولانی، مستقل از مجموع قدم روز، قند خون را تنظیم می‌کند.',
  },
  {
    id: 'goal',
    title: 'هدف‌زن',
    requirement: 'رسیدن به هدف روزانه',
    icon: 'trophy',
    color: '#8B5BE8',
    progress: 0.65,
    detail: 'هدف روزانه انطباق‌پذیری عصبی-عضلانی و پایداری عادت را تضمین می‌کند.',
  },
  {
    id: 'beyond',
    title: 'فراتر',
    requirement: '۱۲۰ درصد هدف روزانه',
    icon: 'flame',
    color: '#E5484D',
    progress: 0.54,
    detail: 'روزهای فراتر از هدف، میانگین استقامت و ظرفیت قلبی-تنفسی هفتگی را ارتقا می‌دهند.',
  },
]

export const STEPS_MONTHLY_BADGES = [
  {
    id: 'full_week',
    title: 'هفته‌ی کامل',
    requirement: 'هفت روز پیاپی رسیدن به هدف',
    icon: 'calendar',
    color: '#23A26D',
    progress: 1,
    earnedAt: '۱۲ مرداد',
    detail: 'پیوستگی هفت‌روزه بهترین پیش‌بینی‌کننده ماندگاری عادت ورزشی است.',
  },
  {
    id: 'hundred_km',
    title: 'صد کیلومتر',
    requirement: '۱۰۰ کیلومتر پیاده‌روی در ماه',
    icon: 'distance',
    color: '#41B0F1',
    progress: 1,
    earnedAt: '۲۱ مرداد',
    detail: 'حداقل ۳٫۵ کیلومتر پیاده‌روی روزانه برای ارتقای سلامت عروق محیطی.',
  },
  {
    id: 'twenty_active',
    title: 'بیست روز فعال',
    requirement: '۲۰ روز ثبت فعالیت در ماه',
    icon: 'check',
    color: '#8B5BE8',
    progress: 0.9,
    detail: 'ثبات ماهانه ضامن حفظ توده عضلانی و جلوگیری از سندرم سفتی مفصلی است.',
  },
  {
    id: 'record_breaker',
    title: 'رکوردشکن',
    requirement: 'عبور از بهترین ماه پیشین',
    icon: 'trendingUp',
    color: '#E5484D',
    progress: 0.93,
    detail: 'بهترین ماه فعلی‌ات ۹٬۱۰۰ قدم میانگین بوده است.',
  },
]

export const STEPS_DEFAULT_LOG = [
  {
    id: 'log_morning',
    time: '۰۷:۱۰',
    title: 'پیاده‌روی صبحگاهی',
    steps: 1240,
    cadence: 104,
    color: '#E8A400',
    icon: 'sun',
  },
  {
    id: 'log_commute',
    time: '۱۱:۴۵',
    title: 'تردد در محیط کار',
    steps: 680,
    cadence: 58,
    color: '#41B0F1',
    icon: 'briefcase',
  },
  {
    id: 'log_lunch',
    time: '۱۳:۱۰',
    title: 'پیاده‌روی بعد از ناهار',
    steps: 1280,
    cadence: 112,
    color: '#12A594',
    icon: 'meal',
  },
  {
    id: 'log_errand',
    time: '۱۵:۱۰',
    title: 'خرید و کارهای بیرون',
    steps: 1850,
    cadence: 82,
    color: '#8B5BE8',
    icon: 'shoppingBag',
  },
  {
    id: 'log_park',
    time: '۱۸:۲۰',
    title: 'دویدن سبک در پارک',
    steps: 1450,
    cadence: 116,
    color: '#23A26D',
    icon: 'tree',
  },
]

export function stepsDistanceFor(steps) {
  return Number(((steps || 0) * 0.00075).toFixed(1))
}

export function stepsCaloriesFor(steps) {
  return Math.round((steps || 0) * 0.04)
}

export function stepsActiveMinutesFor(steps, avgCadence = 90) {
  if (!steps || avgCadence <= 0) return 0
  return Math.round(steps / avgCadence)
}

export function stepsFormatNumber(val) {
  if (val == null || isNaN(val)) return '۰'
  return toPersianDigits(Math.round(val).toLocaleString())
}

export function stepsFormatDecimal(val, digits = 1) {
  if (val == null || isNaN(val)) return '۰'
  return toPersianDigits(Number(val).toFixed(digits)).replace('.', '٫')
}

export function stepsWeekdayFull(short) {
  const map = {
    'ش': 'شنبه',
    'ی': 'یکشنبه',
    'د': 'دوشنبه',
    'س': 'سه‌شنبه',
    'چ': 'چهارشنبه',
    'پ': 'پنجشنبه',
    'ج': 'جمعه',
  }
  return map[short] || short
}

export function stepsPaceZone(cadence) {
  const val = Number(cadence || 0)
  if (val === 0) return { label: 'بدون حرکت', color: STEPS_PALETTE.muted }
  if (val < 60) return { label: 'قدم‌زدن آرام', color: STEPS_PALETTE.blue }
  if (val < 100) return { label: 'پیاده‌روی معمولی', color: STEPS_PALETTE.amber }
  return { label: 'پیاده‌روی تند', color: STEPS_PALETTE.greenDeep }
}

/**
 * Builds standard 24-hour distribution curve when fine-grained sensor data is absent
 */
export function generateSyntheticHourlySteps(totalSteps) {
  const target = Math.max(0, Number(totalSteps) || 0)
  const baseSum = STEPS_HOURLY_DEMO.reduce((sum, h) => sum + h.steps, 0)
  const scale = baseSum > 0 ? target / baseSum : 0
  return STEPS_HOURLY_DEMO.map(h => ({
    hour: h.hour,
    steps: Math.round(h.steps * scale),
  }))
}
