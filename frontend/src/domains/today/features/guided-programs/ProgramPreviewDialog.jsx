import { useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/**
 * Preview sheet shown when tapping a guided program card before its
 * exercise list is populated. Closes on backdrop tap or Escape key.
 */
export default function ProgramPreviewDialog({ program, onClose }) {
  useEffect(() => {
    if (!program) return undefined
    const onKeyDown = e => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [program, onClose])

  if (!program) return null

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      dir="rtl"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guided-program-dialog-title"
        onClick={e => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-t-[28px] border border-black/10 bg-[var(--surface)] p-5 text-start shadow-2xl dark:border-white/10 sm:rounded-[28px]"
      >
        <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-[var(--sep)] sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/12 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200">
              {program.targetArea}
            </span>
            <h2
              id="guided-program-dialog-title"
              className="mt-2 mb-0 text-[19px] font-black leading-snug text-[var(--label)]"
            >
              {program.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)] focus-visible:outline-2 focus-visible:outline-blue-500"
          >
            <Icon name="xmark" size={17} />
          </button>
        </div>

        <p className="mt-3 mb-0 text-[13px] font-medium leading-relaxed text-[var(--label-2)]">
          {program.description}
        </p>

        {/* Key Meta Pills */}
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[var(--label-2)]">مدت زمان</div>
            <div className="mt-1 text-[13.5px] font-black text-[var(--label)]">
              {toPersianDigits(program.minutes)} دقیقه
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[var(--label-2)]">تعداد حرکت</div>
            <div className="mt-1 text-[13.5px] font-black text-[var(--label)]">
              {toPersianDigits(program.exerciseCount)} تمرین
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/70 p-2.5 text-center">
            <div className="text-[11px] font-semibold text-[var(--label-2)]">تجهیزات</div>
            <div className="mt-1 text-[13px] font-black text-[var(--label)]">
              {program.equipment || 'بدون وسیله'}
            </div>
          </div>
        </div>

        {/* Honest placeholder state for upcoming exercise content */}
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-500/20 bg-amber-500/8 p-3.5 text-amber-900 dark:bg-amber-400/10 dark:text-amber-200">
          <span className="mt-0.5 shrink-0" aria-hidden="true">
            <Icon name="sparkles" size={16} />
          </span>
          <p className="m-0 text-[12px] font-semibold leading-relaxed">
            فهرست حرکات و اجرای مرحله‌به‌مرحله این برنامه به‌زودی تکمیل می‌شود.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 flex w-full cursor-pointer items-center justify-center rounded-2xl bg-[var(--label)] py-3 text-[14px] font-extrabold text-[var(--bg)] transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          متوجه شدم
        </button>
      </div>
    </div>
  )
}
