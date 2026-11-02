import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  calculateCyclePhase,
  getCycleTips,
  CYCLE_PHASES
} from '../../lib/womens/womens-model.js'

/**
 * CyclePhaseDetailCard
 * Deep dive into the physiological state of the selected day,
 * actionable tips, and athletic adaptation strategy.
 */
export default function CyclePhaseDetailCard({
  day = 14,
  cycleLength = 28,
  isToday = true
}) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  const phaseKey = calculateCyclePhase(day, cycleLength)
  const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.ovulation
  const tips = getCycleTips(day, cycleLength)
  const pct = Math.min(100, Math.round((day / cycleLength) * 100))

  const handleAskAssistant = () => {
    nav('/assistant', {
      state: {
        initialPrompt: phase.assistantPrompt,
        context: {
          topic: 'cycle_phase_detail',
          day,
          phase: phase.id
        }
      }
    })
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Top Header Row */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border"
            style={{
              backgroundColor: phase.bg,
              borderColor: phase.border,
              color: phase.color
            }}
          >
            <Icon name={phase.icon || 'sun'} size={18} />
          </div>
          <div>
            <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0 leading-tight">
              {isFa ? `روز ${toPersianDigits(day)} — ${phase.titleFa}` : `Day ${day} — ${phase.titleEn}`}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block mt-0.5">
              {isToday ? (isFa ? 'امروز' : 'Today') : (isFa ? 'روز انتخاب‌شده در دایال' : 'Selected on Dial')}
            </span>
          </div>
        </div>

        <span
          className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl"
          style={{ backgroundColor: phase.bg, color: phase.color }}
        >
          {toPersianDigits(pct)}٪ {isFa ? 'از چرخه' : 'of Cycle'}
        </span>
      </div>

      {/* 2. Segmented Cycle Progress Bar */}
      <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden my-3">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            backgroundColor: phase.color
          }}
        />
      </div>

      {/* 3. Physiological description */}
      <p className="text-[11px] text-[#777677] dark:text-slate-300 leading-[1.65] m-0 mb-3.5">
        {isFa ? phase.descriptionFa : phase.descriptionEn}
      </p>

      {/* 4. Athletic Periodization Strategy Pill */}
      <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-white/5 p-3 mb-3">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[10.5px] font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Icon name="activity" size={13} className="text-emerald-500" />
            <span>{isFa ? 'راهبرد بار تمرینی پیشنهادی:' : 'Training Strategy:'}</span>
          </span>
          <span
            className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg"
            style={{ backgroundColor: phase.bg, color: phase.color }}
          >
            {isFa ? phase.trainingStrategyFa : phase.trainingStrategyEn}
          </span>
        </div>
        <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{
              width: `${phase.trainingIntensityPct}%`,
              backgroundColor: phase.color
            }}
          />
        </div>
      </div>

      {/* 5. Phase Tips */}
      <div className="space-y-2 mb-3">
        {tips.map((tip, idx) => (
          <div
            key={idx}
            className="rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-white/5 p-2.5 flex items-start gap-2 shadow-2xs"
          >
            <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: phase.color }} />
            <span className="text-[10.5px] text-[#0A090A] dark:text-slate-200 leading-relaxed font-medium">
              {tip}
            </span>
          </div>
        ))}
      </div>

      {/* 6. Ask Coach CTA */}
      <button
        type="button"
        onClick={handleAskAssistant}
        className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-[11px] font-bold text-[#0A090A] dark:text-white border border-slate-200/60 dark:border-white/10 flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Icon name="messageSquare" size={13} className="opacity-70" />
        <span>{isFa ? 'پرسش از هوش مصنوعی درباره این فاز' : 'Ask AI Coach about this phase'}</span>
      </button>
    </div>
  )
}
