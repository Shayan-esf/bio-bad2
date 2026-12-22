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

export default function SleepMetricSheetChart({
  metricId,
  currentCfg,
  selectedPeriod,
  setSelectedPeriod,
  trendSeries,
  isFa,
  MetricCustomTooltip,
}) {
  return (
    <div className="p-4 rounded-3xl bg-[var(--surface)] border border-black/[0.06] dark:border-white/[0.08] shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[13px] font-black text-[var(--label)]">
          {t("Historical Trend")}
        </span>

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
            {t("Week")}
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
            {t("Month")}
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
            {t("6M")}
          </button>
        </div>
      </div>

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
  )
}
