import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'

function MetricCustomTooltip({ active, payload }) {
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

export default function SleepMetricTrendChart({
  metricId,
  currentCfg,
  selectedPeriod,
  setSelectedPeriod,
  hasData,
  trendSeries,
  isFa,
  sample,
}) {
  return (
    <div className="card p-5 mb-4 rounded-3xl bg-[var(--surface)] border border-black/[0.06] dark:border-white/[0.08] shadow-xs">
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <IllustratedIcon name="chart" size={23} />
          <span className="text-[13.5px] font-black text-[var(--label)]">
            {t("Historical Trend")}
          </span>
        </div>

        <div className="flex items-center p-1 rounded-2xl bg-[var(--surface-2)] gap-1">
          <button
            type="button"
            onClick={() => setSelectedPeriod('week')}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              selectedPeriod === 'week'
                ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {t("Week")}
          </button>
          <button
            type="button"
            onClick={() => setSelectedPeriod('month')}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              selectedPeriod === 'month'
                ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {t("Month")}
          </button>
          <button
            type="button"
            onClick={() => setSelectedPeriod('sixMonths')}
            className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold cursor-pointer transition-all ${
              selectedPeriod === 'sixMonths'
                ? 'bg-white dark:bg-slate-800 text-purple-600 dark:text-purple-400 shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            {t("6 Months")}
          </button>
        </div>
      </div>

      <div className="h-44 w-full pt-2" dir="ltr">
        {!hasData || !trendSeries.some(point => point.value != null) ? (
          <div className="h-full w-full rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-slate-50/50 dark:bg-slate-800/40">
            <span className="text-[11px] font-bold text-slate-900 dark:text-white">
              {t("No historical data recorded for this metric")}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
              {t("Connect wearable to sync sleep telemetry")}
            </span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendSeries} margin={{ top: 8, right: 10, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id={`grad-page-${metricId}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={currentCfg.color} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={currentCfg.color} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
              <XAxis
                dataKey="label"
                interval={isFa && selectedPeriod === 'week' ? 0 : undefined}
                reversed={isFa && selectedPeriod !== 'sixMonths'}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: 'var(--label-2)' }}
              />
              <YAxis
                domain={sample ? [50, 100] : [0, 'auto']}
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
                fill={`url(#grad-page-${metricId})`}
                activeDot={{ r: 5, fill: currentCfg.color, stroke: '#ffffff', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
