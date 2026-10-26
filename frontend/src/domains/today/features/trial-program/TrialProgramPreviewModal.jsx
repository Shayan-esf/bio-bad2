import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { EXIDX, gifSrc, imgSrc } from '../../../../lib/exercise/exercises.js'
import { t } from '../../../../lib/i18n/i18n.js'

export default function TrialProgramPreviewModal({
  isOpen,
  onClose,
  summary,
  onImport,
  onSaveToBank,
  isFa = true,
}) {
  if (!isOpen || !summary) return null

  const { title, goalLabel, daysCount, sessionMinutes, routines } = summary
  const [selectedRoutineIndex, setSelectedRoutineIndex] = useState(0)

  const activeRoutine = routines[selectedRoutineIndex] || routines[0]

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.2 }}
          dir="rtl"
          className="relative w-full max-w-lg rounded-3xl bg-[var(--surface-1)] border border-black/10 dark:border-white/10 shadow-2xl flex flex-col max-h-[88vh] overflow-hidden text-start"
        >
          {/* Header */}
          <header className="p-4 sm:p-5 border-b border-black/5 dark:border-white/5 flex items-start justify-between gap-3 bg-[var(--surface-card)]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-[#0284C7]/15 text-[#0284C7] dark:text-sky-400 border border-[#0284C7]/20">
                  <Icon name="sparkles" style={{ fontSize: 11 }} />
                  <span>برنامه سبک و آزمایشی</span>
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold bg-[var(--surface-2)] text-[var(--label-2)]">
                  <span>{goalLabel}</span>
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-[var(--label)] m-0 leading-snug">
                {title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] flex items-center justify-center font-bold text-sm cursor-pointer transition-colors shrink-0"
              aria-label="بستن"
            >
              ✕
            </button>
          </header>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-3 gap-2 p-3 bg-[var(--surface-2)]/50 border-b border-black/5 dark:border-white/5 text-center text-xs">
            <div>
              <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">تعداد جلسات</span>
              <span className="font-black text-[var(--label)]">{toPersianDigits(daysCount)} روز در هفته</span>
            </div>
            <div className="border-x border-black/5 dark:border-white/5">
              <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">مدت هر جلسه</span>
              <span className="font-black text-[#0284C7]">~{toPersianDigits(sessionMinutes)} دقیقه</span>
            </div>
            <div>
              <span className="text-[10px] text-[var(--label-3)] font-semibold block mb-0.5">شدت و سطح</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400">آزمایشی و روان</span>
            </div>
          </div>

          {/* Routine Tabs */}
          <div className="flex items-center gap-2 p-3 overflow-x-auto no-scrollbar border-b border-black/5 dark:border-white/5 bg-[var(--surface-card)]">
            {routines.map((r, idx) => (
              <button
                key={r.id || idx}
                type="button"
                onClick={() => setSelectedRoutineIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  selectedRoutineIndex === idx
                    ? 'bg-[#0284C7] text-white shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                <span>جلسه {toPersianDigits(idx + 1)}</span>
                <span className="text-[10px] opacity-75 font-normal">({toPersianDigits(r.ex?.length || 0)} حرکت)</span>
              </button>
            ))}
          </div>

          {/* Exercise List for Active Routine */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5">
            <div className="mb-2">
              <h4 className="text-xs font-black text-[var(--label-2)] m-0">
                {activeRoutine?.name}
              </h4>
            </div>

            {activeRoutine?.ex?.map((exercise, i) => {
              const def = EXIDX[exercise.id]
              const mediaUrl = def ? imgSrc(def) : null

              return (
                <div
                  key={exercise.id + i}
                  className="flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5"
                >
                  {/* Thumbnail / GIF preview */}
                  <div className="w-12 h-12 rounded-xl bg-[var(--surface-3)] overflow-hidden shrink-0 flex items-center justify-center border border-black/5 dark:border-white/5">
                    {mediaUrl ? (
                      <img
                        src={mediaUrl}
                        alt=""
                        className="w-full h-full object-cover pointer-events-none select-none"
                      />
                    ) : (
                      <Icon name="dumbbell" style={{ fontSize: 16 }} className="text-[var(--label-3)]" />
                    )}
                  </div>

                  {/* Title & Target muscles */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <span className="text-[10px] font-mono font-black text-[var(--label-3)]">
                        #{toPersianDigits(i + 1)}
                      </span>
                      {def?.tg && (
                        <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded-md bg-[#0284C7]/10 text-[#0284C7]">
                          {t(def.tg)}
                        </span>
                      )}
                    </div>
                    <h5 className="text-[12.5px] font-black text-[var(--label)] truncate m-0 leading-tight">
                      {def?.fa || def?.n || exercise.name}
                    </h5>
                  </div>

                  {/* Sets & Reps Pill */}
                  <div className="shrink-0 text-end">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 tabular-nums">
                      <span>{toPersianDigits(exercise.sets)} ست</span>
                      <span className="opacity-50">×</span>
                      <span>{toPersianDigits(exercise.reps)}</span>
                    </span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Footer CTAs */}
          <footer className="p-4 border-t border-black/5 dark:border-white/5 bg-[var(--surface-card)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onImport()
                onClose()
              }}
              className="flex-1 h-11 px-4 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.98] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Icon name="bolt" style={{ fontSize: 15 }} />
              <span>ایمپورت و تنظیم تقویم هفتگی</span>
            </button>
            {onSaveToBank && (
              <button
                type="button"
                onClick={() => {
                  onSaveToBank()
                  onClose()
                }}
                className="h-11 px-3.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[#0284C7] dark:text-sky-400 border border-[#0284C7]/20 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                title="ذخیره این روتین‌ها در بانک برنامه‌ها بدون دست‌زدن به تقویم فعلی"
              >
                <Icon name="plusCircle" style={{ fontSize: 14 }} />
                <span>ذخیره در بانک برنامه‌ها</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-3.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold text-xs cursor-pointer transition-colors"
            >
              انصراف
            </button>
          </footer>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
