import React from 'react'
import { GOAL_TYPES } from '../../lib/goals-model.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GoalTypeSelector({ goalType, onSelectGoalType }) {
  return (
    <div className="space-y-2">
      <span className="text-xs font-black text-[var(--label)] block">
        جهت‌گیری هدف
      </span>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {GOAL_TYPES.map(g => {
          const sel = goalType === g.id
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectGoalType(g.id)}
              aria-pressed={sel}
              className={`min-h-14 rounded-2xl border px-3 py-2 text-start text-xs font-bold transition-all flex items-center gap-2 cursor-pointer active:scale-[0.98] ${
                sel
                  ? 'border-blue-500/50 bg-blue-500/10 text-blue-800 dark:text-blue-200 ring-1 ring-blue-500/20 font-black'
                  : 'border-black/5 bg-[var(--surface-sunken)] text-[var(--label-2)] hover:border-blue-500/25 hover:bg-blue-500/[0.05] dark:border-white/10'
              }`}
            >
              <Icon
                name={g.icon}
                size={14}
                className={sel ? 'shrink-0 text-blue-600 dark:text-blue-400' : 'shrink-0 opacity-60'}
              />
              <span>{g.labelFa}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
