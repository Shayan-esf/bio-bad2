import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import CardHeader from '@shared/ui/CardHeader.jsx'
import {
  calculateCyclePhase,
  getCycleTips,
  CYCLE_PHASES
} from '../../lib/womens/womens-model.js'

/**
 * CyclePhaseDetailCard («این روز چه خبر است»)
 * 1:1 port of Delband's `CyclePhaseCard` (`cycle_cards.dart`),
 * with the AI assistant button intentionally excluded.
 */
export default function CyclePhaseDetailCard({
  day = 14,
  cycleLength = 28,
  isToday = true
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation
  const tips = getCycleTips(day, cycleLength)
  const pct = Math.min(100, Math.round((day / cycleLength) * 100))
  const color = phase.color || '#00B4D8'

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Top Header Row */}
      <CardHeader
        title={isFa ? `روز ${toPersianDigits(day)} — ${phase.titleFa}` : `Day ${day} — ${phase.titleEn}`}
        icon={phase.icon || 'sun'}
        tone={phaseKey === 'follicular' ? 'mint' : phaseKey === 'ovulation' ? 'cyan' : phaseKey === 'luteal' ? 'purple' : phaseKey === 'pms' ? 'amber' : 'pink'}
        showOpen={false}
        className="mb-3!"
        actions={
          <span
            className="text-[10px] font-extrabold px-2.5 py-1 rounded-full"
            style={{ backgroundColor: `${color}1F`, color }}
          >
            {toPersianDigits(pct)}٪ {isFa ? 'چرخه' : 'of Cycle'}
          </span>
        }
      />

      {/* 2. Segmented Cycle Progress Bar */}
      <div className="flex items-center gap-[3px] w-full my-3" style={{ height: 8 }}>
        {Array.from({ length: cycleLength }, (_, idx) => {
          const isFilled = idx < day
          return (
            <div
              key={idx}
              className="flex-1 h-full rounded-[2px] transition-all duration-300"
              style={{
                backgroundColor: isFilled ? color : 'var(--surface-2, #ECECEE)'
              }}
            />
          )
        })}
      </div>

      {/* 3. Physiological description */}
      <p className="text-[12px] text-[#0A090A] dark:text-slate-200 leading-[1.9] m-0 mb-3 font-normal">
        {isFa ? phase.descriptionFa : phase.descriptionEn}
      </p>

      {/* 4. Practical Phase Notes Box (no AI button) */}
      <div className="rounded-[16px] bg-[#F7F7F7] dark:bg-slate-800/60 p-3 space-y-2">
        {tips.map((tip, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span
              className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
              style={{ backgroundColor: color }}
            />
            <span className="text-[11px] text-[#0A090A] dark:text-slate-200 leading-[1.8] font-normal">
              {tip}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
