import React, { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { TEMPTATION_ITEMS } from '@domains/nutrition/lib/temptations/temptations-model.js'

export default function TemptationsSelectorCard({
  todayLogs = [],
  onAddLog,
}) {
  const [selectedItemId, setSelectedItemId] = useState(null)

  const handleSelect = id => {
    setSelectedItemId(prev => (prev === id ? null : id))
  }

  const handleSubmit = () => {
    if (!selectedItemId) return
    onAddLog(selectedItemId)
    setSelectedItemId(null)
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition-colors dark:border-white/10 dark:bg-slate-900/60 sm:p-5">
      {/* Header */}
      <div className="mb-3.5 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-white/5">
        <h2 className="text-base font-black text-slate-800 dark:text-slate-100 sm:text-lg">
          ثبت مورد امروز
        </h2>
      </div>

      {/* 8 Items 2-Column Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
        {TEMPTATION_ITEMS.map(item => {
          const isSelected = selectedItemId === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex flex-col items-center justify-center rounded-xl border p-3.5 text-center transition-all duration-150 active:scale-[0.98] sm:p-4 ${
                isSelected
                  ? 'border-teal-500 bg-teal-50/50 shadow-xs ring-2 ring-teal-500/20 dark:border-teal-400 dark:bg-teal-950/20'
                  : 'border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/60 dark:border-white/10 dark:bg-slate-800/40 dark:hover:border-white/20 dark:hover:bg-slate-800/80'
              }`}
            >
              {/* Colored Indicator Dot/Ring */}
              <div
                className="mb-2.5 flex h-4 w-4 items-center justify-center rounded-full border-2 transition-transform"
                style={{
                  borderColor: item.color,
                  backgroundColor: isSelected ? item.color : 'transparent',
                }}
              />

              {/* Label */}
              <span
                className={`text-xs font-bold sm:text-sm ${
                  isSelected
                    ? 'text-teal-950 dark:text-teal-100'
                    : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {item.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Submit Action */}
      <div className="mt-4">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!selectedItemId}
          className={`w-full rounded-xl py-3 text-sm font-black transition-all duration-200 active:scale-[0.98] sm:text-base ${
            selectedItemId
              ? 'bg-[#5FA398] text-white shadow-sm hover:bg-[#528f85] dark:bg-teal-600 dark:hover:bg-teal-500 cursor-pointer'
              : 'cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500'
          }`}
        >
          ثبت
        </button>
      </div>

      {/* Bottom Status / Log List */}
      <div className="mt-3.5 text-center">
        {todayLogs.length === 0 ? (
          <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
            هنوز چیزی ثبت نشده است.
          </p>
        ) : (
          <div className="space-y-1.5 pt-1 text-right">
            <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500">
              ثبت‌های امروز:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {todayLogs.map(log => (
                <span
                  key={log.id}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                >
                  <span>{log.label}</span>
                  {log.time && (
                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                      ({toPersianDigits(log.time)})
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
