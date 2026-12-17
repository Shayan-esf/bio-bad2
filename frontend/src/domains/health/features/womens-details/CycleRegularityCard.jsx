import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { PAST_CYCLES, calculateRegularity } from '../../lib/womens/womens-model.js'

/**
 * CycleRegularityCard («نظم چرخه»)
 * 1:1 port of Flutter `CycleRegularityCard` from `cycle_cards.dart`.
 * Evaluates historical cycle regularity, displays split-bar chart
 * (bleeding days vs remaining cycle) and statistical min/avg/max metrics.
 */
export default function CycleRegularityCard({
  past = PAST_CYCLES
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const metrics = useMemo(() => calculateRegularity(past), [past])
  const { regularity, label, average, shortest, longest } = metrics

  const colour =
    regularity >= 0.8 ? '#10B981' : regularity >= 0.55 ? '#FFB703' : '#FF4D6D'

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'نظم چرخه' : 'Cycle Regularity'}
        icon="chartBar"
        tone={regularity >= 0.8 ? 'mint' : regularity >= 0.55 ? 'amber' : 'rose'}
        showOpen={false}
        className="mb-3.5!"
        actions={
          <div
            className="px-2.5 py-1 rounded-full text-[10px] font-extrabold"
            style={{
              backgroundColor: `${colour}1F`,
              color: colour
            }}
          >
            {label}
          </div>
        }
      />

      {/* 2. Split Bar Chart (92px height) */}
      <div className="h-[92px] flex items-end justify-between gap-1 mb-3">
        {past.map((cycle, idx) => {
          const periodShare = cycle.periodDays / cycle.length
          const barHeightPct = (cycle.length / longest) * 100

          return (
            <div
              key={cycle.label || idx}
              className="flex-1 flex flex-col items-center justify-end h-full px-1"
            >
              {/* Length number on top */}
              <span className="text-[9px] font-extrabold text-[#0A090A] dark:text-slate-200 mb-1">
                {toPersianDigits(cycle.length)}
              </span>

              {/* Proportional Split Bar */}
              <div
                className="w-5 rounded-[8px] overflow-hidden flex flex-col justify-end transition-all duration-500"
                style={{ height: `${barHeightPct}%` }}
              >
                {/* Luteal / rest of cycle */}
                <div
                  className="w-full bg-[#8B5CF6]/22 dark:bg-[#8B5CF6]/35"
                  style={{ height: `${(1 - periodShare) * 100}%` }}
                />

                {/* Period / bleeding days */}
                <div
                  className="w-full bg-[#FF4D6D]"
                  style={{ height: `${periodShare * 100}%` }}
                />
              </div>

              {/* Month label beneath bar */}
              <span className="text-[8.5px] text-[#777677] dark:text-slate-400 mt-1 truncate max-w-full">
                {cycle.label}
              </span>
            </div>
          )
        })}
      </div>

      {/* 3. Summary Stats Row */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-white/5">
        <div>
          <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mb-0.5">
            {isFa ? 'میانگین' : 'Average'}
          </span>
          <span className="text-[13px] font-extrabold text-[#0A090A] dark:text-white">
            {isFa ? `${toPersianDigits(average)} روز` : `${average} days`}
          </span>
        </div>

        <div>
          <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mb-0.5">
            {isFa ? 'کوتاه‌ترین' : 'Shortest'}
          </span>
          <span className="text-[13px] font-extrabold text-[#0A090A] dark:text-white">
            {isFa ? `${toPersianDigits(shortest)} روز` : `${shortest} days`}
          </span>
        </div>

        <div>
          <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mb-0.5">
            {isFa ? 'بلندترین' : 'Longest'}
          </span>
          <span className="text-[13px] font-extrabold text-[#0A090A] dark:text-white">
            {isFa ? `${toPersianDigits(longest)} روز` : `${longest} days`}
          </span>
        </div>
      </div>
    </div>
  )
}
