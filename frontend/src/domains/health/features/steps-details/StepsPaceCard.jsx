import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ReferenceLine,
  Tooltip,
} from 'recharts'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  STEPS_PALETTE,
  STEPS_CADENCE_DEMO,
  stepsPaceZone,
  stepsFormatNumber,
} from '../../lib/steps/steps-helper.js'

export default function StepsPaceCard({
  cadenceData = STEPS_CADENCE_DEMO,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [windowSlice, setWindowSlice] = useState(6) // 6 | 12 | 24
  const [selectedHour, setSelectedHour] = useState(18)

  const briskThreshold = 100

  // Count hours above brisk threshold
  const briskCount = useMemo(() => {
    return cadenceData.filter((spm) => spm >= briskThreshold).length
  }, [cadenceData])

  // Windowed data slice
  const displayData = useMemo(() => {
    const full = cadenceData.map((spm, hour) => ({
      hour,
      label: `${toPersianDigits(String(hour).padStart(2, '0'))}:۰۰`,
      spm,
    }))
    if (windowSlice === 24) return full
    const start = Math.max(0, Math.min(24 - windowSlice, selectedHour - Math.floor(windowSlice / 2)))
    return full.slice(start, start + windowSlice)
  }, [cadenceData, windowSlice, selectedHour])

  const currentSpm = cadenceData[selectedHour] ?? 0
  const zone = stepsPaceZone(currentSpm)

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start relative overflow-hidden transition-all">
      {/* Ever Health Atmospheric Corner Glow */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 blur-3xl -z-0"
        aria-hidden="true"
      />

      {/* Header and Window Zoomer */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="bolt" tone="mint" size="sm" />
          <div>
            <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
              {isFa ? 'آهنگ قدم‌زدن (کادنس)' : 'Walking Cadence & Pace'}
            </h3>
            <p className="text-[11px] text-[var(--label-2)] m-0 mt-0.5">
              {isFa ? 'گام بر دقیقه (SPM) و بازه‌های هوازی تند' : 'Steps per minute & brisk cardio thresholds'}
            </p>
          </div>
        </div>

        {/* Window Selector */}
        <div className="flex items-center p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
          {[
            { hours: 6, label: isFa ? '۶س' : '6h' },
            { hours: 12, label: isFa ? '۱۲س' : '12h' },
            { hours: 24, label: isFa ? '۲۴س' : '24h' },
          ].map((w) => (
            <button
              key={w.hours}
              type="button"
              onClick={() => setWindowSlice(w.hours)}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                windowSlice === w.hours
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reading Banner with Hour Steppers */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)]/60 mb-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-[var(--label)] leading-none">
              {stepsFormatNumber(currentSpm)}
            </span>
            <span className="text-xs text-[var(--label-2)] font-semibold">
              {isFa ? `قدم/دقیقه در ساعت ${toPersianDigits(selectedHour)}:۰۰` : `SPM at ${selectedHour}:00`}
            </span>
          </div>

          <div className="mt-1.5 flex items-center gap-2">
            <span
              className="px-2 py-0.5 rounded-md text-[10px] font-extrabold"
              style={{
                backgroundColor: `${zone.color}20`,
                color: zone.color,
              }}
            >
              {zone.label}
            </span>
            {briskCount > 0 && (
              <span className="text-[10px] text-[var(--label-2)] font-medium">
                {isFa ? `${toPersianDigits(briskCount)} ساعت پیاده‌روی تند امروز` : `${briskCount} brisk hours today`}
              </span>
            )}
          </div>
        </div>

        {/* Steppers */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={selectedHour <= 0}
            onClick={() => setSelectedHour((h) => Math.max(0, h - 1))}
            className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 text-[var(--label)] flex items-center justify-center border border-[var(--border)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-xs"
            aria-label="ساعت قبل"
          >
            <Icon name="chevronRight" size={13} />
          </button>
          <button
            type="button"
            disabled={selectedHour >= 23}
            onClick={() => setSelectedHour((h) => Math.min(23, h + 1))}
            className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 text-[var(--label)] flex items-center justify-center border border-[var(--border)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer shadow-xs"
            aria-label="ساعت بعد"
          >
            <Icon name="chevronLeft" size={13} />
          </button>
        </div>
      </div>

      {/* Cadence Spline Chart */}
      <div className="h-40 w-full pt-1">
        {!cadenceData.length || cadenceData.every((c) => !c) ? (
          <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/40">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isFa ? 'داده آهنگ قدم (کادنس) برای این روز ثبت نشده است' : 'No cadence telemetry recorded for this day'}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              {isFa ? 'با ثبت پیاده‌روی فعال، نوسان گام بر دقیقه در طول روز ترسیم می‌شود' : 'Log active walking to stream steps per minute'}
            </span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={displayData}
              onClick={(e) => {
                if (e?.activePayload?.[0]?.payload?.hour != null) {
                  setSelectedHour(e.activePayload[0].payload.hour)
                }
              }}
            >
              <defs>
                <linearGradient id="cadenceGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={STEPS_PALETTE.greenDeep} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={STEPS_PALETTE.green} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="hour"
                tickFormatter={(val) => toPersianDigits(val)}
                stroke="var(--label-3)"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis hide domain={[0, 140]} />
              <ReferenceLine
                y={briskThreshold}
                stroke={STEPS_PALETTE.greenDeep}
                strokeDasharray="3 3"
                strokeWidth={1.5}
                label={{
                  value: isFa ? 'مرز تندرو (۱۰۰)' : 'Brisk (100)',
                  position: 'insideTopRight',
                  fill: STEPS_PALETTE.greenDeep,
                  fontSize: 10,
                }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload
                    return (
                      <div className="p-2 rounded-xl bg-slate-900/90 text-white text-[11px] shadow-lg backdrop-blur-xs border border-white/10">
                        <div className="font-bold">{d.label}</div>
                        <div className="text-emerald-400 font-extrabold mt-0.5">
                          {toPersianDigits(d.spm)} {isFa ? 'گام/دقیقه' : 'SPM'}
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Area
                type="monotone"
                dataKey="spm"
                stroke={STEPS_PALETTE.greenDeep}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#cadenceGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
