import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Thumb } from '@domains/media/index.js'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { t } from '@shared/lib/i18n/i18n.js'

const fa = {
  choose: '\u0627\u0646\u062a\u062e\u0627\u0628 \u062d\u0631\u06a9\u062a \u0627\u0632 \u0628\u0631\u0646\u0627\u0645\u0647 \u0627\u0645\u0631\u0648\u0632',
  chooseTitle: '\u062d\u0631\u06a9\u062a \u0645\u0648\u0631\u062f\u0646\u0638\u0631\u062a \u0631\u0627 \u0627\u0646\u062a\u062e\u0627\u0628 \u06a9\u0646',
  plan: '\u0628\u0631\u0646\u0627\u0645\u0647',
  confirm: '\u0628\u0644\u0647\u060c \u062c\u0627\u06cc\u06af\u0632\u06cc\u0646 \u067e\u06cc\u0634\u0646\u0647\u0627\u062f \u0628\u062f\u0647',
  cancel: '\u0644\u063a\u0648',
}

export default function QuickSwapPanel({ quickSwap, isFa, resolveQuickSwap, pickQuickSwapTarget }) {
  const [expanded, setExpanded] = useState(true)
  if (!quickSwap) return null

  const options = quickSwap.options || []
  const title = isFa ? fa.choose : "Choose an exercise from today's plan"
  const subtitle = options.length
    ? (isFa ? fa.chooseTitle : 'Select the movement you want to replace')
    : (isFa ? fa.chooseTitle : 'Confirm whether you want an alternative for this movement')

  return (
    <section className="relative z-10 mx-auto mb-2 w-full max-w-4xl px-4" dir={isFa ? 'rtl' : 'ltr'} aria-label={title}>
      <div className="overflow-hidden rounded-2xl border border-black/[0.07] bg-white/95 shadow-lg shadow-black/[0.04] backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#181924]/95">
        {options.length > 0 && (
          <button type="button" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}
            className="flex min-h-14 w-full items-center gap-3 px-3.5 py-2.5 text-start transition-colors hover:bg-blue-500/[0.04]">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Icon name="dumbbell" style={{ fontSize: 15 }} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-extrabold text-[var(--label)]">{title}</span>
              <span className="mt-0.5 block truncate text-[11px] text-[var(--label-3)]">{subtitle}</span>
            </span>
            <Icon name={expanded ? 'chevronDown' : 'chevronUp'} style={{ fontSize: 13 }} className="shrink-0 text-[var(--label-3)]" />
          </button>
        )}
        {options.length > 0 && expanded && (
          <div className="max-h-[min(38dvh,320px)] space-y-1 overflow-y-auto border-t border-black/[0.06] p-2 dark:border-white/[0.08]">
            {options.map((option, index) => {
              const exercise = option.exercise
              const muscle = t(MUSCLE_NAME[exercise?.tg || exercise?.bp] || exercise?.tg || exercise?.bp || '')
              const equipment = exercise?.eq ? t(exercise.eq) : ''
              const details = [muscle, equipment].filter(Boolean).join(' · ')
              return (
                <button key={exercise?.id || index} type="button" onClick={() => pickQuickSwapTarget(option)}
                  className="flex min-h-[58px] w-full items-center gap-3 rounded-xl border border-transparent px-2.5 py-2 text-start transition-colors hover:border-blue-500/20 hover:bg-blue-500/[0.07] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                  <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-black/[0.06] bg-blue-500/10 dark:border-white/[0.08]">
                    <Thumb ex={exercise} size={44} className="h-full w-full object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[12.5px] font-bold text-[var(--label)]">{option.name}</span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-[var(--label-3)]">
                      {option.routineName || (isFa ? fa.plan : 'Workout plan')}{details ? ' · ' + details : ''}
                    </span>
                  </span>
                  <Icon name="chevronLeft" style={{ fontSize: 12 }} className="shrink-0 text-[var(--label-3)]" />
                </button>
              )
            })}
          </div>
        )}
        {quickSwap.target && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-black/[0.06] px-3 py-2 dark:border-white/[0.08]">
            <button type="button" className="btn primary min-h-10" onClick={() => resolveQuickSwap(true)}>{isFa ? fa.confirm : 'Yes, suggest a replacement'}</button>
            <button type="button" className="btn min-h-10" onClick={() => resolveQuickSwap(false)}>{isFa ? fa.cancel : 'Cancel'}</button>
          </div>
        )}
        {!quickSwap.target && options.length === 0 && <div className="px-3.5 pb-3 text-xs text-[var(--label-2)]">{subtitle}</div>}
      </div>
    </section>
  )
}
