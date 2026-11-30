import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'

export default function EatingSafetyCard({
  question,
  value,
  onChange,
  index = 0,
  total = 4,
}) {
  const handleSelect = (choice) => {
    vibrate(10)
    onChange?.(choice)
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-4 sm:p-5 transition-all shadow-sm">
      {/* Question header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            بررسی ایمنی {toPersianDigits(index + 1)} از {toPersianDigits(total)}
          </span>
          {value !== undefined && value !== null && (
            <span
              className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                value === false
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
              }`}
            >
              {value === false ? 'پاسخ: خیر' : 'پاسخ: بله'}
            </span>
          )}
        </div>
        <h3 className="eating-assessment-question text-slate-900 dark:text-slate-100">
          {question.title}
        </h3>
        {question.description && (
          <p className="text-[12px] text-slate-400 dark:text-slate-500 mt-1">
            {question.description}
          </p>
        )}
      </div>

      {/* Yes / No Choices (Vertical Stack matching screenshot) */}
      <div className="space-y-2.5">
        {/* Yes Button */}
        <button
          type="button"
          aria-pressed={value === true}
          onClick={() => handleSelect(true)}
          className={`w-full py-3.5 px-4 rounded-xl text-[15px] font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
            value === true
              ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-400 dark:border-rose-600 text-rose-700 dark:text-rose-300 shadow-sm ring-2 ring-rose-400/20'
              : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
          } active:scale-[0.99]`}
        >
          {value === true && <Icon name="check" style={{ fontSize: 16 }} />}
          <span>بله</span>
        </button>

        {/* No Button */}
        <button
          type="button"
          aria-pressed={value === false}
          onClick={() => handleSelect(false)}
          className={`w-full py-3.5 px-4 rounded-xl text-[15px] font-bold transition-all flex items-center justify-center gap-2 cursor-pointer border ${
            value === false
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 dark:border-emerald-600 text-emerald-800 dark:text-emerald-300 shadow-sm ring-2 ring-emerald-500/20'
              : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/80 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
          } active:scale-[0.99]`}
        >
          {value === false && <Icon name="check" style={{ fontSize: 16 }} />}
          <span>خیر</span>
        </button>
      </div>
    </div>
  )
}
