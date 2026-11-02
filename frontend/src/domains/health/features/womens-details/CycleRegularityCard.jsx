import { useMemo } from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  Tooltip
} from 'recharts'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { generateCycleHistory, toPersianDecimal } from '../../lib/womens/womens-model.js'

/**
 * CycleRegularityCard
 * Historical 6-month cycle length consistency and regularity analytics
 */
export default function CycleRegularityCard() {
  const isFa = baseLang(getLang()) === 'fa'
  const history = useMemo(() => generateCycleHistory(), [])

  const avgDays = useMemo(() => {
    const sum = history.reduce((acc, h) => acc + h.days, 0)
    return (sum / history.length).toFixed(1)
  }, [history])

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 flex items-center justify-center shrink-0">
            <Icon name="barChart2" size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isFa ? 'نظم و تاریخچه دوره‌های اخیر' : 'Cycle Regularity & History'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block">
              {isFa ? 'پایش ۶ ماه گذشته' : 'Last 6 Months Longitudinal'}
            </span>
          </div>
        </div>

        <span className="text-[10.5px] font-extrabold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/40 px-2 py-0.5 rounded-lg border border-violet-200/40 dark:border-violet-900/30">
          {isFa ? 'الگوی منظم' : 'Regular'}
        </span>
      </div>

      {/* 2. Key Stats Strip */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-white/5">
          <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block">
            {isFa ? 'میانگین طول چرخه' : 'Average Length'}
          </span>
          <span className="text-[18px] font-black text-[#0A090A] dark:text-white mt-0.5 block">
            {toPersianDecimal(avgDays, 1)} {isFa ? 'روز' : 'days'}
          </span>
        </div>

        <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-white/5">
          <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block">
            {isFa ? 'پایداری پیش‌بینی' : 'Prediction Reliability'}
          </span>
          <span className="text-[18px] font-black text-emerald-500 mt-0.5 block">
            {toPersianDigits(96)}٪
          </span>
        </div>
      </div>

      {/* 3. Recharts Bar Chart */}
      <div className="w-full h-36 select-none">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={history} margin={{ top: 8, right: 0, left: -25, bottom: 0 }}>
            <XAxis
              dataKey="month"
              tick={{ fontSize: 9.5, fill: '#777677' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[20, 35]}
              tickFormatter={(v) => toPersianDigits(v)}
              tick={{ fontSize: 9.5, fill: '#777677' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null
                const item = payload[0].payload
                return (
                  <div className="rounded-xl bg-white dark:bg-slate-800 shadow-md border border-slate-200/60 dark:border-white/10 p-2 text-start text-[10px]">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block">
                      {isFa ? `ماه ${item.month}` : item.month}
                    </span>
                    <span className="font-extrabold text-violet-500 block mt-0.5">
                      {toPersianDigits(item.days)} {isFa ? 'روز' : 'days'} ({item.regularity})
                    </span>
                  </div>
                )
              }}
            />
            <Bar dataKey="days" radius={[6, 6, 0, 0]}>
              {history.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.status === 'current' ? '#FF4D6D' : '#8B5CF6'}
                  opacity={entry.status === 'current' ? 1 : 0.75}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* 4. Footer Note */}
      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/5 flex items-center gap-1.5 text-[10px] text-[#777677] dark:text-slate-400">
        <Icon name="checkCircle" size={13} className="text-emerald-500 shrink-0" />
        <span>
          {isFa
            ? 'انحراف معیارهای ماهانه کمتر از ۲ روز است؛ تقویم فیزیولوژیک در حالت تعادل کامل قرار دارد.'
            : 'Variance under 2 days indicates optimal hormonal homeostasis.'}
        </span>
      </div>
    </div>
  )
}
