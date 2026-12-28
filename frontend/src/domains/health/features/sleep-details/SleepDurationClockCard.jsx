import { useId } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { formatDuration, formatDurationFa, parseTimeToMinutes } from '../../lib/sleep/sleep-model.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

/**
 * 12-hour radial circadian sleep clock dial with score, target comparison,
 * and interactive bedtime/wake-time controls.
 */
export default function SleepDurationClockCard({
  bedTime = '23:30',
  wakeTime = '07:15',
  durationMinutes = 465,
  needMinutes = 480,
  score = 88,
  onOpenLog,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const gradId = useId().replace(/:/g, '') + 'sleepArc'
  const fmt = (v) => (isFa ? toPersianDigits(String(v)) : String(v))

  const bedM = parseTimeToMinutes(bedTime)
  const wakeM = parseTimeToMinutes(wakeTime)
  const windowM =
    bedTime && wakeTime && Number.isFinite(bedM) && Number.isFinite(wakeM)
      ? ((wakeM - bedM + 1440) % 1440) || null
      : null
  const durM = Math.max(0, Math.round((windowM != null && windowM > 0 ? windowM : durationMinutes) ?? 0))
  const targetM = Math.max(360, Math.round(needMinutes || 480))

  // 12-hour clock face mapping (720 minutes = 360 deg -> 1 min = 0.5 deg)
  // 12:00 / 00:00 is top (-90 deg)
  const bed12M = bedM % 720
  const bedAngleDeg = (bed12M / 720) * 360 - 90
  const sweepAngleDeg = Math.min(359.9, Math.max(10, (durM / 720) * 360))
  const wakeAngleDeg = bedAngleDeg + sweepAngleDeg

  const radius = 78
  const stroke = 15
  const center = 100

  const polarToCartesian = (centerX, centerY, r, angleInDegrees) => {
    const angleInRadians = (angleInDegrees * Math.PI) / 180.0
    return {
      x: centerX + r * Math.cos(angleInRadians),
      y: centerY + r * Math.sin(angleInRadians),
    }
  }

  const startCoord = polarToCartesian(center, center, radius, bedAngleDeg)
  const endCoord = polarToCartesian(center, center, radius, wakeAngleDeg)
  const largeArcFlag = sweepAngleDeg <= 180 ? '0' : '1'

  const arcPath = [
    'M', startCoord.x, startCoord.y,
    'A', radius, radius, 0, largeArcFlag, 1, endCoord.x, endCoord.y,
  ].join(' ')

  const hours = Math.floor(durM / 60)
  const mins = durM % 60
  const targetLabel = isFa ? formatDurationFa(targetM) : formatDuration(targetM)
  const diffM = targetM - durM

  const headline = score == null
    ? (t("Logged Sleep Summary"))
    : score >= 85
    ? (t("Optimal & Restorative"))
    : score >= 70
    ? (t("Good, slightly short"))
    : (t("Short, rest needed"))

  const subline = diffM > 0
    ? (isFa ? `${fmt(diffM)} دقیقه کمتر از هدف ${targetLabel}` : `${diffM}m below ${targetLabel} target`)
    : diffM === 0
    ? (isFa ? `رسیدن کامل به هدف ${targetLabel}` : `${targetLabel} target achieved`)
    : (isFa ? `${fmt(Math.abs(diffM))} دقیقه بیشتر از هدف ${targetLabel}` : `${Math.abs(diffM)}m above ${targetLabel} target`)

  const interactive = typeof onOpenLog === 'function'

  return (
    <div
      className="card purple card-sleep !p-4 sm:!p-5 mb-4 rounded-3xl relative overflow-hidden bg-white/95 dark:bg-[#151221] border border-purple-500/15 dark:border-white/8 shadow-xs"
      data-tone="purple"
      dir={isFa ? 'rtl' : 'ltr'}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
        {/* Start side: Score, Headline, Target comparison */}
        <div className="flex-1 min-w-0 text-start w-full sm:w-auto">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[36px] sm:text-[42px] font-black text-slate-900 dark:text-white tracking-tight leading-none tabular-nums">
              {score == null ? '–' : fmt(score)}
            </span>
            <span className="text-[15px] sm:text-[17px] font-bold text-slate-400 dark:text-slate-500 tabular-nums">
              {t("/ 100")}
            </span>
          </div>

          <h3 className="m-0 text-[17px] sm:text-[19px] font-black text-slate-900 dark:text-white mt-1.5 leading-snug">
            {headline}
          </h3>

          <p className="m-0 text-[12.5px] sm:text-[13.5px] text-purple-700 dark:text-purple-300 mt-1 font-bold leading-relaxed">
            {subline}
          </p>
        </div>

        {/* End side: Accessible Interactive Radial Analog Clock Dial */}
        <button
          type="button"
          onClick={interactive ? onOpenLog : undefined}
          disabled={!interactive}
          aria-label={
            isFa
              ? `مدت خواب ${fmt(hours)} ساعت و ${fmt(mins)} دقیقه — برای ویرایش بزنید`
              : `Sleep duration ${hours}h ${mins}m — tap to edit`
          }
          className="group relative w-44 h-44 sm:w-48 sm:h-48 shrink-0 rounded-full bg-transparent border-0 p-0 cursor-pointer select-none transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-500 disabled:cursor-default disabled:hover:scale-100"
          dir="ltr"
        >
          <svg className="w-full h-full" viewBox="0 0 200 200" aria-hidden="true">
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7E22CE" />
                <stop offset="50%" stopColor="#9333EA" />
                <stop offset="100%" stopColor="#6D28D9" />
              </linearGradient>
            </defs>

            {/* Base circular background track */}
            <circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="currentColor"
              className="text-purple-100 dark:text-purple-950/50"
              strokeWidth={stroke}
            />

            {/* Inner clock minute ticks */}
            {Array.from({ length: 60 }).map((_, i) => {
              const deg = (i / 60) * 360 - 90
              const isHour = i % 5 === 0
              const tickR1 = radius - (stroke / 2) - 4
              const tickR2 = tickR1 - (isHour ? 5 : 2.5)
              const p1 = polarToCartesian(center, center, tickR1, deg)
              const p2 = polarToCartesian(center, center, tickR2, deg)
              return (
                <line
                  key={i}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="currentColor"
                  strokeWidth={isHour ? 1.4 : 0.8}
                  className={isHour ? 'text-slate-300 dark:text-slate-600' : 'text-slate-200 dark:text-slate-700'}
                />
              )
            })}

            {/* Clock cardinal hour numbers: 12 (top), 3 (right), 6 (bottom), 9 (left) */}
            {[
              { label: '12', deg: 0 },
              { label: '3', deg: 90 },
              { label: '6', deg: 180 },
              { label: '9', deg: 270 },
            ].map((item, idx) => {
              const pos = polarToCartesian(center, center, radius - (stroke / 2) - 15, item.deg - 90)
              return (
                <text
                  key={idx}
                  x={pos.x}
                  y={pos.y + 3.5}
                  textAnchor="middle"
                  className="text-[9.5px] font-black fill-slate-400 dark:fill-slate-500 select-none pointer-events-none"
                >
                  {fmt(item.label)}
                </text>
              )
            })}

            {/* Active sleep progress arc */}
            <path
              d={arcPath}
              fill="none"
              stroke={`url(#${gradId})`}
              strokeWidth={stroke}
              strokeLinecap="round"
            />

            {/* Bedtime handle with Bed Icon */}
            <g transform={`translate(${startCoord.x}, ${startCoord.y})`}>
              <circle r={10} fill="#6D28D9" stroke="#ffffff" strokeWidth={2} />
              <g transform="translate(-5, -5) scale(0.42)">
                <path d="M3.6 7.4v12M20.4 10.4v9M3.6 15.6h16.8" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
                <rect x="6.2" y="9.2" width="4.4" height="3.6" rx="1.1" fill="#ffffff" />
                <rect x="13.4" y="9.2" width="4.4" height="3.6" rx="1.1" fill="#ffffff" />
              </g>
            </g>

            {/* Wake time handle with Sun Icon */}
            <g transform={`translate(${endCoord.x}, ${endCoord.y})`}>
              <circle r={10} fill="#7E22CE" stroke="#ffffff" strokeWidth={2} />
              <g transform="translate(-5, -5) scale(0.42)">
                <circle cx="12" cy="12" r="4.4" stroke="#ffffff" strokeWidth="2.2" fill="none" />
                <path d="M12 3.6v2M12 18.4v2M20.4 12h-2M5.6 12h-2M17.94 6.06l-1.42 1.42M7.48 16.52l-1.42 1.42M17.94 17.94l-1.42-1.42M7.48 7.48 6.06 6.06" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
              </g>
            </g>
          </svg>

          {/* Center Info in Dial */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
            <span className="text-[21px] sm:text-[23px] font-black text-slate-900 dark:text-white tracking-tight leading-none tabular-nums">
              {fmt(hours)}:{fmt(String(mins).padStart(2, '0'))}
            </span>
            <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 mt-1">
              {t("Duration")}
            </span>
            {interactive && (
              <span className="mt-1 inline-flex items-center gap-0.5 text-[9.5px] font-bold text-purple-600 dark:text-purple-400 opacity-80 group-hover:opacity-100 transition-opacity">
                <Icon name="pencil" size={9} />
                <span>{t("Edit")}</span>
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Interactive Bedtime & Wake Time Twin Cards */}
      <div className="mt-4 pt-3.5 border-t border-black/[0.06] dark:border-white/[0.08]">
        <div className="grid grid-cols-2 gap-2.5">
          {/* 1. Bedtime Card (Start) */}
          <button
            type="button"
            onClick={interactive ? onOpenLog : undefined}
            disabled={!interactive}
            className="group p-3 rounded-2xl bg-purple-50/60 dark:bg-white/[0.035] border border-purple-500/15 dark:border-purple-400/15 hover:border-purple-400/45 hover:bg-purple-50 dark:hover:bg-purple-500/10 transition-all cursor-pointer active:scale-[0.98] text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-500 disabled:cursor-default"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {t("Bedtime")}
                </span>
                <div className="text-[20px] sm:text-[22px] font-black text-slate-900 dark:text-white mt-1 tracking-tight leading-none tabular-nums" dir="ltr">
                  {fmt(bedTime || '23:30')}
                </div>
              </div>
              <CardIcon name="moon" tone="purple" size="sm" aria-hidden="true" />
            </div>
          </button>

          {/* 2. Wake Time Card (End) */}
          <button
            type="button"
            onClick={interactive ? onOpenLog : undefined}
            disabled={!interactive}
            className="group p-3 rounded-2xl bg-amber-50/50 dark:bg-white/[0.035] border border-amber-500/15 dark:border-amber-400/15 hover:border-amber-400/45 hover:bg-amber-50/80 dark:hover:bg-amber-500/10 transition-all cursor-pointer active:scale-[0.98] text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 disabled:cursor-default"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {t("Wake time")}
                </span>
                <div className="text-[20px] sm:text-[22px] font-black text-slate-900 dark:text-white mt-1 tracking-tight leading-none tabular-nums" dir="ltr">
                  {fmt(wakeTime || '07:15')}
                </div>
              </div>
              <CardIcon name="sun" tone="amber" size="sm" aria-hidden="true" />
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
