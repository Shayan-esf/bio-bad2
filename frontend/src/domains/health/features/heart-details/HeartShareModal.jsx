import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function HeartShareModal({
  isOpen,
  onClose,
  currentBpm = 74,
  restingBpm = 58,
  minBpm = 52,
  maxBpm = 148,
  hrvMs = 64,
  hrvMethod = 'RMSSD',
  onCopySuccess
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`

  const shareText = `❤️ گزارش سلامت قلبی و ریکاوری عصبی (BioPad):
📅 تاریخ: ${dateFormatted}
💓 نبض استراحت: ${toPersianDigits(restingBpm)} BPM
📊 دامنه ضربان روز: ${toPersianDigits(minBpm)} تا ${toPersianDigits(maxBpm)} BPM
🧬 شاخص تغییرپذیری ضربان (HRV): ${toPersianDigits(hrvMs)} ms (${hrvMethod})
⚡ وضعیت ریکاوری سیستم عصبی: عالی و متعادل ✓
پایش سلامت زیستی در BioPad`

  const handleCopyText = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText)
        setCopied(true)
        if (onCopySuccess) onCopySuccess()
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      // Fallback
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: isFa ? 'گزارش ضربان قلب و HRV' : 'Cardio & HRV Report',
          text: shareText,
        })
      } catch {
        // User cancelled share
      }
    } else {
      handleCopyText()
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 shadow-2xl p-5 text-start relative overflow-hidden"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 left-4 w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] flex items-center justify-center cursor-pointer hover:bg-[var(--surface-3)]"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="x" size={15} />
          </button>

          {/* Modal Header */}
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
              <Icon name="heart" size={20} />
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'اشتراک‌گذاری کارنامه قلبی' : 'Share Cardio Card'}
              </h3>
              <p className="text-[11px] text-[var(--label-2)] m-0">
                {dateFormatted}
              </p>
            </div>
          </div>

          {/* Card Preview Preview */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-500/10 via-purple-500/10 to-slate-900/10 border border-rose-500/20 mb-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-rose-600 dark:text-rose-400">BioPad Cardio Hub</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                {isFa ? 'ریکاوری عالی' : 'Optimal'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center" dir="ltr">
              <div className="p-2.5 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-white/40">
                <span className="text-[10px] text-[var(--label-2)] block">{isFa ? 'نبض استراحت' : 'Resting HR'}</span>
                <span className="text-lg font-black text-[var(--label)] font-mono">{toPersianDigits(restingBpm)} bpm</span>
              </div>
              <div className="p-2.5 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-white/40">
                <span className="text-[10px] text-[var(--label-2)] block">{isFa ? 'شاخص HRV' : 'HRV (' + hrvMethod + ')'}</span>
                <span className="text-lg font-black text-purple-600 dark:text-purple-400 font-mono">{toPersianDigits(hrvMs)} ms</span>
              </div>
            </div>

            <div className="text-[11px] text-[var(--label-2)] text-center leading-relaxed">
              {isFa
                ? `دامنه ضربان امروز: ${toPersianDigits(minBpm)} تا ${toPersianDigits(maxBpm)} BPM`
                : `Range today: ${minBpm} - ${maxBpm} BPM`}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNativeShare}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer shadow-xs"
            >
              <Icon name="share" size={14} />
              <span>{isFa ? 'اشتراک‌گذاری' : 'Share'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyText}
              className="py-2.5 px-4 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-1.5 transition-transform active:scale-95 cursor-pointer border border-[var(--border)]"
            >
              <Icon name={copied ? 'check' : 'copy'} size={14} className={copied ? 'text-emerald-500' : ''} />
              <span>{copied ? (isFa ? 'کپی شد!' : 'Copied!') : (isFa ? 'کپی متن' : 'Copy Text')}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
