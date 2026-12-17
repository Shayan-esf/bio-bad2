import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardHeader from '@shared/ui/CardHeader.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  calculateReadiness
} from '../../lib/womens/womens-model.js'

/**
 * CycleReadinessCard («آمادگی امروز برای تمرین»)
 * 1:1 port of Flutter `CycleReadinessCard` from `cycle_cards.dart`.
 * Calculates daily autonomic athletic readiness from HRV normalized
 * against the cycle's internal range rather than a population average.
 */
export default function CycleReadinessCard({
  day = 14,
  cycleLength = 28
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation

  const { ratio, title, advice, hrv } = useMemo(
    () => calculateReadiness(day),
    [day]
  )

  const color =
    ratio >= 0.7 ? '#10B981' : ratio >= 0.4 ? '#FFB703' : '#FF4D6D'

  const segments = 24
  const filledCount = Math.round(ratio * segments)

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={isFa ? 'آمادگی امروز برای تمرین' : 'Today’s Readiness'}
        icon="bolt"
        tone={ratio >= 0.7 ? 'mint' : ratio >= 0.4 ? 'amber' : 'rose'}
        showOpen={false}
        className="mb-3!"
        actions={
          <div
            className="px-2.5 py-1 rounded-full text-[10px] font-extrabold"
            style={{
              backgroundColor: `${color}1F`,
              color
            }}
          >
            {title}
          </div>
        }
      />

      {/* 2. 24-Segmented Progress Bar */}
      <div className="flex items-center gap-[2.5px] h-3 w-full mb-2.5">
        {Array.from({ length: segments }).map((_, idx) => {
          const isFilled = idx < filledCount
          return (
            <div
              key={idx}
              className="flex-1 h-full rounded-[2.5px] transition-all duration-300"
              style={{
                backgroundColor: isFilled ? color : 'var(--track, #ECECEE)'
              }}
            />
          )
        })}
      </div>

      {/* 3. Prescription Advice */}
      <p className="text-[11.5px] font-bold leading-[1.8] text-[#0A090A] dark:text-slate-200 m-0 mb-2">
        {advice}
      </p>

      {/* 4. Physiological Context Footnote */}
      <p className="text-[9.5px] leading-[1.7] text-[#777677] dark:text-slate-400 m-0">
        {isFa
          ? `بر پایه‌ی HRV امروز (${toPersianDigits(hrv)} میلی‌ثانیه) در برابر دامنه‌ی همین چرخه، نه میانگین عمومی — فاز ${phase.name} خودش HRV را پایین‌تر می‌آورد.`
          : `Based on today's HRV (${hrv}ms) relative to this cycle’s range — ${phase.name} phase naturally lowers autonomic baseline.`}
      </p>
    </div>
  )
}
