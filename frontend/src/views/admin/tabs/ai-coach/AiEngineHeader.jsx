import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AiEngineHeader({ activeMeta }) {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-sm p-5 transition-all">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left icon and title */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-500 text-white flex items-center justify-center shadow-lg shadow-purple-500/20 shrink-0">
            <Icon name="sparkles" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                مرکز پیشرفته مدیریت هوش مصنوعی و کلیدهای API
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                سرویس متصل و فعال
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              مدیریت هوشمند ارائه‌دهندگان (Gemini، OpenAI، Claude، DeepSeek، TokenHarbor)، پینگ زنده، سقف پیام و اعتبارات سطوح اشتراک
            </p>
          </div>
        </div>

        {/* Current Active Engine Badge */}
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-white/10 shrink-0 w-fit">
          <div className="text-start">
            <div className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">ارائه‌دهنده فعال سیستم:</div>
            <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5 mt-0.5">
              <span
                className="w-2.5 h-2.5 rounded-full inline-block"
                style={{ backgroundColor: activeMeta?.color || '#10b981' }}
              />
              <span>{activeMeta?.nameFa || 'Gemini'}</span>
              <span className="text-[11px] font-mono text-slate-400 font-normal">
                ({activeMeta?.defaultModel || '3.8-flash'})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
