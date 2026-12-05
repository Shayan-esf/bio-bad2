import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import SleepMetricDetailSheet from './SleepMetricDetailSheet.jsx'

/**
 * 3-Segment Status Pill matching Delband _ParameterProgress
 * [Weak, Medium, Good]
 */
function ParameterProgress({ status = 'good', color = '#9333EA' }) {
  const activeIdx = status === 'weak' ? 0 : status === 'medium' ? 1 : 2
  return (
    <div className="flex items-center gap-1" dir="ltr">
      {[0, 1, 2].map((idx) => {
        const isActive = idx === activeIdx
        return (
          <div
            key={idx}
            className="w-3.5 h-1.5 rounded-full transition-all"
            style={{
              backgroundColor: isActive ? color : 'var(--surface-3, rgba(150, 150, 150, 0.2))',
            }}
          />
        )
      })}
    </div>
  )
}

/**
 * 6 Core Polysomnography Sleep Metrics - Real Health Connect Data
 * Duration, Continuity & Efficiency, Deep Sleep, REM, Light Sleep, and Awake (WASO)
 */
export default function SleepMetricGrid({
  durationMinutes = 0,
  targetMinutes = 480,
  efficiency = 0,
  deepMinutes = 0,
  remMinutes = 0,
  lightMinutes = 0,
  awakeMinutes = 0,
  hasData = true,
  onSelectMetric,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const [activeDetailMetricId, setActiveDetailMetricId] = useState(null)

  const handleRowClick = (metricId) => {
    if (onSelectMetric) {
      onSelectMetric(metricId)
      return
    }
    nav(`/sleep/metric/${metricId}`)
  }

  // Real Polysomnography calculations
  const isAvailable = Boolean(hasData && durationMinutes > 0)
  const durationPct = isAvailable ? Math.min(100, Math.round((durationMinutes / Math.max(1, targetMinutes)) * 100)) : 0
  const continuityScore = isAvailable ? Math.max(0, Math.min(100, Math.round(efficiency))) : 0

  const deepPct = isAvailable && durationMinutes > 0 ? Math.round((deepMinutes / durationMinutes) * 100) : 0
  const remPct = isAvailable && durationMinutes > 0 ? Math.round((remMinutes / durationMinutes) * 100) : 0
  const lightPct = isAvailable && durationMinutes > 0 ? Math.round((lightMinutes / durationMinutes) * 100) : 0

  const metrics = [
    {
      id: 'duration',
      label: isFa ? 'مدت کل خواب' : 'Sleep Duration',
      value: isAvailable ? `${toPersianDigits(durationPct)}٪` : '--',
      sub: isAvailable
        ? (isFa
            ? `${toPersianDigits(Math.floor(durationMinutes / 60))} ساعت و ${toPersianDigits(durationMinutes % 60)} دقیقه (هدف: ${toPersianDigits(Math.floor(targetMinutes / 60))} س)`
            : `${Math.floor(durationMinutes / 60)}h ${durationMinutes % 60}m (Goal: ${Math.floor(targetMinutes / 60)}h)`)
        : (isFa ? 'داده‌ای برای این روز ثبت نشده است' : 'No sleep recorded'),
      color: '#9333EA',
      bg: 'rgba(147, 51, 234, 0.12)',
      icon: 'moon',
      status: !isAvailable ? 'weak' : durationPct >= 90 ? 'good' : durationPct >= 75 ? 'medium' : 'weak',
    },
    {
      id: 'continuity',
      label: isFa ? 'پیوستگی و راندمان' : 'Sleep Continuity & Efficiency',
      value: isAvailable && efficiency > 0 ? `${toPersianDigits(continuityScore)}٪` : '--',
      sub: isAvailable && efficiency > 0
        ? (isFa ? `بازدهی ${toPersianDigits(continuityScore)}٪ زمان در رختخواب` : `${continuityScore}% efficiency in bed`)
        : (isFa ? 'داده‌ای برای این روز ثبت نشده است' : 'No efficiency recorded'),
      color: '#06B6D4',
      bg: 'rgba(6, 182, 212, 0.12)',
      icon: 'activity',
      status: !isAvailable ? 'weak' : continuityScore >= 85 ? 'good' : continuityScore >= 70 ? 'medium' : 'weak',
    },
    {
      id: 'deep',
      label: isFa ? 'خواب عمیق (Deep)' : 'Deep Sleep Stage',
      value: isAvailable && deepMinutes > 0 ? `${toPersianDigits(deepMinutes)} د` : '--',
      sub: isAvailable && deepMinutes > 0
        ? (isFa ? `ترمیم عضلات و هورمون رشد (${toPersianDigits(deepPct)}٪ از کل)` : `Physical recovery & anabolic repair (${deepPct}%)`)
        : (isFa ? 'داده‌ای برای این روز ثبت نشده است' : 'No deep sleep recorded'),
      color: '#8B5CF6',
      bg: 'rgba(139, 92, 246, 0.12)',
      icon: 'bolt',
      status: !isAvailable ? 'weak' : deepPct >= 18 ? 'good' : deepPct >= 10 ? 'medium' : 'weak',
    },
    {
      id: 'rem',
      label: isFa ? 'فاز رؤیا (REM)' : 'REM Sleep Stage',
      value: isAvailable && remMinutes > 0 ? `${toPersianDigits(remMinutes)} د` : '--',
      sub: isAvailable && remMinutes > 0
        ? (isFa ? `تثبیت حافظه و ریکاوری شناختی (${toPersianDigits(remPct)}٪)` : `Memory consolidation & cognitive restore (${remPct}%)`)
        : (isFa ? 'داده‌ای برای این روز ثبت نشده است' : 'No REM sleep recorded'),
      color: '#EC4899',
      bg: 'rgba(236, 72, 153, 0.12)',
      icon: 'sparkles',
      status: !isAvailable ? 'weak' : remPct >= 20 ? 'good' : remPct >= 12 ? 'medium' : 'weak',
    },
    {
      id: 'light',
      label: isFa ? 'خواب سبک (Light)' : 'Light Sleep Stage',
      value: isAvailable && lightMinutes > 0 ? `${toPersianDigits(lightMinutes)} د` : '--',
      sub: isAvailable && lightMinutes > 0
        ? (isFa ? `مرحله پایه تثبیت فیزیولوژیک (${toPersianDigits(lightPct)}٪)` : `Baseline physiological transition (${lightPct}%)`)
        : (isFa ? 'داده‌ای برای این روز ثبت نشده است' : 'No light sleep recorded'),
      color: '#6366F1',
      bg: 'rgba(99, 102, 241, 0.12)',
      icon: 'clock',
      status: isAvailable ? 'good' : 'weak',
    },
    {
      id: 'awake',
      label: isFa ? 'بیداری شبانه (WASO)' : 'Awake Duration',
      value: isAvailable && awakeMinutes != null ? `${toPersianDigits(awakeMinutes)} د` : '--',
      sub: isAvailable && awakeMinutes != null
        ? (awakeMinutes <= 30
            ? (isFa ? 'وقفه کوتاه و خواب یکپارچه' : 'Minimal awakenings & unified sleep')
            : (isFa ? `مجموع ${toPersianDigits(awakeMinutes)} دقیقه بیداری حین خواب` : `${awakeMinutes}m awake during night`))
        : (isFa ? 'داده‌ای برای این روز ثبت نشده است' : 'No awake duration recorded'),
      color: '#F59E0B',
      bg: 'rgba(245, 158, 11, 0.12)',
      icon: 'sun',
      status: !isAvailable ? 'weak' : awakeMinutes <= 30 ? 'good' : awakeMinutes <= 50 ? 'medium' : 'weak',
    },
  ]

  return (
    <section className="card purple card-sleep p-5 mb-4 rounded-3xl bg-[var(--surface)] border border-black/[0.06] dark:border-white/[0.08] shadow-xs select-none" data-tone="purple">
      {/* 1. Header matching Delband Key Parameters */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-pulse" />
          <h3 className="m-0 text-[14px] font-black text-[var(--label)]">
            {isFa ? 'پارامترهای کلیدی خواب' : 'Key Sleep Parameters'}
          </h3>
        </div>
        <span className="text-[11px] font-bold text-[var(--label-2)]">
          {isFa ? '۶ مؤلفه پلی‌سومنوگرافی' : '6 Polysomnography Metrics'}
        </span>
      </div>

      {/* 2. Delband Full-Width Vertical List Rows */}
      <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
        {metrics.map(m => (
          <div
            key={m.id}
            onClick={() => handleRowClick(m.id)}
            className="py-3 px-1 flex items-center justify-between gap-3 cursor-pointer group hover:bg-black/[0.02] dark:hover:bg-white/[0.03] rounded-2xl transition-all active:scale-[0.99]"
            role="button"
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                handleRowClick(m.id)
              }
            }}
          >
            {/* RTL Right side: Icon + Label + Subtitle */}
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
                style={{ backgroundColor: m.bg, color: m.color }}
              >
                <Icon name={m.icon} style={{ fontSize: 18 }} />
              </div>

              <div className="min-w-0">
                <div className="text-[13px] font-black text-[var(--label)] group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors truncate">
                  {m.label}
                </div>
                <div className="text-[11px] font-medium text-[var(--label-2)] truncate mt-0.5">
                  {m.sub}
                </div>
              </div>
            </div>

            {/* RTL Left side: 3-Segment Progress + Value + Chevron */}
            <div className="flex items-center gap-2.5 shrink-0">
              <ParameterProgress status={m.status} color={m.color} />

              <span
                className="text-[12px] font-black tracking-tight"
                style={{ color: m.color }}
              >
                {m.value}
              </span>

              <div className="w-6 h-6 rounded-lg bg-black/[0.03] dark:bg-white/[0.05] flex items-center justify-center text-[var(--label-2)] group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5 transition-all">
                <Icon name="arrow-left" style={{ fontSize: 13 }} className="rtl:rotate-0 rotate-180" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Bottom Status Legend matching Delband lines 610-636 */}
      <div className="mt-3.5 pt-3 border-t border-black/[0.04] dark:border-white/[0.05] flex items-center justify-end gap-4 text-[10.5px] font-bold text-[var(--label-2)]" dir="rtl">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1.5 rounded-full bg-[#10B981]" />
          <span>{isFa ? 'خوب' : 'Good'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1.5 rounded-full bg-[#F59E0B]" />
          <span>{isFa ? 'متوسط' : 'Medium'}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-1.5 rounded-full bg-[#EF4444]" />
          <span>{isFa ? 'ضعیف' : 'Weak'}</span>
        </div>
      </div>

      {/* 4. Dedicated Metric Detail Sheet */}
      <SleepMetricDetailSheet
        isOpen={Boolean(activeDetailMetricId)}
        onClose={() => setActiveDetailMetricId(null)}
        metricId={activeDetailMetricId || 'duration'}
        durationMinutes={durationMinutes}
        targetMinutes={targetMinutes}
        efficiency={efficiency}
        deepMinutes={deepMinutes}
        remMinutes={remMinutes}
        lightMinutes={lightMinutes}
        awakeMinutes={awakeMinutes}
        hasData={hasData}
      />
    </section>
  )
}
