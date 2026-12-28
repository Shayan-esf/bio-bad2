import React from 'react'
import { PROVIDER_METAS } from './ai-provider-metas.js'

export default function AiProviderGrid({ config, selectedProvider, onSelect }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
      {Object.entries(PROVIDER_METAS).map(([key, meta]) => {
        const isSelected = selectedProvider === key
        const isActive = config?.activeProvider === key
        const hasKey = Boolean(config?.providers?.[key]?.hasKey || config?.providers?.[key]?.key)

        return (
          <button
            key={key}
            type="button"
            onClick={() => onSelect(key)}
            className={`p-3.5 rounded-xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-3 ${
              isSelected
                ? 'bg-white dark:bg-slate-900 border-indigo-600 dark:border-indigo-400 shadow-md ring-2 ring-indigo-500/20'
                : 'bg-white/80 dark:bg-slate-800/40 border-slate-200/80 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-slate-800/80'
            }`}
          >
            {/* Top row: Status indicator & Active badge */}
            <div className="flex items-center justify-between w-full">
              <span
                className={`w-2.5 h-2.5 rounded-full ${hasKey ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'}`}
                title={hasKey ? 'کلید ذخیره شده است' : 'فاقد کلید'}
              />
              {isActive && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-600 text-white leading-none">
                  فعال
                </span>
              )}
            </div>

            {/* Provider title and subtitle */}
            <div>
              <div className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full inline-block shrink-0"
                  style={{ backgroundColor: meta.color }}
                />
                <span className="truncate">{meta.nameFa}</span>
              </div>
              <div className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 truncate font-mono">
                {meta.defaultModel}
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}
