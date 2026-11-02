import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  calculateCyclePhase,
  SUPPLEMENTS_BY_PHASE,
  PRENATAL_SUPPLEMENTS
} from '../../lib/womens/womens-model.js'

/**
 * CycleSupplementsCard
 * Phase-synchronized micronutrient & supplement recommendations with daily checklist.
 * Dynamically switches to prenatal supplements when user is in pregnancy mode.
 */
export default function CycleSupplementsCard({
  day = 14,
  cycleLength = 28,
  mode = 'track',
  takenSupplements = [],
  onToggleSupplement = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isPregnant = mode === 'pregnant'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const supplements = isPregnant
    ? PRENATAL_SUPPLEMENTS
    : SUPPLEMENTS_BY_PHASE[phaseKey] || SUPPLEMENTS_BY_PHASE.follicular

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-500 flex items-center justify-center shrink-0">
            <Icon name="package" size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-extrabold text-[#0A090A] dark:text-white m-0">
              {isPregnant
                ? (isFa ? 'مکمل‌ها و ریزمغذی‌های دوران بارداری (پره‌ناتال)' : 'Prenatal Micronutrients & Supplements')
                : (isFa ? 'مکمل‌ها و ریزمغذی‌های این فاز' : 'Phase-Specific Micronutrients')}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block">
              {isPregnant
                ? (isFa ? 'حمایت از تکامل مغزی جنین و ذخایر خونی مادر' : 'Fetal development & maternal blood support')
                : (isFa ? 'حمایت تغذیه‌ای از ریکاوری و هورمون‌ها' : 'Nutritional hormonal support')}
            </span>
          </div>
        </div>

        <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-lg border border-amber-200/40 dark:border-amber-900/30">
          {isFa ? 'چک‌لیست امروز' : 'Daily Checklist'}
        </span>
      </div>

      {/* 2. Supplements Checklist */}
      <div className="space-y-2">
        {supplements.map((supp) => {
          const isTaken = takenSupplements.includes(supp.id)
          return (
            <div
              key={supp.id}
              onClick={() => onToggleSupplement(supp.id)}
              className={`p-3 rounded-2xl border text-start flex items-center justify-between gap-3 transition-all cursor-pointer ${
                isTaken
                  ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800/60'
                  : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/50 dark:border-white/5 hover:bg-slate-100'
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <h5 className={`text-[12px] font-extrabold m-0 leading-tight ${isTaken ? 'text-amber-800 dark:text-amber-300 line-through opacity-80' : 'text-[#0A090A] dark:text-white'}`}>
                    {supp.nameFa}
                  </h5>
                  {supp.doseFa && (
                    <span className="text-[9.5px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100/60 dark:bg-amber-950/60 px-1.5 py-0.2 rounded">
                      {supp.doseFa}
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-[#777677] dark:text-slate-400 block mt-1 leading-snug">
                  {supp.reasonFa}
                </span>
                {supp.whenFa && (
                  <span className="text-[9.5px] text-slate-500 dark:text-slate-500 block mt-0.5">
                    زمان مصرف: {supp.whenFa}
                  </span>
                )}
              </div>

              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                  isTaken
                    ? 'bg-amber-500 border-amber-500 text-white'
                    : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                }`}
              >
                {isTaken && <Icon name="check" size={14} />}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
