import React from 'react'
import { GOAL_TYPES } from '../../lib/goals-model.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GoalTypeSelector({ goalType, onSelectGoalType }) {
  return (
    <div className="space-y-2">
      <span className="text-xs font-black text-[var(--label)] block">
        جهت‌گیری هدف
      </span>

      <div className="flex flex-wrap gap-1.5">
        {GOAL_TYPES.map(g => {
          const sel = goalType === g.id
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectGoalType(g.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                sel
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30 font-black'
                  : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5'
              }`}
            >
              <Icon
                name={g.icon}
                size={14}
                className={sel ? 'text-amber-500' : 'opacity-60'}
              />
              <span>{g.labelFa}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
