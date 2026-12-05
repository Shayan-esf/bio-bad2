import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { parseTimeToMinutes } from '../../lib/sleep/sleep-model.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * 24-hour radial circadian clock dial matching Figma & Delband sleep_duration_clock.dart.
 */
export default function SleepDurationClockCard({
  bedTime = '23:30',
  wakeTime = '07:15',
  durationMinutes = 465,
  score = 88,
  efficiency = 92,
  onOpenLog,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const bedM = parseTimeToMinutes(bedTime)
  const durM = durationMinutes ?? 0

  // 12-hour clock face mapping (720 minutes = 360 deg -> 1 min = 0.5 deg)
  // 12:00 / 00:00 is top (-90 deg)
  const bed12M = bedM % 720
  const bedAngleDeg = (bed12M / 720) * 360 - 90
  const sweepAngleDeg = Math.min(359.9, Math.max(10, (durM / 720) * 360))
  const wakeAngleDeg = bedAngleDeg + sweepAngleDeg

  const radius = 78
  const stroke = 15
  const center = 100

  // Trig helpers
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

  const diffM = 480 - durM
  const headline = score >= 85
    ? (isFa ? 'عالی و بسیار ترمیمی' : 'Optimal & Restorative')
    : score >= 70
    ? (isFa ? 'خوب، اما کمی کوتاه' : 'Good, but slightly short')
    : (isFa ? 'کوتاه، نیاز به استراحت' : 'Short, rest needed')

  const subline = diffM > 0
    ? (isFa ? `${toPersianDigits(diffM)} دقیقه کمتر از هدف ۸ ساعته` : `${diffM}m below 8h target`)
    : (isFa ? 'رسیدن کامل به هدف ۸ ساعته' : '8h sleep target achieved')

  return (
    <div className="card purple card-sleep !p-4 sm:!p-5 mb-4 rounded-3xl relative overflow-hidden bg-white/90 dark:bg-[#151221] border border-purple-500/15 dark:border-white/5 shadow-xs" data-tone="purple">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-5" dir="rtl">
        {/* Right side (RTL start): Score, Headline, Goal comparison, Badge */}
        <div className="flex-1 min-w-0 text-start w-full sm:w-auto">
          {/* 1. Score display */}
          <div className="flex items-baseline gap-1">
            <span className="text-[34px] sm:text-[40px] font-black text-slate-900 dark:text-white tracking-tight leading-none">
              {score == null ? '—' : toPersianDigits(score)}
            </span>
            <span className="text-[16px] sm:text-[18px] font-bold text-slate-400 dark:text-slate-500">
              {isFa ? '/ ۱۰۰' : '/ 100'}
            </span>
          </div>

          {/* 2. Headline */}
          <h3 className="m-0 text-[17px] sm:text-[19px] font-black text-slate-900 dark:text-white mt-1.5 leading-tight">
            {headline}
          </h3>

          {/* 3. Duration relative to target */}
          <p className="text-[13px] sm:text-[14px] text-purple-600 dark:text-purple-400 mt-1 font-bold leading-normal">
            {subline}
          </p>

          {/* 4. Habit pill badge */}
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-black border border-emerald-500/15">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            <span>{isFa ? 'در محدوده همیشگی' : 'In usual range'}</span>
          </div>
        </div>

        {/* Left side (RTL end): Circular Analog Clock Dial */}
        <div className="relative w-44 h-44 sm:w-48 sm:h-48 shrink-0 cursor-pointer select-none" onClick={onOpenLog} dir="ltr">
          <svg className="w-full h-full" viewBox="0 0 200 200">
            <defs>
              <linearGradient id="sleepClockArcGrad" x1="0%" y1="0%" x2="100%" y2="100%">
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
              className="text-purple-100 dark:text-purple-950/40"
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
                  stroke={isHour ? 'currentColor' : 'currentColor'}
                  strokeWidth={isHour ? 1.4 : 0.8}
                  className={isHour ? 'text-slate-300 dark:text-slate-600' : 'text-slate-200 dark:text-slate-700'}
                />
              )
            })}

            {/* Clock cardinal hour numbers: 12 (top), 3 (right), 6 (bottom), 9 (left) */}
            {[
              { label: '۱۲', deg: 0 },
              { label: '۳', deg: 90 },
              { label: '۶', deg: 180 },
              { label: '۹', deg: 270 },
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
                  {toPersianDigits(item.label)}
                </text>
              )
            })}

            {/* Active sleep progress arc */}
            <path
              d={arcPath}
              fill="none"
              stroke="url(#sleepClockArcGrad)"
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
            <span className="text-[20px] sm:text-[22px] font-black text-slate-900 dark:text-white tracking-tight leading-none">
              {toPersianDigits(hours)}:{toPersianDigits(String(mins).padStart(2, '0'))}
            </span>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 mt-1">
              {isFa ? 'مدت خواب' : 'Duration'}
            </span>
          </div>
        </div>
      </div>

      {/* Compact Bedtime & Wake Time Twin Cards */}
      <div className="mt-3.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
        <div className="grid grid-cols-2 gap-2.5" dir="rtl">
          {/* 1. Wake Time Card (RTL Right side) */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-white/70 dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05] relative overflow-hidden shadow-2xs backdrop-blur-md text-start">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] font-bold text-slate-500 dark:text-slate-400">
                {isFa ? 'ساعت بیداری' : 'Wake time'}
              </span>
              <div className="w-7 h-7 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center shadow-xs shrink-0">
                <Icon name="sun" style={{ fontSize: 13 }} />
              </div>
            </div>
            <div className="text-[19px] sm:text-[21px] font-black text-slate-900 dark:text-white mt-1 tracking-tight leading-none">
              {toPersianDigits(wakeTime || '۰۷:۱۵')}
            </div>
          </div>

          {/* 2. Bedtime Card (RTL Left side) */}
          <div className="p-2.5 sm:p-3 rounded-2xl bg-white/70 dark:bg-white/[0.03] border border-purple-500/15 dark:border-purple-400/15 relative overflow-hidden shadow-2xs backdrop-blur-md text-start">
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11.5px] font-bold text-slate-500 dark:text-slate-400">
                {isFa ? 'ساعت خوابیدن' : 'Bedtime'}
              </span>
              <div className="w-7 h-7 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-xs shrink-0">
                <Icon name="bed" style={{ fontSize: 13 }} />
              </div>
            </div>
            <div className="text-[19px] sm:text-[21px] font-black text-slate-900 dark:text-white mt-1 tracking-tight leading-none">
              {toPersianDigits(bedTime || '۲۳:۳۰')}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
