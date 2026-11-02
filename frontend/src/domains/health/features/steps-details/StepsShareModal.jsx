import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  stepsFormatNumber,
  stepsFormatDecimal,
} from '../../lib/steps/steps-helper.js'

export default function StepsShareModal({
  isOpen,
  onClose,
  todaySteps = 6500,
  goalSteps = 10000,
  distanceKm = 4.6,
  calories = 268,
  activeMinutes = 52,
  badges = [],
  onCopySuccess,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const percent = Math.round((todaySteps / (goalSteps || 10000)) * 100)
  const earnedBadges = badges.filter((b) => b.progress >= 1)

  const shareText = `🚶 گزارش پیاده‌روی و فعالیت روزانه (BioPad):
📅 تاریخ: ${dateFormatted}
👣 گام‌های امروز: ${stepsFormatNumber(todaySteps)} از ${stepsFormatNumber(goalSteps)} (${toPersianDigits(percent)}٪ تحقق هدف)
📏 مسافت طی‌شده: ${stepsFormatDecimal(distanceKm, 1)} کیلومتر
🔥 کالری مصرفی: ${stepsFormatNumber(calories)} کیلوکالری
⏱ دقایق تحرک فعال: ${stepsFormatNumber(activeMinutes)} دقیقه
🏅 نشان‌های کسب‌شده: ${earnedBadges.map((b) => b.title).join('، ') || 'در حال تکمیل'}
پایش هوشمند سلامت در BioPad`

  const handleCopyText = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareText)
        setCopied(true)
        if (onCopySuccess) onCopySuccess()
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {}
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: isFa ? 'گزارش پیاده‌روی BioPad' : 'BioPad Mobility Report',
          text: shareText,
        })
      } catch {}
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
            aria-label="بستن"
          >
            <Icon name="x" size={15} />
          </button>

          {/* Modal Title */}
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Icon name="share" size={20} />
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'اشتراک‌گذاری خلاصه گام‌ها' : 'Share Mobility Card'}
              </h3>
              <p className="text-[11px] text-[var(--label-2)] m-0">{dateFormatted}</p>
            </div>
          </div>

          {/* Card Preview Preview */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-transparent border border-emerald-500/20 mb-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-bold text-[var(--label-2)]">
                {isFa ? 'گام‌های ثبت‌شده' : 'Recorded Steps'}
              </span>
              <span className="text-xl font-black text-emerald-600 dark:text-emerald-400">
                {stepsFormatNumber(todaySteps)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[var(--border)] text-xs">
              <div>
                <span className="text-[10px] text-[var(--label-2)] block">{isFa ? 'مسافت' : 'Distance'}</span>
                <span className="font-bold text-[var(--label)]">
                  {stepsFormatDecimal(distanceKm, 1)} {isFa ? 'کیلومتر' : 'km'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[var(--label-2)] block">{isFa ? 'تحقق هدف' : 'Target'}</span>
                <span className="font-bold text-[var(--label)]">{toPersianDigits(percent)}٪</span>
              </div>
            </div>

            {earnedBadges.length > 0 && (
              <div className="pt-2 border-t border-[var(--border)] text-[11px]">
                <span className="text-[var(--label-2)] block mb-1">
                  {isFa ? 'نشان‌های امروز:' : 'Badges Earned:'}
                </span>
                <div className="flex flex-wrap gap-1">
                  {earnedBadges.map((b) => (
                    <span
                      key={b.id}
                      className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 font-extrabold text-[10px]"
                    >
                      {b.title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCopyText}
              className="py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] text-xs font-bold flex items-center justify-center gap-1.5 border border-[var(--border)] cursor-pointer transition-colors"
            >
              <Icon name={copied ? 'check' : 'copy'} size={14} />
              <span>{copied ? (isFa ? 'کپی شد!' : 'Copied!') : isFa ? 'کپی متن' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={handleNativeShare}
              className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition-colors"
            >
              <Icon name="share" size={14} />
              <span>{isFa ? 'اشتراک‌گذاری' : 'Share'}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
