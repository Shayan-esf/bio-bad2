import React, { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const NOT_LOGGED = 'ثبت نشده'
const dash = value => (value == null ? '—' : toPersianDigits(value))
const positiveOrNull = value => {
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

export default function TraineeAdherenceCard({
  trainee,
  prescribedKcal = null,
  prescribedProtein = null,
  prescribedCarbs = null,
  prescribedFat = null,
}) {
  // Compute adherence from trainee's logged metrics or sensible defaults
  const adherence = useMemo(() => {
    const logs = trainee?.nutritionLogs || {}
    const loggedProtein = positiveOrNull(logs.proteinAvg)
    const loggedKcal = positiveOrNull(logs.kcalAvg)
    const loggedDays = Number.isFinite(Number(logs.loggedDaysCount)) ? Number(logs.loggedDaysCount) : null

    const pRatio =
      loggedProtein != null && prescribedProtein != null
        ? Math.min(100, Math.round((loggedProtein / prescribedProtein) * 100))
        : null
    const kRatio =
      loggedKcal != null && prescribedKcal != null
        ? Math.min(100, Math.round((loggedKcal / prescribedKcal) * 100))
        : null

    const overallScore =
      pRatio != null && kRatio != null ? Math.round(pRatio * 0.6 + kRatio * 0.4) : null

    return {
      loggedProtein,
      loggedKcal,
      loggedDays,
      pRatio,
      kRatio,
      overallScore,
      rating: overallScore == null ? NOT_LOGGED : overallScore >= 85 ? 'عالی و پیوسته' : overallScore >= 70 ? 'مطلوب با نوسان' : 'نیاز به پیگیری مربی',
      colorTone: overallScore == null ? 'neutral' : overallScore >= 85 ? 'emerald' : overallScore >= 70 ? 'amber' : 'rose',
    }
  }, [trainee, prescribedKcal, prescribedProtein])

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-blue-500/5 via-indigo-500/5 to-purple-500/5 border border-blue-500/20 space-y-3 shadow-2xs">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base sm:text-lg">📊</span>
          <span className="text-xs sm:text-sm font-black text-[var(--label)]">
            شاخص پایبندی و انطباق واقعی تغذیه {trainee?.name || 'شاگرد'} (هفته اخیر)
          </span>
        </div>
        <span className={`text-[10.5px] px-2.5 py-0.5 rounded-full font-bold font-mono ${
          adherence.overallScore == null
            ? 'bg-[var(--surface-3)] text-[var(--label-3)] border border-[var(--sep)]'
            : adherence.overallScore >= 85
            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
            : adherence.overallScore >= 70
            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
            : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
        }`}>
          انطباق: {dash(adherence.overallScore)}٪ ({adherence.rating})
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {/* Metric 1: Protein Adherence */}
        <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[var(--label-2)]">
            <span className="font-bold">پروتئین واقعی لاگ‌شده:</span>
            <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
              {dash(adherence.pRatio)}٪
            </span>
          </div>
          <div className="font-mono font-black text-sm text-[var(--label)]">
            {dash(adherence.loggedProtein)}g / {dash(prescribedProtein)}g
          </div>
          <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${adherence.pRatio ?? 0}%` }}
            />
          </div>
        </div>

        {/* Metric 2: Calorie Adherence */}
        <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[var(--label-2)]">
            <span className="font-bold">کالری واقعی مصرفی:</span>
            <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
              {dash(adherence.kRatio)}٪
            </span>
          </div>
          <div className="font-mono font-black text-sm text-[var(--label)]">
            {dash(adherence.loggedKcal)} / {dash(prescribedKcal)} kcal
          </div>
          <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${adherence.kRatio ?? 0}%` }}
            />
          </div>
        </div>

        {/* Metric 3: Consistency Streak */}
        <div className="p-2.5 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[var(--label-2)]">
            <span className="font-bold">ثبت منظم لاگ:</span>
            <span className="text-[10px] text-blue-600 font-bold">۷ روز اخیر</span>
          </div>
          <div className="font-mono font-black text-sm text-blue-600 dark:text-blue-400">
            {dash(adherence.loggedDays)} از ۷ روز
          </div>
          <div className="w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-blue-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${((adherence.loggedDays ?? 0) / 7) * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="text-[10.5px] text-[var(--label-2)] flex items-center gap-1.5 pt-0.5">
        <span className="text-blue-500">💡</span>
        <span>
          {adherence.overallScore == null
            ? 'برای این شاگرد لاگ غذایی ثبت نشده است؛ انطباق قابل محاسبه نیست.'
            : adherence.overallScore >= 85
            ? 'انطباق بالای شاگرد با پروتئین و کالری نسخه؛ برنامه به صورت منظم اثربخشی فیزیولوژیک دارد.'
            : 'تفاوت در ثبت کالری یا پروتئین مشاهده شده است؛ ارسال یادآوری در واتساپ به ثبات شاگرد کمک می‌کند.'}
        </span>
      </div>
    </div>
  )
}
