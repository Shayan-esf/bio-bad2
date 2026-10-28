import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { useUI } from '../../../../store/ui/useUI.js'

export default function ThirtyDayChallengePreviewModal({ challenge, close }) {
  const toast = useUI(s => s.toast)
  if (!challenge) return null

  const handleEnrollInterest = () => {
    toast(`علاقه‌مندی به «${challenge.title}» ثبت شد. در مرحله بعد صفحه اختصاصی چالش در دسترس خواهد بود.`)
    close?.()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs select-none"
      onClick={close}
      dir="rtl"
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.98 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[var(--surface-1)] rounded-t-3xl sm:rounded-3xl border border-black/10 dark:border-white/10 shadow-2xl flex flex-col text-start"
        onClick={e => e.stopPropagation()}
      >
        {/* Cover Header Image */}
        <div className="relative w-full h-52 sm:h-60 shrink-0 overflow-hidden bg-black">
          <img
            src={challenge.image}
            alt={challenge.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--surface-1)] via-black/40 to-black/30" />

          {/* Top Badges */}
          <div className="absolute top-4 start-4 end-4 flex items-center justify-between gap-2 z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-black/60 backdrop-blur-md text-amber-400 border border-white/15">
              <Icon name="trophy" style={{ fontSize: 13 }} />
              <span>چالش ۳۰ روزه</span>
            </span>

            <button
              type="button"
              onClick={close}
              className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-md text-white/80 hover:text-white flex items-center justify-center text-xs transition-colors cursor-pointer border border-white/15"
              aria-label="بستن"
            >
              ✕
            </button>
          </div>

          {/* Title on bottom of cover */}
          <div className="absolute bottom-3 start-4 end-4 z-10">
            <span className="inline-block text-[11px] font-bold text-amber-300 mb-1">
              {challenge.categoryLabel}
            </span>
            <h2 className="text-lg sm:text-xl font-black text-white leading-tight drop-shadow-sm">
              {challenge.title}
            </h2>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-4">
          <p className="text-xs sm:text-sm text-[var(--label-2)] leading-relaxed m-0">
            {challenge.subtitle}
          </p>

          {/* Key Metric Chips */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-center">
              <span className="block text-[10px] text-[var(--label-3)] font-medium">مدت چالش</span>
              <span className="text-xs font-black text-[var(--label)] mt-0.5 block">
                {toPersianDigits(challenge.durationDays)} روزه
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-center">
              <span className="block text-[10px] text-[var(--label-3)] font-medium">تواتر هفتگی</span>
              <span className="text-xs font-black text-[var(--label)] mt-0.5 block">
                {toPersianDigits(challenge.daysPerWeek)} روز / هفته
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-center">
              <span className="block text-[10px] text-[var(--label-3)] font-medium">زمان جلسه</span>
              <span className="text-xs font-black text-[var(--label)] mt-0.5 block">
                ~{toPersianDigits(challenge.sessionMinutes)} دقیقه
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-center">
              <span className="block text-[10px] text-[var(--label-3)] font-medium">سطح تمرینی</span>
              <span className="text-xs font-black text-[var(--label)] mt-0.5 block">
                {challenge.level}
              </span>
            </div>
          </div>

          {/* Highlights */}
          {challenge.highlights && (
            <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2">
              <h4 className="text-xs font-black text-[var(--label)] flex items-center gap-1.5 m-0">
                <Icon name="sparkles" style={{ fontSize: 13 }} className="text-amber-500" />
                <span>ویژگی‌های این چالش</span>
              </h4>
              <ul className="text-xs text-[var(--label-2)] space-y-1.5 m-0 ps-4 list-disc">
                {challenge.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Equipment & Tags */}
          <div className="flex items-center gap-2 flex-wrap text-xs text-[var(--label-3)]">
            <span className="font-bold text-[var(--label-2)]">تجهیزات لازم:</span>
            <span>{challenge.equipment}</span>
          </div>

          {/* Tags */}
          <div className="flex items-center gap-1.5 flex-wrap pt-1">
            {challenge.tags.map(t => (
              <span
                key={t}
                className="px-2.5 py-1 rounded-lg text-[10.5px] font-bold bg-[var(--surface-3)] text-[var(--label-2)]"
              >
                #{t}
              </span>
            ))}
          </div>

          {/* Coming Soon Notice for Step 2 */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-start flex items-start gap-2.5">
            <Icon name="info" style={{ fontSize: 16 }} className="text-amber-500 shrink-0 mt-0.5" />
            <div className="text-[11.5px] text-amber-800 dark:text-amber-300 leading-relaxed">
              <span className="font-black block mb-0.5">در حال آماده‌سازی صفحه جزئیات کامل:</span>
              سیستم تقویم روزشمار، ثبت پیشرفت روز به روز و زمان‌بندی این چالش در مرحله بعد فعال می‌گردد.
            </div>
          </div>

          {/* CTA Actions */}
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleEnrollInterest}
              className="flex-1 h-11 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-black font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Icon name="flame" style={{ fontSize: 15 }} />
              <span>انتخاب این چالش ۳۰ روزه</span>
            </button>

            <button
              type="button"
              onClick={close}
              className="h-11 px-4 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] font-bold text-xs transition-colors cursor-pointer"
            >
              بستن
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
