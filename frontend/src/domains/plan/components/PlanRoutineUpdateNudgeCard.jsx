import { useState, useMemo } from 'react'
import { isDevOrAdmin } from '@domains/assistant/lib/ai-models-manager.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const STORAGE_KEY_LAST_UPDATE = 'biopod_plan_last_update_ts'
const TWO_WEEKS_MS = 14 * 24 * 60 * 60 * 1000

export default function PlanRoutineUpdateNudgeCard({ S, user, onOpenImport }) {
  const [dismissed, setDismissed] = useState(false)
  const isDev = isDevOrAdmin(user)
  const routines = S?.routines || []
  const hasRoutines = routines.length > 0

  // Calculate days since last update
  const { isOverdue, daysPassed } = useMemo(() => {
    let lastTs = 0
    try {
      const stored = localStorage.getItem(STORAGE_KEY_LAST_UPDATE)
      if (stored) {
        lastTs = parseInt(stored, 10)
      } else if (S?.planLastUpdated) {
        lastTs = new Date(S.planLastUpdated).getTime()
      }
    } catch {}

    const now = Date.now()
    if (!lastTs) {
      // If never recorded, default to 15 days ago so new users/dev see it or initialize it
      return { isOverdue: true, daysPassed: 15 }
    }

    const diffMs = now - lastTs
    const days = Math.floor(diffMs / (24 * 60 * 60 * 1000))
    return { isOverdue: diffMs >= TWO_WEEKS_MS, daysPassed: days }
  }, [S?.planLastUpdated])

  // Handle Snooze for 14 days
  const handleSnooze = () => {
    try {
      localStorage.setItem(STORAGE_KEY_LAST_UPDATE, Date.now().toString())
    } catch {}
    setDismissed(true)
  }

  if (dismissed && !isDev) return null

  // CASE 1: User has NO routines -> High-impact empty state CTA
  if (!hasRoutines) {
    return (
      <div className="relative overflow-hidden p-3.5 sm:p-4.5 rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md bg-gradient-to-br from-blue-500/[0.08] via-indigo-500/[0.03] to-transparent border border-blue-500/20 dark:border-blue-400/20 shadow-xs hover:shadow-sm transition-all select-none">
        {/* Ambient Brand Glow */}
        <div className="pointer-events-none absolute -top-10 -start-10 w-28 h-28 bg-blue-500/10 dark:bg-blue-400/10 rounded-full blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -end-10 w-28 h-28 bg-indigo-500/[0.05] rounded-full blur-2xl" />

        <div className="relative z-10 flex flex-col">
          {/* Header Row */}
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-base sm:text-lg shrink-0 shadow-md shadow-blue-500/20 ring-4 ring-blue-500/10">
                <Icon name="sparkles" />
              </div>
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <h3 className="text-[13px] sm:text-sm font-black text-[var(--label)] leading-snug">
                  هنوز برنامه تمرینی ثبت نکرده‌اید؟
                </h3>
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  شروع سریع
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <p className="text-xs sm:text-[13px] text-[var(--label-2)] leading-relaxed mt-2.5 mb-3.5">
            کافیست متن یا لیست حرکات دلخواهتان را عامیانه بنویسید (مثلاً: پرس سینه ۴×۱۰، بالاسینه دمبل ۳ تا ۱۲) تا هوش مصنوعی فوراً برنامه‌تان را بسازد.
          </p>

          {/* Actions Bar */}
          <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06]">
            <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
              <Icon name="bolt" style={{ fontSize: 12 }} />
              <span>ساخت آنی با هوش مصنوعی بدون نیاز به فرم‌های طولانی</span>
            </div>

            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-sm shadow-blue-600/25 border-0 cursor-pointer whitespace-nowrap w-full sm:w-auto"
            >
              <Icon name="sparkles" style={{ fontSize: 13 }} />
              <span>ساخت برنامه از روی متن</span>
            </button>
          </div>
        </div>
      </div>
    )
  }

  // CASE 2: User HAS routines -> 2-Week Routine Update Nudge (or dev localhost)
  if (!isOverdue && !isDev) {
    return null
  }

  return (
    <div className="relative overflow-hidden p-3.5 sm:p-4.5 rounded-3xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md bg-gradient-to-br from-blue-500/[0.08] via-indigo-500/[0.03] to-transparent border border-blue-500/20 dark:border-blue-400/20 shadow-xs hover:shadow-sm transition-all select-none">
      {/* Ambient Brand Glow */}
      <div className="pointer-events-none absolute -top-10 -start-10 w-28 h-28 bg-blue-500/10 dark:bg-blue-400/10 rounded-full blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -end-10 w-28 h-28 bg-indigo-500/[0.05] rounded-full blur-2xl" />

      <div className="relative z-10 flex flex-col">
        {/* Header Row */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-base sm:text-lg shrink-0 shadow-md shadow-blue-500/20 ring-4 ring-blue-500/10">
              <Icon name="sparkles" />
            </div>
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <h3 className="text-[13px] sm:text-sm font-black text-[var(--label)] leading-snug">
                پیشنهاد تغییر دوره تمرینی
              </h3>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400 border border-blue-500/15 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                {daysPassed >= 14
                  ? `${toPersianDigits(daysPassed)} روز گذشته`
                  : 'دوره ۲ هفته‌ای'}
              </span>
            </div>
          </div>

          {/* Dismiss button */}
          <button
            type="button"
            onClick={handleSnooze}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all shrink-0 cursor-pointer border-0 bg-transparent"
            title="تمدید و بستن"
            aria-label="تمدید و بستن"
          >
            <Icon name="xmark" style={{ fontSize: 13 }} />
          </button>
        </div>

        {/* Description */}
        <p className="text-xs sm:text-[13px] text-[var(--label-2)] leading-relaxed mt-2.5 mb-3.5">
          برای جلوگیری از سازگاری و استپ عضلانی، پیشنهاد می‌کنیم برنامه این دوره را با حرکات یا سیستم جدید به‌روزرسانی کنید.
        </p>

        {/* Actions Bar */}
        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-black/[0.05] dark:border-white/[0.06]">
          <div className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-blue-600 dark:text-blue-400">
            <Icon name="bolt" style={{ fontSize: 12 }} />
            <span>پیشنهاد هوشمند تغییر روتین با هوش مصنوعی</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleSnooze}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 active:scale-95 transition-all border-0 bg-transparent cursor-pointer whitespace-nowrap"
            >
              تمدید دوره فعلی
            </button>
            <button
              type="button"
              onClick={onOpenImport}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-sm shadow-blue-600/25 border-0 cursor-pointer whitespace-nowrap grow sm:grow-0"
            >
              <Icon name="sparkles" style={{ fontSize: 13 }} />
              <span>به‌روزرسانی سریع با متن</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
