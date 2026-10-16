import { motion } from 'framer-motion'
import { toFaNum } from '../../../../domains/calories/calorie-data.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function CaloriesAssistantCard({
  headline = 'تغذیه امروز در یک نگاه',
  description = 'تا این لحظه مصرف کالری هماهنگ با هدف روزانه است؛ با دریافت پروتئین بیشتر در وعده بعد، ریتم بهینه حفظ خواهد شد.',
  eatenKcal = 1486,
  proteinGrams = 86,
  fiberGrams = 18,
  actionLabel = 'پیشنهاد وعده‌ی بعدی',
  onActionTap,
  onChatTap,
}) {
  return (
    <div className="card purple select-none" data-tone="purple">
      {/* Top Header Row */}
      <div className="card-header flex items-center justify-between mb-3.5 relative z-10">
        {/* Right side: Sparkle Badge + Title Group */}
        <div className="card-title-wrap flex items-center gap-3">
          <CardIcon name="sparkles" tone="purple" size="md" />

          <div className="text-right">
            <div className="text-[13px] font-black text-purple-600 dark:text-purple-400">
              دستیار هوشمند سلامت
            </div>
            <div className="text-[11px] text-[var(--label-2)] font-medium mt-0.5">
              تحلیل زنده بر اساس متابولیسم
            </div>
          </div>
        </div>

        {/* Left side: Chat history button */}
        <button
          type="button"
          onClick={onChatTap}
          className="iconbtn cursor-pointer"
          title="تاریخچه گفت‌وگو با دستیار"
        >
          <Icon name="message-square" style={{ fontSize: 16 }} />
        </button>
      </div>

      {/* Assistant Message Panel */}
      <div className="relative z-10 bg-[var(--surface-2)] rounded-2xl p-3.5 border border-black/5 dark:border-white/5 mb-3">
        {/* Headline */}
        <h4 className="text-[12.5px] font-black text-[var(--label)] leading-snug mb-1">
          {headline}
        </h4>

        {/* Description */}
        <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed mb-3">
          {description}
        </p>

        {/* Metrics Tags Row */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Calorie Tag */}
          <div className="px-2 py-1 rounded-xl bg-blue-500/10 border border-blue-500/15 flex items-center gap-1.5 text-[11px] font-black text-blue-600 dark:text-blue-400">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            <span>کالری: {toFaNum(eatenKcal)}</span>
          </div>

          {/* Protein Tag */}
          <div className="px-2 py-1 rounded-xl bg-sky-500/10 border border-sky-500/15 flex items-center gap-1.5 text-[11px] font-black text-sky-600 dark:text-sky-400">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
            <span>پروتئین: {toFaNum(proteinGrams)} گرم</span>
          </div>

          {/* Fiber Tag */}
          <div className="px-2 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/15 flex items-center gap-1.5 text-[11px] font-black text-emerald-600 dark:text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span>فیبر: {toFaNum(fiberGrams)} گرم</span>
          </div>
        </div>
      </div>

      {/* Action Button: "پیشنهاد وعده‌ی بعدی" */}
      {actionLabel && (
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onActionTap}
          type="button"
          className="w-full py-3 px-4 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/5 dark:border-white/5 text-[var(--label)] flex items-center justify-between transition-all group shadow-2xs cursor-pointer active:scale-98"
        >
          {/* Label + Icon on Right in RTL */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-2xs">
              <Icon name="sparkles" size={14} />
            </div>
            <span className="text-xs font-black tracking-tight text-[var(--label)]">
              {actionLabel}
            </span>
          </div>

          {/* Forward chevron on Left in RTL */}
          <div className="text-[var(--label-2)] group-hover:text-[var(--label)] transition-colors">
            <Icon name="chevronLeft" size={16} />
          </div>
        </motion.button>
      )}
    </div>
  )
}
