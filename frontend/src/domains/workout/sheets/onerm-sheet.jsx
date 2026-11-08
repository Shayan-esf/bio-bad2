import React from 'react'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import OneRepMaxCalculator from '../components/OneRepMaxCalculator.jsx'

const ui = () => useUI.getState()

export function OneRepMaxSheet({
  initialWeight = 100,
  initialReps = 5,
  initialUnit = 'kg',
  initialFormula = 'brzycki',
  exerciseName = '',
  onApply = null,
  close,
}) {
  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200/60 dark:border-white/10">
        <div className="flex items-center gap-2.5">
          <span className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-lg">
            <Icon name="calculator" size={20} />
          </span>
          <div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white m-0">
              ماشین‌حساب یک تکرار بیشینه (1RM Calculator)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 mt-0.5">
              تخمین علمی توان حداکثر، زون‌های بار تمرینی و جدول درصدها
            </p>
          </div>
        </div>

        {close && (
          <button
            type="button"
            onClick={close}
            className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="بستن"
          >
            <Icon name="x" size={16} />
          </button>
        )}
      </div>

      <OneRepMaxCalculator
        initialWeight={initialWeight}
        initialReps={initialReps}
        initialUnit={initialUnit}
        initialFormula={initialFormula}
        exerciseName={exerciseName}
        onApply={(oneRm, details) => {
          onApply?.(oneRm, details)
          close?.()
        }}
        isModal={true}
      />
    </div>
  )
}

export function oneRepMaxSheet(opts = {}) {
  return ui().openSheet(
    close => <OneRepMaxSheet {...opts} close={close} />,
    { kind: 'sheet' }
  )
}
