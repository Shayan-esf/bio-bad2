import React from 'react'
import { GOAL_TYPES } from '../../lib/goals-model.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GoalTypeSelector({ goalType, onSelectGoalType }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-black text-[var(--label)] block">
          جهت‌گیری استراتژیک متابولیک (North Star)
        </label>
        <span className="text-[10px] text-[var(--label-3)] font-bold">
          هدایت برنامه تمرینی و الگوریتم کالری
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {GOAL_TYPES.map(g => {
          const sel = goalType === g.id
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectGoalType(g.id)}
              className={`text-right p-3 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer ${
                sel
                  ? 'bg-amber-500/10 border-amber-500/40 text-[var(--label)] shadow-xs ring-1 ring-amber-500/20'
                  : 'bg-[var(--surface)] border-black/5 dark:border-white/5 hover:border-black/15 dark:hover:border-white/15 text-[var(--label-2)]'
              }`}
            >
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-transform"
                style={{ backgroundColor: `${g.color}18`, color: g.color }}
              >
                <Icon name={g.icon} size={18} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-[var(--label)] leading-snug">
                    {g.labelFa}
                  </span>
                  {sel && (
                    <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-500 text-white">
                      فعال
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-[var(--label-3)] mt-1 leading-snug">
                  {g.descFa}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
