import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Cell,
} from 'recharts'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  STEPS_PALETTE,
  stepsFormatNumber,
  stepsWeekdayFull,
} from '../../lib/steps/steps-helper.js'

export default function StepsTrendCard({
  trendData,
  dailyGoal = 10000,
  children,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [range, setRange] = useState('week') // 'week' | 'month' | 'sixMonths'
  const [selectedIndex, setSelectedIndex] = useState(null)

  const bars = useMemo(() => {
    if (!trendData) return []
    return trendData[range] || []
  }, [trendData, range])

  const stats = useMemo(() => {
    const recorded = bars.filter(bar => bar.steps != null)
    if (!recorded.length) return { avg: 0, peak: 0, metCount: 0 }
    const total = recorded.reduce((sum, b) => sum + b.steps, 0)
    const peak = Math.max(...recorded.map((b) => b.steps))
    const met = recorded.filter((b) => b.steps >= dailyGoal).length
    return {
      avg: Math.round(total / recorded.length),
      peak,
      metCount: met,
    }
  }, [bars, dailyGoal])

  const activeIndex = selectedIndex != null && selectedIndex < bars.length
    ? selectedIndex
    : bars.findLastIndex(bar => bar.steps != null)
  const selectedBar = bars[activeIndex] || { label: '', steps: 0 }
  const isGoalMet = selectedBar.steps >= dailyGoal

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start relative overflow-hidden transition-all">
      {/* Ever Health Atmospheric Corner Glow */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 blur-3xl -z-0"
        aria-hidden="true"
      />

      {/* Header and Range Selector */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="trendingUp" tone="mint" size="sm" />
          <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
            {isFa ? 'روند و تاریخچه قدم‌ها' : 'Steps Trend & History'}
          </h3>
        </div>

        <div className="flex items-center p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
          {[
            { id: 'week', label: isFa ? 'هفتگی' : 'Week' },
            { id: 'month', label: isFa ? 'ماهانه' : 'Month' },
            { id: 'sixMonths', label: isFa ? '۶ ماهه' : '6M' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setRange(tab.id)
                setSelectedIndex(null)
              }}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${
                range === tab.id
                  ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Metric Summary Pillars */}
      <div className="grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)]/60 mb-4">
        <div className="text-center">
          <div className="text-[10px] text-[var(--label-2)] font-semibold">
            {isFa ? 'میانگین دوره' : 'Average'}
          </div>
          <div className="text-sm sm:text-base font-black text-[var(--label)] mt-0.5">
            {stepsFormatNumber(stats.avg)}
          </div>
        </div>

        <div className="text-center border-x border-[var(--border)]">
          <div className="text-[10px] text-[var(--label-2)] font-semibold">
            {isFa ? 'بیشترین رکورد' : 'Peak'}
          </div>
          <div className="text-sm sm:text-base font-black text-[var(--label)] mt-0.5">
            {stepsFormatNumber(stats.peak)}
          </div>
        </div>

        <div className="text-center">
          <div className="text-[10px] text-[var(--label-2)] font-semibold">
            {isFa ? 'رسیدن به هدف' : 'Target Met'}
          </div>
          <div className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
            {isFa ? `${stepsFormatNumber(stats.metCount)} از ${stepsFormatNumber(bars.length)}` : `${stats.metCount} / ${bars.length}`}
          </div>
        </div>
      </div>

      {/* Trend Bar Chart */}
      <div className="h-44 w-full pt-1">
        {!bars.length ? (
          <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/40">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isFa ? 'داده‌ای برای این بازه ثبت نشده است' : 'No steps data for this period'}
            </span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={bars}
              onClick={(e) => {
                if (e?.activeTooltipIndex != null && bars[e.activeTooltipIndex]?.steps != null) {
                  setSelectedIndex(e.activeTooltipIndex)
                }
              }}
            >
              <XAxis
                dataKey="label"
                interval={isFa && range === 'week' ? 0 : undefined}
                reversed={isFa && (range === 'week' || range === 'month')}
                stroke="var(--label-3)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis hide domain={[0, Math.max(stats.peak, dailyGoal) * 1.15]} />
              <ReferenceLine
                y={dailyGoal}
                stroke={STEPS_PALETTE.greenDeep}
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload
                    return (
                      <div className="p-2 rounded-xl bg-slate-900/90 text-white text-[11px] shadow-lg backdrop-blur-xs border border-white/10">
                        <div className="font-bold">{d.label}</div>
                        <div className="text-emerald-400 font-extrabold mt-0.5">
                          {stepsFormatNumber(d.steps)} {isFa ? 'قدم' : 'steps'}
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar dataKey="steps" radius={[5, 5, 0, 0]} className="cursor-pointer">
                {bars.map((entry, index) => {
                  const met = entry.steps >= dailyGoal
                  const isSelected = index === activeIndex
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={met ? STEPS_PALETTE.greenDeep : STEPS_PALETTE.amber}
                      opacity={isSelected ? 1 : 0.75}
                      stroke={isSelected ? '#ffffff' : 'transparent'}
                      strokeWidth={isSelected ? 2 : 0}
                    />
                  )
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Selected Day Info Strip */}
      <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--border)]/60 mt-3 text-xs">
        <span className="font-bold text-[var(--label)]">
          {range === 'week' ? stepsWeekdayFull(selectedBar.label) : selectedBar.label}
        </span>
        <div className="flex items-center gap-2">
          <span className="font-black text-emerald-600 dark:text-emerald-400">
            {stepsFormatNumber(selectedBar.steps)} {isFa ? 'قدم' : 'steps'}
          </span>
          <span
            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
              isGoalMet
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            }`}
          >
            {isGoalMet
              ? isFa ? 'هدف زده شد ✓' : 'Goal met'
              : isFa ? 'کمتر از هدف' : 'Below goal'}
          </span>
        </div>
      </div>

      {/* Optional Embedded Daily Log Section */}
      {children && <div className="mt-4 pt-4 border-t border-[var(--border)]">{children}</div>}
    </div>
  )
}
