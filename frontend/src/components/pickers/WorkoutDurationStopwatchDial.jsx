import React from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '../../lib/app/sound.js'
import Icon from '../ui/Icon.jsx'

/**
 * Creative Workout Duration Stopwatch Dial & Physiological Zone Analyzer
 */
export default function WorkoutDurationStopwatchDial({
  value = 60,
  onChange,
  min = 20,
  max = 135,
}) {
  const currentDuration = Math.max(min, Math.min(max, Number(value) || 60))

  const setDurationClamped = next => {
    const clamped = Math.max(min, Math.min(max, Math.round(next)))
    if (clamped !== currentDuration) {
      vibrate(8)
      onChange?.(clamped)
    }
  }

  // Physiological training zone classification
  let zoneTitle = 'پنجره طلایی هایپرتروفی و عضله‌سازی'
  let zoneDesc = 'تعادل بهینه بین حجم تمرین و عدم ورود به مرحله کاتابولیسم'
  let zoneColor = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
  let zoneBadge = 'هایپرتروفی استاندارد'

  if (currentDuration <= 45) {
    zoneTitle = 'تمرین فشرده و پرانرژی (HIIT & Express)'
    zoneDesc = 'ایده‌آل برای چربی‌سوزی بالا، افزایش استقامت قلبی و زمان محدود'
    zoneColor = 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
    zoneBadge = 'تمرین سریع و هیت'
  } else if (currentDuration >= 80) {
    zoneTitle = 'جلسات سنگین قدرتی و پاورلیفتینگ'
    zoneDesc = 'زمان استراحت طولانی بین ست‌های سنگین ترکیبی (اسکوات، ددلیفت)'
    zoneColor = 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
    zoneBadge = 'قدرتی / پاورلیفتینگ'
  }

  // Stopwatch dial needle angle (0 to 120 mins mapped to 0 to 360 degrees)
  const needleAngle = (currentDuration / 120) * 360

  const presets = [30, 45, 60, 75, 90, 120]

  return (
    <div className="space-y-4 max-w-sm mx-auto select-none">
      {/* Stopwatch Gauge Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 space-y-4 shadow-sm text-center relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between text-start">
          <div>
            <div className="text-[12px] font-black text-[var(--label)]">کرونومتر مدت جلسه تمرین</div>
            <div className="text-[10px] text-[var(--label-3)]">تعیین زمان بهینه برای هر جلسه در باشگاه یا منزل</div>
          </div>
          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border ${zoneColor}`}>
            {zoneBadge}
          </span>
        </div>

        {/* Stopwatch Dial Gauge */}
        <div className="relative flex items-center justify-center py-1">
          {/* Stopwatch Crown & Bezel Container */}
          <div className="flex flex-col items-center justify-center">
            {/* Stopwatch Top Crown Button */}
            <div className="flex flex-col items-center -mb-1 z-10 pointer-events-none">
              <div className="w-6 h-2 rounded-t-sm bg-stone-300 dark:bg-stone-700 border border-black/10 dark:border-white/10 shadow-xs" />
              <div className="w-3 h-1 bg-stone-400 dark:bg-stone-600" />
            </div>

            {/* Bezel */}
            <div className="w-48 h-48 aspect-square rounded-full bg-gradient-to-br from-black/10 via-[var(--surface-1)] to-black/20 p-2.5 shadow-inner border border-black/10 dark:border-white/10 flex items-center justify-center relative">
              <div className="w-full h-full aspect-square rounded-full bg-[var(--surface-card)] relative flex items-center justify-center shadow-xs border border-black/5 dark:border-white/5 overflow-hidden">
                {/* Ticks ring & Track */}
                <svg className="w-full h-full absolute inset-0 pointer-events-none" viewBox="0 0 200 200">
                  {/* Background track */}
                  <circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" strokeWidth="2" className="text-black/5 dark:text-white/5" />
                  {/* Dashed ticks ring */}
                  <circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 8" className="text-[var(--label-3)] opacity-40" />
                  {/* Active Progress Arc */}
                  <circle
                    cx="100"
                    cy="100"
                    r="86"
                    fill="none"
                    stroke="#0284C7"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 86}
                    strokeDashoffset={2 * Math.PI * 86 * (1 - Math.min(1, currentDuration / 120))}
                    className="transition-all duration-200 origin-center -rotate-90"
                  />
                  {/* Minute numerals */}
                  <text x="100" y="27" textAnchor="middle" className="text-[9px] font-black fill-[var(--label-3)] font-mono">۰</text>
                  <text x="174" y="103" textAnchor="middle" className="text-[9px] font-black fill-[var(--label-3)] font-mono">۳۰</text>
                  <text x="100" y="180" textAnchor="middle" className="text-[9px] font-black fill-[var(--label-3)] font-mono">۶۰</text>
                  <text x="26" y="103" textAnchor="middle" className="text-[9px] font-black fill-[var(--label-3)] font-mono">۹۰</text>
                </svg>

                {/* Rotating Stopwatch Needle - Anchored at EXACT center */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 bottom-1/2 w-1 bg-[#0284C7] rounded-full shadow-md z-15 transition-transform duration-200 pointer-events-none"
                  style={{
                    height: '56px',
                    transformOrigin: 'bottom center',
                    transform: `rotate(${needleAngle}deg)`,
                  }}
                >
                  <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-[#0284C7] shadow-xs" />
                </div>

                {/* Center Pivot Pin - Placed at EXACT center */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-slate-800 dark:bg-slate-200 border-2 border-[#0284C7] shadow-md z-25 flex items-center justify-center pointer-events-none">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#0284C7]" />
                </div>

                {/* Digital Readout Badge */}
                <div className="absolute bottom-4 inset-x-0 flex flex-col items-center justify-center z-20 pointer-events-none">
                  <div className="px-2.5 py-0.5 rounded-xl bg-[var(--surface-card)]/90 backdrop-blur-xs border border-black/5 dark:border-white/5 flex items-baseline gap-1 shadow-xs">
                    <span className="text-[22px] font-black font-mono text-[#0284C7] dark:text-sky-400 tabular-nums leading-none">
                      {toPersianDigits(currentDuration)}
                    </span>
                    <span className="text-[10px] font-bold text-[var(--label-2)]">دقیقه</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Duration Shortcuts */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {presets.map(mins => {
            const isSel = currentDuration === mins
            return (
              <button
                key={mins}
                type="button"
                onClick={() => setDurationClamped(mins)}
                className={`py-2 rounded-xl text-center cursor-pointer transition-all ${
                  isSel
                    ? 'bg-[#0284C7] text-white font-black shadow-xs'
                    : 'bg-[var(--surface-3)] text-[var(--label)] hover:bg-[var(--surface-card)]'
                }`}
              >
                <div className="text-[13px] font-mono font-black">{toPersianDigits(mins)}</div>
                <div className="text-[9px] opacity-75">دقیقه</div>
              </button>
            )
          })}
        </div>

        {/* Stepper Buttons (-5, -1, +1, +5) */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setDurationClamped(currentDuration - 5)}
            className="flex-1 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer transition-colors active:scale-95"
          >
            -۵ د
          </button>
          <button
            type="button"
            onClick={() => setDurationClamped(currentDuration - 1)}
            className="w-11 h-10 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-base font-black cursor-pointer transition-colors active:scale-95"
          >
            -
          </button>
          <button
            type="button"
            onClick={() => setDurationClamped(currentDuration + 1)}
            className="w-11 h-10 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-base font-black cursor-pointer transition-colors active:scale-95"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setDurationClamped(currentDuration + 5)}
            className="flex-1 py-2 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-xs font-black cursor-pointer transition-colors active:scale-95"
          >
            +۵ د
          </button>
        </div>

        {/* Physiological Training Zone Description */}
        <div className="p-3 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5 text-start space-y-1">
          <div className="text-[11.5px] font-black text-[var(--label)]">{zoneTitle}</div>
          <div className="text-[10.5px] text-[var(--label-2)] leading-relaxed">{zoneDesc}</div>
        </div>
      </div>
    </div>
  )
}
