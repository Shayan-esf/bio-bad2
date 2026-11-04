import { useState, useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  STEPS_PALETTE,
  stepsFormatNumber,
} from '../../lib/steps/steps-helper.js'

export default function StepsHourlyCard({
  hoursData = [],
  dailyGoal = 10000,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [chartMode, setChartMode] = useState('hourly') // 'hourly' | 'cumulative'
  const [selectedHour, setSelectedHour] = useState(13)

  // Calculate cumulative steps
  const { chartData, cumulativeTotal } = useMemo(() => {
    let running = 0
    const data = hoursData.map((h) => {
      running += h.steps
      return {
        hour: h.hour,
        label: `${toPersianDigits(String(h.hour).padStart(2, '0'))}:۰۰`,
        steps: h.steps,
        cumulative: running,
      }
    })
    return { chartData: data, cumulativeTotal: running }
  }, [hoursData])

  // Find peak hour
  const peakHour = useMemo(() => {
    return hoursData.reduce(
      (max, curr) => (curr.steps > max.steps ? curr : max),
      { hour: 0, steps: 0 }
    )
  }, [hoursData])

  // Day parts breakdown
  const dayParts = useMemo(() => {
    const sumBetween = (from, to) =>
      hoursData
        .filter((h) => h.hour >= from && h.hour < to)
        .reduce((sum, h) => sum + h.steps, 0)

    return [
      { id: 'morning', label: 'صبح', range: '۰۵-۱۲', steps: sumBetween(5, 12), jumpHour: 8, color: '#E8A400' },
      { id: 'noon', label: 'ظهر', range: '۱۲-۱۶', steps: sumBetween(12, 16), jumpHour: 13, color: '#41B0F1' },
      { id: 'afternoon', label: 'عصر', range: '۱۶-۲۰', steps: sumBetween(16, 20), jumpHour: 18, color: '#23A26D' },
      { id: 'night', label: 'شب', range: '۲۰-۰۵', steps: sumBetween(20, 24) + sumBetween(0, 5), jumpHour: 21, color: '#8B5BE8' },
    ]
  }, [hoursData])

  const currentSelection = chartData.find((d) => d.hour === selectedHour) || chartData[0] || { steps: 0, cumulative: 0 }

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start relative overflow-hidden transition-all">
      {/* Ever Health Atmospheric Corner Glow */}
      <div
        className="pointer-events-none absolute -top-12 -right-12 w-48 h-48 rounded-full bg-sky-500/10 dark:bg-sky-500/15 blur-3xl -z-0"
        aria-hidden="true"
      />

      {/* Header Row with Mode Toggle */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="clock" tone="blue" size="sm" />
          <div>
            <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
              {isFa ? 'توزیع قدم‌های شبانه‌روز' : 'Daily Hourly Cadence'}
            </h3>
            <p className="text-[11px] text-[var(--label-2)] m-0 mt-0.5">
              {chartMode === 'hourly'
                ? isFa ? 'میزان گام‌های ثبت‌شده در هر ساعت' : 'Steps registered per hour slot'
                : isFa ? 'روند صعودی انباشت گام تا هدف روزانه' : 'Cumulative steps accumulation curve'}
            </p>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--border)] shrink-0">
          <button
            type="button"
            onClick={() => setChartMode('hourly')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${
              chartMode === 'hourly'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'ساعتی' : 'Hourly'}
          </button>
          <button
            type="button"
            onClick={() => setChartMode('cumulative')}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 cursor-pointer ${
              chartMode === 'cumulative'
                ? 'bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'تجمعی' : 'Cumulative'}
          </button>
        </div>
      </div>

      {/* Selected Hour Stat Banner */}
      <div className="flex items-baseline gap-2 mb-3 p-3 rounded-2xl bg-[var(--surface-2)]/50 border border-[var(--border)]/60">
        <div className="text-xl font-black text-[var(--label)] leading-none">
          {stepsFormatNumber(chartMode === 'hourly' ? currentSelection.steps : currentSelection.cumulative)}
        </div>
        <span className="text-xs text-[var(--label-2)] font-semibold">
          {chartMode === 'hourly'
            ? isFa ? `گام در ساعت ${toPersianDigits(selectedHour)}:۰۰` : `steps at ${selectedHour}:00`
            : isFa ? `گام تجمیعی تا ساعت ${toPersianDigits(selectedHour)}:۰۰` : `cumulative up to ${selectedHour}:00`}
        </span>
        {selectedHour === peakHour.hour && chartMode === 'hourly' && (
          <span className="ms-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-extrabold">
            <Icon name="trophy" size={11} />
            {isFa ? 'اوج فعالیت' : 'Peak Hour'}
          </span>
        )}
      </div>

      {/* Chart Canvas */}
      <div className="h-44 w-full pt-2">
        {hoursData.length === 0 || cumulativeTotal === 0 ? (
          <div className="h-full w-full flex flex-col items-center justify-center p-4 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/40">
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
              {isFa ? 'داده گام‌شمار برای این روز ثبت نشده است' : 'No steps recorded for this day'}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              {isFa ? 'با اتصال ساعت یا گوشی، گام‌های روزانه اینجا نمایش داده می‌شود' : 'Connect tracker or phone to stream daily steps'}
            </span>
          </div>
        ) : (
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'hourly' ? (
            <BarChart
              data={chartData}
              onClick={(e) => {
                if (e?.activePayload?.[0]?.payload?.hour != null) {
                  setSelectedHour(e.activePayload[0].payload.hour)
                }
              }}
            >
              <XAxis
                dataKey="hour"
                tickFormatter={(val) => (val % 3 === 0 ? toPersianDigits(val) : '')}
                stroke="var(--label-3)"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis hide domain={[0, 'dataMax + 100']} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload
                    return (
                      <div className="p-2 rounded-xl bg-slate-900/90 text-white text-[11px] shadow-lg backdrop-blur-xs border border-white/10">
                        <div className="font-bold">{d.label}</div>
                        <div className="text-emerald-400 font-extrabold mt-0.5">
                          {stepsFormatNumber(d.steps)} {isFa ? 'گام' : 'steps'}
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar
                dataKey="steps"
                radius={[4, 4, 0, 0]}
                fill={STEPS_PALETTE.green}
                className="transition-colors cursor-pointer"
              />
            </BarChart>
          ) : (
            <AreaChart
              data={chartData}
              onClick={(e) => {
                if (e?.activePayload?.[0]?.payload?.hour != null) {
                  setSelectedHour(e.activePayload[0].payload.hour)
                }
              }}
            >
              <defs>
                <linearGradient id="stepsCumulativeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={STEPS_PALETTE.greenDeep} stopOpacity={0.4} />
                  <stop offset="95%" stopColor={STEPS_PALETTE.green} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="hour"
                tickFormatter={(val) => (val % 4 === 0 ? toPersianDigits(val) : '')}
                stroke="var(--label-3)"
                fontSize={10}
                tickLine={false}
                axisLine={false}
              />
              <YAxis hide domain={[0, Math.max(dailyGoal, cumulativeTotal) * 1.1]} />
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const d = payload[0].payload
                    return (
                      <div className="p-2 rounded-xl bg-slate-900/90 text-white text-[11px] shadow-lg backdrop-blur-xs border border-white/10">
                        <div className="font-bold">{d.label}</div>
                        <div className="text-emerald-400 font-extrabold mt-0.5">
                          {stepsFormatNumber(d.cumulative)} {isFa ? 'گام انباشته' : 'cumulative'}
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Area
                type="monotone"
                dataKey="cumulative"
                stroke={STEPS_PALETTE.greenDeep}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#stepsCumulativeGrad)"
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
        )}
      </div>

      {/* 4 Day-Parts Selector Chips */}
      <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-[var(--border)]">
        {dayParts.map((part) => {
          const isCurrentPart =
            (part.id === 'morning' && selectedHour >= 5 && selectedHour < 12) ||
            (part.id === 'noon' && selectedHour >= 12 && selectedHour < 16) ||
            (part.id === 'afternoon' && selectedHour >= 16 && selectedHour < 20) ||
            (part.id === 'night' && (selectedHour >= 20 || selectedHour < 5))

          return (
            <button
              key={part.id}
              type="button"
              onClick={() => setSelectedHour(part.jumpHour)}
              className={`p-2 rounded-2xl flex flex-col items-center justify-center text-center transition-all active:scale-95 cursor-pointer border ${
                isCurrentPart
                  ? 'bg-white dark:bg-slate-800 border-emerald-500/40 shadow-xs ring-1 ring-emerald-500/20'
                  : 'bg-[var(--surface-2)]/40 hover:bg-[var(--surface-2)] border-transparent'
              }`}
            >
              <span className="text-[11px] font-bold" style={{ color: part.color }}>
                {part.label}
              </span>
              <span className="text-xs font-black text-[var(--label)] mt-0.5">
                {stepsFormatNumber(part.steps)}
              </span>
              <span className="text-[9.5px] text-[var(--label-2)] mt-0.5">
                {part.range}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
