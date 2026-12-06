import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'

const HIGHLIGHTS = [
  { icon: 'utensils', label: 'تشخیص بشقاب' },
  { icon: 'barcode', label: 'اسکن بارکد' },
  { icon: 'fireFlameCurved', label: 'محاسبه ماکرو' },
]

export default function ScanComingSoonModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 select-none"
      style={{ direction: 'rtl' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 28, scale: 0.97 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        onClick={e => e.stopPropagation()}
        className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[var(--surface)] border border-black/8 dark:border-white/10 shadow-2xl p-6 relative overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          className="iconbtn absolute top-4 left-4 cursor-pointer"
          aria-label="بستن"
        >
          <Icon name="xmark" size={16} />
        </button>

        <div className="flex flex-col items-center text-center pt-2">
          {/* Glowing camera emblem */}
          <div className="relative w-18 h-18 mb-4 flex items-center justify-center">
            <motion.div
              className="absolute inset-0 rounded-2xl bg-emerald-500/20"
              animate={{ scale: [1, 1.16, 1], opacity: [0.6, 0.2, 0.6] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Icon name="camera" size={28} />
            </div>
          </div>

          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-black mb-2.5">
            به‌زودی
          </span>

          <h2 className="text-[17px] font-black text-[var(--label)] m-0">
            اسکن هوشمند غذا
          </h2>

          <p className="text-xs text-[var(--label-2)] font-medium mt-1.5 leading-relaxed max-w-[260px]">
            تشخیص خودکار غذا و کالری با دوربین گوشی در حال آماده‌سازی است.
          </p>

          {/* 3 compact capability pills */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-5 w-full">
            {HIGHLIGHTS.map(item => (
              <div
                key={item.label}
                className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center gap-1.5 text-[11px] font-bold text-[var(--label)]"
              >
                <Icon name={item.icon} size={12} className="text-emerald-500" />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-full mt-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm transition-colors cursor-pointer active:scale-98"
          >
            متوجه شدم
          </button>
        </div>
      </motion.div>
    </div>
  )
}
