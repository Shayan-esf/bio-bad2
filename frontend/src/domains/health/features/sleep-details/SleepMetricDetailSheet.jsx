import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO, isoOf } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'

const WEEKDAYS_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
const WEEKDAYS_EN = ['Sa', 'Su', 'Mo', 'Tu', 'We', 'Th', 'Fr']

// Calibrated Historical Trend Series for all 6 metrics
const METRIC_TREND_DATA = {
  duration: {
    week: [
      { label: 'ش', value: 92, reading: '۷:۲۰ س' },
      { label: 'ی', value: 86, reading: '۶:۵۵ س' },
      { label: 'د', value: 90, reading: '۷:۱۰ س' },
      { label: 'س', value: 92, reading: '۷:۲۰ س' },
      { label: 'چ', value: 95, reading: '۷:۳۵ س' },
      { label: 'پ', value: 92, reading: '۷:۲۰ س' },
      { label: 'ج', value: 97, reading: '۷:۴۵ س' },
    ],
    month: [
      { label: 'هفته اول', value: 91, reading: '۷:۱۵ س' },
      { label: 'هفته دوم', value: 93, reading: '۷:۲۵ س' },
      { label: 'هفته سوم', value: 93, reading: '۷:۲۵ س' },
      { label: 'هفته چهارم', value: 96, reading: '۷:۴۰ س' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 86, reading: '۶:۵۰ س' },
      { label: 'فروردین', value: 88, reading: '۷:۰۰ س' },
      { label: 'اردیبهشت', value: 90, reading: '۷:۱۰ س' },
      { label: 'خرداد', value: 91, reading: '۷:۱۵ س' },
      { label: 'تیر', value: 94, reading: '۷:۳۰ س' },
      { label: 'مرداد', value: 98, reading: '۷:۵۰ س' },
    ],
  },
  continuity: {
    week: [
      { label: 'ش', value: 88, reading: '۸۸٪ بازدهی' },
      { label: 'ی', value: 84, reading: '۸۴٪ بازدهی' },
      { label: 'د', value: 89, reading: '۸۹٪ بازدهی' },
      { label: 'س', value: 91, reading: '۹۱٪ بازدهی' },
      { label: 'چ', value: 90, reading: '۹۰٪ بازدهی' },
      { label: 'پ', value: 88, reading: '۸۸٪ بازدهی' },
      { label: 'ج', value: 92, reading: '۹۲٪ بازدهی' },
    ],
    month: [
      { label: 'هفته اول', value: 86, reading: '۸۶٪' },
      { label: 'هفته دوم', value: 88, reading: '۸۸٪' },
      { label: 'هفته سوم', value: 89, reading: '۸۹٪' },
      { label: 'هفته چهارم', value: 92, reading: '۹۲٪' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 80, reading: '۸۰٪' },
      { label: 'فروردین', value: 83, reading: '۸۳٪' },
      { label: 'اردیبهشت', value: 85, reading: '۸۵٪' },
      { label: 'خرداد', value: 88, reading: '۸۸٪' },
      { label: 'تیر', value: 90, reading: '۹۰٪' },
      { label: 'مرداد', value: 93, reading: '۹۳٪' },
    ],
  },
  timing: {
    week: [
      { label: 'ش', value: 90, reading: 'انحراف ۱۵د' },
      { label: 'ی', value: 88, reading: 'انحراف ۲۰د' },
      { label: 'د', value: 92, reading: 'انحراف ۱۲د' },
      { label: 'س', value: 94, reading: 'انحراف ۸د' },
      { label: 'چ', value: 93, reading: 'انحراف ۱۰د' },
      { label: 'پ', value: 89, reading: 'انحراف ۱۸د' },
      { label: 'ج', value: 94, reading: 'انحراف ۸د' },
    ],
    month: [
      { label: 'هفته اول', value: 89, reading: '۹۰٪' },
      { label: 'هفته دوم', value: 91, reading: '۹۱٪' },
      { label: 'هفته سوم', value: 92, reading: '۹۲٪' },
      { label: 'هفته چهارم', value: 94, reading: '۹۴٪' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 84, reading: '۸۴٪' },
      { label: 'فروردین', value: 86, reading: '۸۶٪' },
      { label: 'اردیبهشت', value: 89, reading: '۸۹٪' },
      { label: 'خرداد', value: 90, reading: '۹۰٪' },
      { label: 'تیر', value: 92, reading: '۹۲٪' },
      { label: 'مرداد', value: 95, reading: '۹۵٪' },
    ],
  },
  need: {
    week: [
      { label: 'ش', value: 88, reading: '۸:۰۰ س' },
      { label: 'ی', value: 82, reading: '۸:۲۰ س' },
      { label: 'د', value: 89, reading: '۸:۰۵ س' },
      { label: 'س', value: 94, reading: '۸:۱۵ س' },
      { label: 'چ', value: 91, reading: '۸:۱۰ س' },
      { label: 'پ', value: 87, reading: '۸:۲۵ س' },
      { label: 'ج', value: 94, reading: '۸:۱۵ س' },
    ],
    month: [
      { label: 'هفته اول', value: 88, reading: '۸:۱۰ س' },
      { label: 'هفته دوم', value: 90, reading: '۸:۱۵ س' },
      { label: 'هفته سوم', value: 92, reading: '۸:۲۰ س' },
      { label: 'هفته چهارم', value: 94, reading: '۸:۱۵ س' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 82, reading: '۷:۵۰ س' },
      { label: 'فروردین', value: 85, reading: '۸:۰۰ س' },
      { label: 'اردیبهشت', value: 88, reading: '۸:۱۰ س' },
      { label: 'خرداد', value: 90, reading: '۸:۱۵ س' },
      { label: 'تیر', value: 92, reading: '۸:۲۰ س' },
      { label: 'مرداد', value: 95, reading: '۸:۱۵ س' },
    ],
  },
  stress: {
    week: [
      { label: 'ش', value: 76, reading: 'HRV: ۵۸ms' },
      { label: 'ی', value: 72, reading: 'HRV: ۵۴ms' },
      { label: 'د', value: 80, reading: 'HRV: ۶۲ms' },
      { label: 'س', value: 84, reading: 'HRV: ۶۵ms' },
      { label: 'چ', value: 82, reading: 'HRV: ۶۴ms' },
      { label: 'پ', value: 78, reading: 'HRV: ۶۰ms' },
      { label: 'ج', value: 86, reading: 'HRV: ۶۸ms' },
    ],
    month: [
      { label: 'هفته اول', value: 78, reading: '۶۰ms' },
      { label: 'هفته دوم', value: 80, reading: '۶۲ms' },
      { label: 'هفته سوم', value: 83, reading: '۶۵ms' },
      { label: 'هفته چهارم', value: 86, reading: '۶۸ms' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 72, reading: '۵۴ms' },
      { label: 'فروردین', value: 75, reading: '۵۷ms' },
      { label: 'اردیبهشت', value: 78, reading: '۶۰ms' },
      { label: 'خرداد', value: 81, reading: '۶۳ms' },
      { label: 'تیر', value: 84, reading: '۶۶ms' },
      { label: 'مرداد', value: 87, reading: '۷۰ms' },
    ],
  },
  recovery: {
    week: [
      { label: 'ش', value: 86, reading: 'عمیق: ۹۵د' },
      { label: 'ی', value: 82, reading: 'عمیق: ۸۸د' },
      { label: 'د', value: 88, reading: 'عمیق: ۱۰۲د' },
      { label: 'س', value: 92, reading: 'عمیق: ۱۱۰د' },
      { label: 'چ', value: 90, reading: 'عمیق: ۱۰۵د' },
      { label: 'پ', value: 85, reading: 'عمیق: ۹۲د' },
      { label: 'ج', value: 93, reading: 'عمیق: ۱۱۰د' },
    ],
    month: [
      { label: 'هفته اول', value: 86, reading: '۸۶٪' },
      { label: 'هفته دوم', value: 88, reading: '۸۸٪' },
      { label: 'هفته سوم', value: 90, reading: '۹۰٪' },
      { label: 'هفته چهارم', value: 93, reading: '۹۳٪' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 78, reading: '۷۸٪' },
      { label: 'فروردین', value: 82, reading: '۸۲٪' },
      { label: 'اردیبهشت', value: 85, reading: '۸۵٪' },
      { label: 'خرداد', value: 88, reading: '۸۸٪' },
      { label: 'تیر', value: 91, reading: '۹۱٪' },
      { label: 'مرداد', value: 94, reading: '۹۴٪' },
    ],
  },
  deep: {
    week: [
      { label: 'ش', value: 95, reading: '۹۵د عمیق' },
      { label: 'ی', value: 88, reading: '۸۸د عمیق' },
      { label: 'د', value: 102, reading: '۱۰۲د عمیق' },
      { label: 'س', value: 110, reading: '۱۱۰د عمیق' },
      { label: 'چ', value: 105, reading: '۱۰۵د عمیق' },
      { label: 'پ', value: 92, reading: '۹۲د عمیق' },
      { label: 'ج', value: 110, reading: '۱۱۰د عمیق' },
    ],
    month: [
      { label: 'هفته اول', value: 95, reading: '۹۵د' },
      { label: 'هفته دوم', value: 102, reading: '۱۰۲د' },
      { label: 'هفته سوم', value: 104, reading: '۱۰۴د' },
      { label: 'هفته چهارم', value: 110, reading: '۱۱۰د' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 85, reading: '۸۵د' },
      { label: 'فروردین', value: 90, reading: '۹۰د' },
      { label: 'اردیبهشت', value: 96, reading: '۹۶د' },
      { label: 'خرداد', value: 100, reading: '۱۰۰د' },
      { label: 'تیر', value: 105, reading: '۱۰۵د' },
      { label: 'مرداد', value: 110, reading: '۱۱۰د' },
    ],
  },
  rem: {
    week: [
      { label: 'ش', value: 85, reading: '۸۵د REM' },
      { label: 'ی', value: 80, reading: '۸۰د REM' },
      { label: 'د', value: 90, reading: '۹۰د REM' },
      { label: 'س', value: 95, reading: '۹۵د REM' },
      { label: 'چ', value: 92, reading: '۹۲د REM' },
      { label: 'پ', value: 88, reading: '۸۸د REM' },
      { label: 'ج', value: 95, reading: '۹۵د REM' },
    ],
    month: [
      { label: 'هفته اول', value: 85, reading: '۸۵د' },
      { label: 'هفته دوم', value: 88, reading: '۸۸د' },
      { label: 'هفته سوم', value: 92, reading: '۹۲د' },
      { label: 'هفته چهارم', value: 95, reading: '۹۵د' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 78, reading: '۷۸د' },
      { label: 'فروردین', value: 82, reading: '۸۲د' },
      { label: 'اردیبهشت', value: 86, reading: '۸۶د' },
      { label: 'خرداد', value: 90, reading: '۹۰د' },
      { label: 'تیر', value: 93, reading: '۹۳د' },
      { label: 'مرداد', value: 95, reading: '۹۵د' },
    ],
  },
  light: {
    week: [
      { label: 'ش', value: 230, reading: '۲۳۰د' },
      { label: 'ی', value: 220, reading: '۲۲۰د' },
      { label: 'د', value: 235, reading: '۲۳۵د' },
      { label: 'س', value: 240, reading: '۲۴۰د' },
      { label: 'چ', value: 238, reading: '۲۳۸د' },
      { label: 'پ', value: 230, reading: '۲۳۰د' },
      { label: 'ج', value: 240, reading: '۲۴۰د' },
    ],
    month: [
      { label: 'هفته اول', value: 225, reading: '۲۲۵د' },
      { label: 'هفته دوم', value: 230, reading: '۲۳۰د' },
      { label: 'هفته سوم', value: 235, reading: '۲۳۵د' },
      { label: 'هفته چهارم', value: 240, reading: '۲۴۰د' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 215, reading: '۲۱۵د' },
      { label: 'فروردین', value: 220, reading: '۲۲۰د' },
      { label: 'اردیبهشت', value: 228, reading: '۲۲۸د' },
      { label: 'خرداد', value: 232, reading: '۲۳۲د' },
      { label: 'تیر', value: 236, reading: '۲۳۶د' },
      { label: 'مرداد', value: 240, reading: '۲۴۰د' },
    ],
  },
  awake: {
    week: [
      { label: 'ش', value: 25, reading: '۲۵د' },
      { label: 'ی', value: 30, reading: '۳۰د' },
      { label: 'د', value: 22, reading: '۲۲د' },
      { label: 'س', value: 18, reading: '۱۸د' },
      { label: 'چ', value: 20, reading: '۲۰د' },
      { label: 'پ', value: 26, reading: '۲۶د' },
      { label: 'ج', value: 20, reading: '۲۰د' },
    ],
    month: [
      { label: 'هفته اول', value: 26, reading: '۲۶د' },
      { label: 'هفته دوم', value: 24, reading: '۲۴د' },
      { label: 'هفته سوم', value: 22, reading: '۲۲د' },
      { label: 'هفته چهارم', value: 20, reading: '۲۰د' },
    ],
    sixMonths: [
      { label: 'اسفند', value: 32, reading: '۳۲د' },
      { label: 'فروردین', value: 28, reading: '۲۸د' },
      { label: 'اردیبهشت', value: 25, reading: '۲۵د' },
      { label: 'خرداد', value: 23, reading: '۲۳د' },
      { label: 'تیر', value: 21, reading: '۲۱د' },
      { label: 'مرداد', value: 20, reading: '۲۰د' },
    ],
  },
}

function MetricCustomTooltip({ active, payload, isFa }) {
  if (!active || !payload || !payload.length) return null
  const d = payload[0].payload
  return (
    <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-black/10 dark:border-white/10 shadow-lg text-[11px] font-bold z-50">
      <div className="text-[var(--label-2)] text-[10px]">{d.label}</div>
      <div className="text-purple-600 dark:text-purple-400 font-black mt-0.5">
        {toPersianDigits(d.value)}٪
        {d.reading && <span className="ms-1.5 text-[10px] text-[var(--label)] font-bold">({d.reading})</span>}
      </div>
    </div>
  )
}

/**
 * High-performance Delband Sleep Metric Detail Sheet / Screen
 * Scaffold matching sleep_metric_detail_scaffold.dart & 6 detail screens
 */
export default function SleepMetricDetailSheet({
  isOpen = false,
  onClose,
  metricId = 'duration',
  durationMinutes = 0,
  targetMinutes = 480,
  efficiency = 0,
  deepMinutes = 0,
  remMinutes = 0,
  lightMinutes = 0,
  awakeMinutes = 0,
  hasData = true,
  // legacy fallback props
  consistencyScore = 94,
  needMinutes = 495,
  hrvMs = 68,
  restingBpm = 56,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedPeriod, setSelectedPeriod] = useState('week') // 'week' | 'month' | 'sixMonths'
  const [selectedDayIso, setSelectedDayIso] = useState(todayISO())

  // 7-day rolling calendar strip inside detail screen
  const calendarDays = useMemo(() => {
    const list = []
    const now = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      const iso = isoOf(d)
      const jalali = getPersianDate(d)
      const jsDay = d.getDay()
      const faDayIdx = (jsDay + 1) % 7
      list.push({
        iso,
        dayNum: isFa ? jalali.day : d.getDate(),
        weekdayLabel: isFa ? WEEKDAYS_FA[faDayIdx] : WEEKDAYS_EN[faDayIdx],
        isToday: iso === todayISO(),
        isSelected: iso === selectedDayIso,
      })
    }
    return list
  }, [isFa, selectedDayIso])

  if (!isOpen) return null

  // Metric profiles matching Delband & Health Connect Polysomnography
  const metricConfigs = {
    duration: {
      title: isFa ? 'مدت کل خواب' : 'Sleep Duration',
      icon: 'moon',
      color: '#10B981',
      scoreText: hasData && durationMinutes > 0 ? `${toPersianDigits(Math.min(100, Math.round((durationMinutes / targetMinutes) * 100)))}٪` : '--',
      statusLabel: hasData && durationMinutes > 0 ? (isFa ? 'مطلوب و نزدیک به هدف' : 'Optimal & On Target') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && durationMinutes > 0
        ? (isFa
            ? `${toPersianDigits(Math.floor(durationMinutes / 60))} ساعت و ${toPersianDigits(durationMinutes % 60)} دقیقه`
            : `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m`)
        : '--',
      heroSub: hasData && durationMinutes > 0
        ? (isFa
            ? `هدف شبانه: ${toPersianDigits(Math.floor(targetMinutes / 60))} ساعت`
            : `Target: ${Math.floor(targetMinutes / 60)}h`)
        : (isFa ? 'داده‌ای برای مدت خواب ثبت نشده است' : 'No recorded sleep duration'),
      assistantHeadline: isFa
        ? 'مدت زمان خواب کافی برای ریکاوری فیزیولوژیک'
        : 'Sufficient sleep duration achieved',
      assistantDescription: isFa
        ? 'خواب کافی امکان تکمیل چرخه‌های متوالی امواج آهسته و REM را فراهم کرده و هورمون‌های آنابولیک را تنظیم می‌کند.'
        : 'Adequate sleep duration supports cellular restoration and metabolic health.',
      assistantAction: isFa ? 'برنامه جبران خواب تنظیم کن' : 'Set bedtime reminder',
      scienceHeadline: isFa ? 'چرا مدت خواب مهم است؟' : 'Why Sleep Duration Matters',
      scienceDescription: isFa
        ? 'مدت خواب ثبت‌شده با نیاز بیولوژیک مقایسه می‌شود. ترشح هورمون رشد (GH)، ریکاوری بافت‌های همبند و بازسازی ذخایر کراتین فسفات عضلات در طول مدت زمان کافی خواب تکمیل می‌گردد.'
        : 'Measures total time asleep against target for physiological cellular restoration and GH secretion.',
    },
    continuity: {
      title: isFa ? 'پیوستگی و راندمان خواب' : 'Sleep Continuity & Efficiency',
      icon: 'activity',
      color: '#06B6D4',
      scoreText: hasData && efficiency > 0 ? `${toPersianDigits(Math.round(efficiency))}٪` : '--',
      statusLabel: hasData && efficiency > 0 ? (isFa ? 'پیوستگی بالا و حداقل وقفه' : 'High Sleep Efficiency') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && efficiency > 0
        ? (isFa
            ? `راندمان خواب ${toPersianDigits(Math.round(efficiency))}٪`
            : `${Math.round(efficiency)}% Efficiency`)
        : '--',
      heroSub: hasData && efficiency > 0
        ? (isFa ? `بازدهی زمان در رختخواب نسبت به خواب واقعی` : 'Ratio of total asleep time to time in bed')
        : (isFa ? 'داده‌ای برای راندمان خواب ثبت نشده است' : 'No sleep continuity recorded'),
      assistantHeadline: isFa
        ? 'ساختار چرخه‌های خواب پیوسته و بدون قطعی است'
        : 'Uninterrupted 90-minute sleep cycles',
      assistantDescription: isFa
        ? 'وقفه طولانی در طول شب ثبت نشده و ورود به فازهای عمیق و REM بدون قطعی پیش رفته است.'
        : 'Sleep fragmentation was low, ensuring smooth ultradian cycles without REM disruption.',
      assistantAction: isFa ? 'بررسی شرایط محیط خواب' : 'View sleep hygiene score',
      scienceHeadline: isFa ? 'مفهوم پیوستگی و ریزبیداری‌ها' : 'Understanding Sleep Architecture',
      scienceDescription: isFa
        ? 'پیوستگی خواب نشان می‌دهد که آیا چرخه‌های ۹۰ دقیقه‌ای به‌طور کامل سپری می‌شوند یا بیداری‌های مکرر تخلیه آدنوزین را مختل می‌کنند.'
        : 'Preserved continuity enables full ultradian cycles and glymphatic waste clearance from brain tissue.',
    },
    deep: {
      title: isFa ? 'خواب عمیق (Deep Sleep)' : 'Deep Sleep Stage',
      icon: 'bolt',
      color: '#8B5CF6',
      scoreText: hasData && deepMinutes > 0 ? `${toPersianDigits(deepMinutes)} د` : '--',
      statusLabel: hasData && deepMinutes > 0 ? (isFa ? 'ریکاوری فیزیکی و ترشح هورمون رشد' : 'Slow-Wave Sleep (SWS)') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && deepMinutes > 0
        ? (isFa ? `${toPersianDigits(deepMinutes)} دقیقه خواب عمیق` : `${deepMinutes}m Deep Sleep`)
        : '--',
      heroSub: hasData && deepMinutes > 0 && durationMinutes > 0
        ? (isFa ? `${toPersianDigits(Math.round((deepMinutes / durationMinutes) * 100))}٪ از کل خواب · محدوده بهینه ۱۵٪ تا ۲۵٪` : `${Math.round((deepMinutes / durationMinutes) * 100)}% of total sleep · Optimal 15-25%`)
        : (isFa ? 'داده‌ای برای خواب عمیق ثبت نشده است' : 'No deep sleep logged'),
      assistantHeadline: isFa
        ? 'حجم مناسب خواب موج آهسته برای ترمیم عضلانی'
        : 'Restorative slow-wave sleep achieved',
      assistantDescription: isFa
        ? 'خواب عمیق در نیمه اول شب رخ داده که نشانه ترشح مطلوب هورمون رشد و بازسازی ریزآسیب‌های تمرینی است.'
        : 'Slow-wave sleep occurred in early sleep cycles, driving protein synthesis and metabolic replenishment.',
      assistantAction: isFa ? 'تنظیم محیط خواب خنک' : 'Check bedroom climate',
      scienceHeadline: isFa ? 'فیزیولوژی خواب عمیق (N3)' : 'Deep Sleep Architecture',
      scienceDescription: isFa
        ? 'مرحله N3 یا خواب عمیق مسئول ترشح هورمون رشد شبانه، ترمیم بافت‌های عضلانی و پاکسازی مواد زائد متابولیک از مغز است.'
        : 'SWS drives physical tissue repair, cellular immune activation, and clears metabolic waste.',
    },
    rem: {
      title: isFa ? 'فاز رؤیا (REM)' : 'REM Sleep Stage',
      icon: 'sparkles',
      color: '#EC4899',
      scoreText: hasData && remMinutes > 0 ? `${toPersianDigits(remMinutes)} د` : '--',
      statusLabel: hasData && remMinutes > 0 ? (isFa ? 'تثبیت حافظه و ریکاوری عصبی' : 'Cognitive Restoration') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && remMinutes > 0
        ? (isFa ? `${toPersianDigits(remMinutes)} دقیقه فاز REM` : `${remMinutes}m REM Sleep`)
        : '--',
      heroSub: hasData && remMinutes > 0 && durationMinutes > 0
        ? (isFa ? `${toPersianDigits(Math.round((remMinutes / durationMinutes) * 100))}٪ از کل خواب · محدوده بهینه ۲۰٪ تا ۲۵٪` : `${Math.round((remMinutes / durationMinutes) * 100)}% of total sleep · Optimal 20-25%`)
        : (isFa ? 'داده‌ای برای خواب REM ثبت نشده است' : 'No REM sleep logged'),
      assistantHeadline: isFa
        ? 'تکمیل چرخه‌های رؤیا و پردازش عصبی'
        : 'Optimal REM cycle completion',
      assistantDescription: isFa
        ? 'فاز REM در نیمه دوم خواب افزایش یافته و حافظه حرکتی تمرینات و یادگیری الگوهای ورزشی را در قشر مغز تثبیت کرده است.'
        : 'Late-night REM cycles consolidated motor skills, emotional regulation, and neuroplastic adaptations.',
      assistantAction: isFa ? 'مدیریت نور صبحگاهی' : 'Optimize morning light',
      scienceHeadline: isFa ? 'اهمیت خواب REM در ورزشکاران' : 'REM Sleep Function',
      scienceDescription: isFa
        ? 'در فاز REM، پیوندهای سیناپسی تازه تقویت می‌شوند، تصمیم‌گیری تاکتیکی و تمرکز شناختی بازسازی می‌گردد.'
        : 'REM sleep supports neuroplasticity, cognitive sharpness, motor execution memory, and mood regulation.',
    },
    light: {
      title: isFa ? 'خواب سبک (Light Sleep)' : 'Light Sleep Stage',
      icon: 'clock',
      color: '#6366F1',
      scoreText: hasData && lightMinutes > 0 ? `${toPersianDigits(lightMinutes)} د` : '--',
      statusLabel: hasData && lightMinutes > 0 ? (isFa ? 'مرحله پایه انتقال و دوک‌های خواب' : 'Core Transitional Sleep') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && lightMinutes > 0
        ? (isFa ? `${toPersianDigits(lightMinutes)} دقیقه خواب سبک` : `${lightMinutes}m Light Sleep`)
        : '--',
      heroSub: hasData && lightMinutes > 0 && durationMinutes > 0
        ? (isFa ? `${toPersianDigits(Math.round((lightMinutes / durationMinutes) * 100))}٪ از کل خواب · فاز N1 و N2` : `${Math.round((lightMinutes / durationMinutes) * 100)}% of total sleep · Stage N1/N2`)
        : (isFa ? 'داده‌ای برای خواب سبک ثبت نشده است' : 'No light sleep logged'),
      assistantHeadline: isFa
        ? 'پایداری دوک‌های خواب (Sleep Spindles)'
        : 'Stable sleep spindle distribution',
      assistantDescription: isFa
        ? 'خواب سبک مرحله پایدار انتقال بین چرخه‌هاست و از بیداری‌های ناگهانی محافظت می‌کند.'
        : 'Light sleep provided a steady foundation between deep and REM cycles.',
      assistantAction: isFa ? 'تنظیم سکوت اتاق خواب' : 'Optimize acoustics',
      scienceHeadline: isFa ? 'نقش خواب سبک N1/N2' : 'Light Sleep Biology',
      scienceDescription: isFa
        ? 'خواب سبک حدود ۵۰ درصد از خواب شبانه را تشکیل می‌دهد و برای کاهش ضربان قلب و استراحت متابولیک ضروری است.'
        : 'Light sleep accounts for ~50% of the sleep cycle, mediating heart rate deceleration and spindle activity.',
    },
    awake: {
      title: isFa ? 'بیداری حین خواب (WASO)' : 'Awake Duration',
      icon: 'sun',
      color: '#F59E0B',
      scoreText: hasData && awakeMinutes != null ? `${toPersianDigits(awakeMinutes)} د` : '--',
      statusLabel: hasData && awakeMinutes != null ? (awakeMinutes <= 30 ? (isFa ? 'وقفه کوتاه و خواب یکپارچه' : 'Minimal Interruptions') : (isFa ? 'وقفه متوسط' : 'Moderate Interruptions')) : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && awakeMinutes != null
        ? (isFa ? `${toPersianDigits(awakeMinutes)} دقیقه بیداری` : `${awakeMinutes}m Awake`)
        : '--',
      heroSub: hasData && awakeMinutes != null
        ? (isFa ? `مجموع وقفه بیداری پس از شروع خواب (WASO)` : 'Wake After Sleep Onset')
        : (isFa ? 'داده‌ای برای بیداری ثبت نشده است' : 'No awake duration logged'),
      assistantHeadline: isFa
        ? (awakeMinutes <= 30 ? 'پیوستگی مطلوب و عدم قطعی خواب' : 'بیداری‌های پراکنده در طول شب')
        : 'Sleep continuity analysis',
      assistantDescription: isFa
        ? (awakeMinutes <= 30 ? 'ریزبیداری‌ها زیر آستانه هوشیاری بوده و به سرعت دوباره به فاز خواب بازگشته‌اید.' : 'توصیه می‌شود مصرف کافئین در بعدازظهر و نور آبی قبل خواب کنترل شود.')
        : 'Nocturnal wakefulness stays within normal clinical threshold.',
      assistantAction: isFa ? 'بررسی شرایط محیط خواب' : 'Review sleep hygiene',
      scienceHeadline: isFa ? 'شاخص بیداری پس از خواب (WASO)' : 'Wake After Sleep Onset',
      scienceDescription: isFa
        ? 'شاخص WASO نشان‌دهنده مدت زمانی است که فرد پس از به خواب رفتن بیدار می‌ماند. زمان زیر ۳۰ دقیقه نرمال بالینی است.'
        : 'WASO measures total wakefulness after initial sleep onset. Under 30 minutes indicates healthy sleep efficiency.',
    },
    // Backward compatibility aliases
    timing: {
      title: isFa ? 'زمان‌بندی خواب' : 'Sleep Timing',
      icon: 'clock',
      color: '#6366F1',
      scoreText: hasData ? `${toPersianDigits(consistencyScore)}٪` : '--',
      statusLabel: hasData ? (isFa ? 'انطباق با ریتم شبانه‌روزی' : 'Circadian Alignment') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData ? (isFa ? 'ثبات زمانی' : 'Schedule Consistency') : '--',
      heroSub: isFa ? 'ساعت خواب و بیداری منظم' : 'Regular sleep timing',
      assistantHeadline: isFa ? 'همگرایی با ریتم شبانه‌روزی' : 'Circadian rhythm synchronization',
      assistantDescription: isFa ? 'ثبات ساعت خواب باعث عملکرد بهینه ساعت بیولوژیکی بدن می‌شود.' : 'Regular schedule stabilizes circadian pacemaker.',
      assistantAction: isFa ? 'تنظیم یادآور خواب' : 'Set bedtime anchor',
      scienceHeadline: isFa ? 'اهمیت ثبات ساعت خواب' : 'Circadian Rhythm Biology',
      scienceDescription: isFa ? 'نوسان زیاد در ساعت خوابیدن باعث جت‌لگ اجتماعی و کاهش انرژی می‌شود.' : 'Bedtime consistency stabilizes cortisol and body temperature.',
    },
    need: {
      title: isFa ? 'نیاز به خواب' : 'Sleep Need',
      icon: 'dumbbell',
      color: '#F59E0B',
      scoreText: '۸:۰۰ س',
      statusLabel: isFa ? 'هدف شبانه' : 'Sleep Target',
      heroReading: '۸ ساعت',
      heroSub: isFa ? 'هدف بهینه برای ریکاوری ورزشکار' : 'Target baseline for athletic recovery',
      assistantHeadline: isFa ? 'رعایت هدف خواب شبانه' : 'Maintain sleep target',
      assistantDescription: isFa ? 'رسیدن به ۸ ساعت خواب برای بازسازی کامل عضلات لازم است.' : 'Aiming for 8h sleep optimizes recovery.',
      assistantAction: isFa ? 'تنظیم هدف خواب' : 'Adjust sleep target',
      scienceHeadline: isFa ? 'محاسبه نیاز به خواب' : 'Sleep Need Physiology',
      scienceDescription: isFa ? 'ورزشکاران بر اساس حجم تمرین به ۸ تا ۹ ساعت خواب نیاز دارند.' : 'Athletic strain demands 8-9h sleep for optimal tissue adaptation.',
    },
    stress: {
      title: isFa ? 'استرس شبانه' : 'Night Stress',
      icon: 'heart',
      color: '#8B5CF6',
      scoreText: hasData && hrvMs != null ? `${toPersianDigits(hrvMs)} ms` : '--',
      statusLabel: hasData ? (isFa ? 'آرامش و غلبه پاراسمپاتیک' : 'Parasympathetic Rest') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && hrvMs != null ? `HRV: ${toPersianDigits(hrvMs)} ms` : '--',
      heroSub: isFa ? 'شاخص تغییرپذیری ضربان قلب شبانه' : 'Nocturnal HRV RMSSD',
      assistantHeadline: isFa ? 'تعادل سیستم عصبی خودمختار' : 'Autonomic recovery balance',
      assistantDescription: isFa ? 'HRV بالاتر در طول شب نشانه ریکاوری مناسب و کاهش استرس است.' : 'Higher nocturnal HRV indicates autonomic recovery.',
      assistantAction: isFa ? 'تنفس آرام قبل خواب' : 'Evening relaxation',
      scienceHeadline: isFa ? 'نقش HRV در پایش استرس' : 'HRV & Recovery',
      scienceDescription: isFa ? 'تغییرپذیری ضربان قلب شاخص اصلی سنجش تونوس عصب واگ است.' : 'HRV reflects vagal nerve tone during sleep.',
    },
    recovery: {
      title: isFa ? 'ریکاوری شبانه' : 'Night Recovery',
      icon: 'bolt',
      color: '#3B82F6',
      scoreText: hasData && deepMinutes > 0 ? `${toPersianDigits(deepMinutes)} د` : '--',
      statusLabel: hasData ? (isFa ? 'ریکاوری عضلانی و عصبی' : 'Physiological Recovery') : (isFa ? 'بدون داده' : 'No Data'),
      heroReading: hasData && deepMinutes > 0 ? `${toPersianDigits(deepMinutes)} د عمیق` : '--',
      heroSub: isFa ? 'بازسازی بافت‌های عضلانی در خواب عمیق' : 'Tissue restoration in deep sleep',
      assistantHeadline: isFa ? 'آمادگی جسمانی برای تمرین' : 'Physical readiness',
      assistantDescription: isFa ? 'خواب عمیق و فاز REM ریکاوری فیزیکی و عصبی را تضمین می‌کنند.' : 'Deep and REM sleep drive physical and neural recovery.',
      assistantAction: isFa ? 'مشاهده آمادگی' : 'View readiness',
      scienceHeadline: isFa ? 'ریکاوری در طول خواب' : 'Recovery Physiology',
      scienceDescription: isFa ? 'در طول خواب عمیق بافت‌های آسیب‌دیده عضلانی بازسازی می‌شوند.' : 'Slow-wave sleep drives anabolic repair.',
    },
  }

  const currentCfg = metricConfigs[metricId] || metricConfigs.duration
  const trendSeries = METRIC_TREND_DATA[metricId]?.[selectedPeriod] || METRIC_TREND_DATA.duration.week

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs select-none"
        onClick={onClose}
        role="dialog"
        aria-modal="true"
      >
        <motion.div
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 50, opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="w-full max-w-lg h-[92vh] sm:h-auto sm:max-h-[88vh] rounded-t-3xl sm:rounded-3xl bg-[var(--surface)] border border-black/10 dark:border-white/10 shadow-2xl flex flex-col overflow-hidden text-start"
          onClick={e => e.stopPropagation()}
        >
          {/* 1. Header matching Delband SleepTopAppBar */}
          <div className="p-4 border-b border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 bg-[var(--surface)] sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 text-[var(--label)] flex items-center justify-center cursor-pointer hover:bg-black/10 dark:hover:bg-white/20 transition-colors"
                aria-label={isFa ? 'بستن' : 'Close'}
              >
                <Icon name="arrow-left" style={{ fontSize: 16 }} className="rtl:rotate-180" />
              </button>
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center text-white"
                  style={{ backgroundColor: currentCfg.color }}
                >
                  <Icon name={currentCfg.icon} style={{ fontSize: 16 }} />
                </div>
                <div>
                  <h3 className="m-0 text-[15px] font-black text-[var(--label)] leading-tight">
                    {currentCfg.title}
                  </h3>
                  <span className="text-[10.5px] font-bold text-[var(--label-2)]">
                    {isFa ? 'جزئیات پارامتر تله‌متری خواب' : 'Sleep Telemetry Parameter'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="px-2.5 py-0.5 rounded-full text-[11px] font-black text-white"
                style={{ backgroundColor: currentCfg.color }}
              >
                {currentCfg.scoreText}
              </span>
            </div>
          </div>

          {/* Scrollable Content Body */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
            {/* 2. Rolling 7-Day Date Strip */}
            <div className="p-2 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map(d => (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => setSelectedDayIso(d.iso)}
                    className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer ${
                      d.isSelected
                        ? 'bg-purple-600 text-white shadow-xs font-black'
                        : 'text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    <span className="text-[9.5px] mb-0.5">{d.weekdayLabel}</span>
                    <span className="text-[12px] font-black leading-none">{toPersianDigits(d.dayNum)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Hero Target & Reading Card */}
            <div className="p-4 rounded-3xl bg-purple-500/[0.08] border border-purple-500/20 shadow-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  {currentCfg.statusLabel}
                </span>
                <span className="text-[11.5px] font-bold text-[var(--label-2)]">
                  {isFa ? 'سنجش دیشب' : 'Last Night'}
                </span>
              </div>

              <div className="text-[26px] font-black text-[var(--label)] tracking-tight">
                {currentCfg.heroReading}
              </div>
              <p className="m-0 mt-1 text-[11.5px] font-medium text-[var(--label-2)] leading-relaxed">
                {currentCfg.heroSub}
              </p>
            </div>

            {/* 4. Historical Trend Chart with Period Tabs */}
            <div className="p-4 rounded-3xl bg-[var(--surface)] border border-black/[0.06] dark:border-white/[0.08] shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[13px] font-black text-[var(--label)]">
                  {isFa ? 'روند تاریخی شاخص' : 'Historical Trend'}
                </span>

                {/* Period Selector Tabs */}
                <div className="flex items-center p-0.5 rounded-xl bg-[var(--surface-2)] gap-1">
                  <button
                    type="button"
                    onClick={() => setSelectedPeriod('week')}
                    className={`px-2 py-0.5 rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-all ${
                      selectedPeriod === 'week'
                        ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                        : 'text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {isFa ? 'هفته' : 'Week'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPeriod('month')}
                    className={`px-2 py-0.5 rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-all ${
                      selectedPeriod === 'month'
                        ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                        : 'text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {isFa ? 'ماه' : 'Month'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPeriod('sixMonths')}
                    className={`px-2 py-0.5 rounded-lg text-[10.5px] font-extrabold cursor-pointer transition-all ${
                      selectedPeriod === 'sixMonths'
                        ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                        : 'text-[var(--label-2)] hover:text-[var(--label)]'
                    }`}
                  >
                    {isFa ? '۶ ماه' : '6M'}
                  </button>
                </div>
              </div>

              {/* Recharts Area / Bar Canvas */}
              <div className="h-40 w-full pt-2" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendSeries} margin={{ top: 8, right: 10, left: -26, bottom: 0 }}>
                    <defs>
                      <linearGradient id={`grad-detail-${metricId}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={currentCfg.color} stopOpacity={0.4} />
                        <stop offset="95%" stopColor={currentCfg.color} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                    <XAxis
                      dataKey="label"
                    reversed={isFa && selectedPeriod !== 'sixMonths'}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fill: 'var(--label-2)' }}
                    />
                    <YAxis
                      domain={[50, 100]}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 9.5, fill: 'var(--label-2)' }}
                      tickFormatter={val => toPersianDigits(val)}
                      width={32}
                    />
                    <Tooltip content={<MetricCustomTooltip isFa={isFa} />} />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke={currentCfg.color}
                      strokeWidth={2.5}
                      fill={`url(#grad-detail-${metricId})`}
                      activeDot={{ r: 5, fill: currentCfg.color, stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 5. AI Clinical & Athletic Assistant Insight Card */}
            <div className="p-4 rounded-3xl bg-purple-500/[0.06] dark:bg-purple-500/10 border border-purple-500/15 space-y-2">
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                <Icon name="sparkles" style={{ fontSize: 16 }} />
                <h4 className="m-0 text-[13px] font-black text-[var(--label)]">
                  {currentCfg.assistantHeadline}
                </h4>
              </div>
              <p className="m-0 text-[12px] leading-relaxed text-[var(--label)] font-medium">
                {currentCfg.assistantDescription}
              </p>

              {currentCfg.assistantAction && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[12px] font-black cursor-pointer active:scale-[0.98] transition-all shadow-xs"
                  >
                    {currentCfg.assistantAction}
                  </button>
                </div>
              )}
            </div>

            {/* 6. Physiological & Educational Science Card */}
            <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/[0.05] dark:border-white/[0.06]">
              <div className="flex items-center gap-2 mb-1.5 text-sky-600 dark:text-sky-400">
                <Icon name="book" style={{ fontSize: 15 }} />
                <h5 className="m-0 text-[12.5px] font-black text-[var(--label)]">
                  {currentCfg.scienceHeadline}
                </h5>
              </div>
              <p className="m-0 text-[11.5px] leading-relaxed text-[var(--label-2)] font-medium">
                {currentCfg.scienceDescription}
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
