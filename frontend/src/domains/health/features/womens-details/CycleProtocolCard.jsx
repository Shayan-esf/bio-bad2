import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { PHASE_PROTOCOLS, calculateCyclePhase } from '../../lib/womens/womens-model.js'

/**
 * CycleProtocolCard
 * Phase-specific prescriptive protocol: nutrition targets, caffeine limits, and exercise directive.
 */
export default function CycleProtocolCard({
  day = 14,
  cycleLength = 28
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const phaseKey = calculateCyclePhase(day, cycleLength)
  const items = PHASE_PROTOCOLS[phaseKey] || PHASE_PROTOCOLS.ovulation

  const [completed, setCompleted] = useState({})

  const toggleItem = (id) => {
    setCompleted((prev) => ({
      ...prev,
      [id]: !prev[id]
    }))
  }

  const doneCount = Object.values(completed).filter(Boolean).length

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div>
          <h4 className="text-[13.5px] font-extrabold text-[#0A090A] dark:text-white m-0">
            {isFa ? 'دستور و پروتکل روز' : 'Daily Physiological Protocol'}
          </h4>
          <span className="text-[10px] text-[#777677] dark:text-slate-400">
            {isFa ? 'تطبیق تغذیه، کافئین و ورزش با وضعیت هورمونی' : 'Diet, caffeine & training rules'}
          </span>
        </div>

        <span className="text-[10.5px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
          {toPersianDigits(doneCount)} {isFa ? `از ${toPersianDigits(items.length)} انجام شد` : `of ${items.length} done`}
        </span>
      </div>

      {/* Protocol Items */}
      <div className="space-y-2">
        {items.map((item) => {
          const isDone = !!completed[item.id]
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleItem(item.id)}
              className={`w-full p-3 rounded-2xl border text-start transition-all cursor-pointer flex items-start gap-2.5 ${
                isDone
                  ? 'bg-slate-50/60 dark:bg-slate-800/20 border-slate-200/40 dark:border-white/5 opacity-70'
                  : 'bg-white dark:bg-slate-800 border-slate-200/60 dark:border-white/10 shadow-2xs'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 text-[11px] ${
                  isDone
                    ? 'bg-emerald-500 border-emerald-500 text-white font-bold'
                    : 'border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700'
                }`}
              >
                {isDone && '✓'}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className="text-[11.5px] font-extrabold text-[#0A090A] dark:text-white">
                    {item.title}: {item.value}
                  </span>
                </div>
                <p className="text-[10.5px] text-[#777677] dark:text-slate-300 leading-relaxed m-0">
                  {item.detail}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
