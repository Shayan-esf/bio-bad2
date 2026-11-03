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
      <div className="relative overflow-hidden p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-purple-600/10 border border-blue-500/20 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-blue-500 text-white flex items-center justify-center text-xl shrink-0 shadow-sm shadow-blue-500/20">
              <Icon name="sparkles" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-[var(--label)]">
                  هنوز برنامه تمرینی ثبت نکرده‌اید؟
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-blue-500/15 text-blue-600 dark:text-blue-400">
                  شروع سریع
                </span>
              </div>
              <p className="text-xs text-[var(--label-2)] mt-1 leading-relaxed max-w-xl">
                کافیست متن یا لیست حرکات دلخواهتان را عامیانه بنویسید (مثلاً: پرس سینه ۴*۱۰، بالاسینه دمبل ۳ تا ۱۲) تا هوش مصنوعی فوراً برنامه‌تان را بسازد.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-sm border-0 cursor-pointer shrink-0 w-full sm:w-auto justify-center"
          >
            <Icon name="sparkles" style={{ fontSize: 14 }} />
            <span>ساخت برنامه از روی متن</span>
          </button>
        </div>
      </div>
    )
  }

  // CASE 2: User HAS routines -> 2-Week Routine Update Nudge (or dev localhost)
  if (!isOverdue && !isDev) {
    return null
  }

  return (
    <div className="relative overflow-hidden p-4 rounded-3xl bg-gradient-to-br from-purple-500/10 via-indigo-500/5 to-blue-500/5 border border-purple-500/20 shadow-xs transition-all">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-purple-500 text-white flex items-center justify-center text-lg shrink-0 shadow-sm shadow-purple-500/20">
            <Icon name="sparkles" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-xs font-black text-[var(--label)]">
                پیشنهاد تغییر دوره تمرینی
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-purple-500/15 text-purple-600 dark:text-purple-400">
                {toPersianDigits(daysPassed)} روز از آخرین تغییر گذشته
              </span>
              {isDev && (
                <span className="px-1.5 py-0.5 rounded-md text-[9px] font-mono bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                  لوکال‌هاست / ادمین
                </span>
              )}
            </div>
            <p className="text-[11px] text-[var(--label-2)] mt-1 leading-relaxed">
              بیش از ۲ هفته است که برنامه‌تان را تغییر نداده‌اید. برای جلوگیری از سازگاری و استپ عضلانی، پیشنهاد می‌کنیم برنامه این دوره را با حرکات یا سیستم جدید به‌روزرسانی کنید.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 w-full sm:w-auto">
          <button
            type="button"
            onClick={handleSnooze}
            className="px-3 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5 transition-all border-0 bg-transparent cursor-pointer"
          >
            تمدید دوره فعلی
          </button>
          <button
            type="button"
            onClick={onOpenImport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black text-white bg-purple-600 hover:bg-purple-700 active:scale-95 transition-all shadow-sm border-0 cursor-pointer"
          >
            <Icon name="sparkles" style={{ fontSize: 13 }} />
            <span>به‌روزرسانی سریع با متن</span>
          </button>
        </div>
      </div>
    </div>
  )
}
