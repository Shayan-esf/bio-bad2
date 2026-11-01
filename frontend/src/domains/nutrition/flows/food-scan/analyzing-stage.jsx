import { motion } from 'framer-motion'

import Icon from '@shared/ui/Icon.jsx'

export function AnalyzingStage({ analysisStep }) {
  return (
    <div className="py-10 flex flex-col items-center text-center">
      <div className="relative w-24 h-24 mb-6 flex items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-emerald-500"
          animate={{ scale: [1, 1.3, 1], opacity: [0.8, 0, 0.8] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
        <div className="w-20 h-20 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
          <Icon name="sparkles" size={36} />
        </div>
      </div>

      <h3 className="text-base font-black text-[var(--label)] mb-1">
        در حال تفکیک هوشمند اجزای بشقاب...
      </h3>
      <p className="text-xs text-[var(--label-2)] max-w-xs mb-6 font-medium">
        آنالیز نوری و پالت رنگی غذا روی پردازنده گوشی
      </p>

      <div className="w-full max-w-xs space-y-2 text-right">
        {[
          'دریافت تصویر و تحلیل رنگ و بافت',
          'تطبیق با بانک غذاهای اصیل ایرانی',
          'تفکیک اجزا و محاسبه درشت‌مغذی‌ها',
        ].map((s, idx) => {
          const done = analysisStep > idx
          const current = analysisStep === idx
          return (
            <div
              key={idx}
              className={`p-2.5 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
                done
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-black'
                  : current
                  ? 'bg-[var(--surface-2)] border-black/10 dark:border-white/10 text-[var(--label)] font-black animate-pulse'
                  : 'bg-[var(--surface-2)]/30 border-transparent text-[var(--label-3)] font-medium'
              }`}
            >
              <div className="w-4 h-4 rounded-full flex items-center justify-center text-[10px]">
                {done ? '✓' : current ? '●' : '○'}
              </div>
              <span>{s}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
