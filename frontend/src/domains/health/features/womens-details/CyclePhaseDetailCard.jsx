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
 * CyclePhaseDetailCard («این روز چه خبر است»)
 * 1:1 port of Flutter `CyclePhaseCard` from `cycle_cards.dart`.
 * Matches Flutter styling: 28-segment progress bar, clinical description,
 * tips block with circular markers, and full-width assistant action button.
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
  const color = phase.color || '#00B4D8'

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
      <div className="flex items-center justify-between gap-2.5 mb-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: `${color}1F`,
              color
            }}
          >
            <Icon name={phase.icon || 'sun'} size={18} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0 leading-tight">
              {isFa ? `روز ${toPersianDigits(day)} — فاز ${phase.titleFa}` : `Day ${day} — ${phase.titleEn}`}
            </h4>
            <span className="text-[9.5px] text-[#777677] dark:text-slate-400 block mt-0.5 font-medium">
              {isToday ? (isFa ? 'امروز' : 'Today') : (isFa ? 'روز انتخاب‌شده' : 'Selected Day')}
            </span>
          </div>
        </div>

        <span
          className="text-[10px] font-extrabold px-2.5 py-1 rounded-full border"
          style={{
            backgroundColor: `${color}1F`,
            borderColor: `${color}33`,
            color
          }}
        >
          {toPersianDigits(pct)}٪ {isFa ? 'چرخه' : 'of Cycle'}
        </span>
      </div>

      {/* 2. Segmented Cycle Progress Bar (Matching Flutter SegmentedProgressBar) */}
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

      {/* 4. Tips & Assistant Box (Matching Flutter surface container) */}
      <div className="rounded-[16px] bg-[#F7F7F7] dark:bg-slate-800/60 p-3 space-y-3">
        <div className="space-y-2">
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

        {/* 5. Assistant Action Button matching Flutter FilledButton */}
        <button
          type="button"
          onClick={handleAskAssistant}
          className="w-full h-[42px] rounded-[14px] bg-[#0A090A] hover:bg-black text-white dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-[12px] font-extrabold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer shadow-xs"
        >
          <Icon name="sparkles" size={15} />
          <span>{isFa ? 'پرسش از دستیار درباره‌ی این فاز' : 'Ask Assistant About This Phase'}</span>
        </button>
      </div>
    </div>
  )
}
