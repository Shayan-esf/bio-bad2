import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { PHASE_ADVICE, calculateCyclePhase, CYCLE_PHASES } from '../../lib/womens/womens-model.js'

/**
 * CycleAdviceCard
 * Daily Dos & Don'ts advice tailored for the active physiological phase.
 */
export default function CycleAdviceCard({
  day = 14,
  cycleLength = 28
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation
  const advice = PHASE_ADVICE[phaseKey] || PHASE_ADVICE.ovulation

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
            {isFa ? 'بایدها و نبایدهای فاز' : 'Phase Dos & Don’ts'}
          </h4>
          <span className="text-[10px] text-[#777677] dark:text-slate-400">
            {isFa ? `راهنمای مراقبتی در ${phase.titleFa}` : `Advice for ${phase.titleEn}`}
          </span>
        </div>

        <span
          className="text-[10.5px] font-extrabold px-2.5 py-1 rounded-full"
          style={{ backgroundColor: phase.bg, color: phase.color }}
        >
          {isFa ? phase.titleFa : phase.titleEn}
        </span>
      </div>

      {/* Dos block */}
      <div className="mb-3">
        <div className="flex items-center gap-1.5 mb-1.5 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
          <Icon name="checkCircle" size={14} />
          <span>{isFa ? 'این‌ها کمک می‌کنند:' : 'Helpful actions:'}</span>
        </div>
        <div className="space-y-1.5">
          {advice.dos.map((item, idx) => (
            <div
              key={idx}
              className="p-2 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 flex items-center gap-2 text-[11px] text-slate-700 dark:text-slate-200"
            >
              <Icon name={item.icon || 'check'} size={13} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Donts block */}
      <div>
        <div className="flex items-center gap-1.5 mb-1.5 text-rose-600 dark:text-rose-400 text-[11px] font-bold">
          <Icon name="xCircle" size={14} />
          <span>{isFa ? 'این‌ها را کاهش بده:' : 'Things to avoid:'}</span>
        </div>
        <div className="space-y-1.5">
          {advice.donts.map((item, idx) => (
            <div
              key={idx}
              className="p-2 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 flex items-center gap-2 text-[11px] text-slate-700 dark:text-slate-200"
            >
              <Icon name="x" size={13} className="text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
