import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { FormattedAssistantMessage } from './FormattedAssistantMessage.jsx'

export function AssistantProgramAnalysisCard({ analysis, isFa = true }) {
  if (!analysis) return null
  const formatNumber = value => new Intl.NumberFormat(isFa ? 'fa-IR' : undefined).format(value ?? 0)

  const stats = isFa
    ? [
        { label: 'جلسه در برنامه', value: analysis.routineCount },
        { label: 'حرکت', value: analysis.movementCount },
        { label: 'ست برنامه‌ریزی‌شده', value: analysis.plannedSets },
      ]
    : [
        { label: 'Sessions', value: analysis.routineCount },
        { label: 'Exercises', value: analysis.movementCount },
        { label: 'Planned sets', value: analysis.plannedSets },
      ]

  return (
    <section dir={isFa ? 'rtl' : 'ltr'} className="w-full space-y-3" aria-label={isFa ? 'تحلیل برنامه تمرینی' : 'Workout plan analysis'}>
      <header className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-500 p-4 text-white shadow-sm">
        <div className="absolute -end-6 -top-8 h-28 w-28 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-start justify-between gap-3">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[10px] font-bold">
              <Icon name="sparkles" style={{ fontSize: 12 }} />
              {isFa ? 'مربی هوشمند BioPad' : 'BioPad smart coach'}
            </div>
            <h3 className="text-base font-black">{isFa ? 'تحلیل برنامه تمرینی' : 'Workout plan analysis'}</h3>
            <p className="mt-1 text-xs leading-relaxed text-white/80">
              {isFa ? 'بر پایه حرکات و ست‌های ثبت‌شده در برنامه فعلی' : 'Based on exercises and sets in your current plan'}
            </p>
          </div>
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/20">
            <Icon name="chartLine" style={{ fontSize: 21 }} />
          </span>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-2">
        {stats.map(stat => (
          <div key={stat.label} className="min-w-0 rounded-xl border border-black/[0.06] bg-black/[0.025] px-2.5 py-2 dark:border-white/[0.08] dark:bg-white/[0.04]">
            <p className="text-[10px] leading-snug text-[var(--label-2)]">{stat.label}</p>
            <p className="mt-1 text-lg font-black tabular-nums">{formatNumber(stat.value)}</p>
          </div>
        ))}
      </div>

      {analysis.routineCount === 0 && (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.06] p-3 text-xs leading-relaxed">
          {isFa ? 'برنامهٔ فعالی پیدا نشد. یک برنامه به روزهای تمرینت اضافه کن تا بتوانم ست‌ها و گروه‌های عضلانی را بررسی کنم.' : 'No active plan was found. Add a routine to your training days to review its sets and muscle groups.'}
        </div>
      )}

      {analysis.prescriptionScore != null && (
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold">{isFa ? 'کامل‌بودن جزئیات ست‌ها' : 'Set prescription coverage'}</span>
            <span className="font-black tabular-nums text-emerald-700 dark:text-emerald-300">{analysis.prescriptionScore}٪</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-900/10 dark:bg-white/10">
            <div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${analysis.prescriptionScore}%` }} />
          </div>
          <p className="mt-1.5 text-[10px] leading-relaxed text-[var(--label-2)]">
            {isFa ? 'این درصد فقط نشان می‌دهد برای چند حرکت، تعداد ست ثبت شده؛ امتیاز کیفیت یا نتیجه تمرین نیست.' : 'This only shows how many exercises have a set count; it is not a workout quality or outcome score.'}
          </p>
        </div>
      )}

      {analysis.recommendation && (
        <article className="rounded-2xl border border-blue-500/20 bg-blue-500/[0.055] p-3.5">
          <div className="mb-2 flex items-center gap-2 text-xs font-black text-blue-700 dark:text-blue-300">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-blue-500/10"><Icon name="target" style={{ fontSize: 15 }} /></span>
            {isFa ? 'پیشنهاد اصلی برای بهبود' : 'Top improvement'}
          </div>
          <FormattedAssistantMessage text={analysis.recommendation} isFa={isFa} />
        </article>
      )}

      {analysis.muscleBalance?.length > 0 && (
        <details className="group rounded-xl border border-black/[0.06] dark:border-white/[0.08]">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3 text-xs font-bold marker:hidden">
            <span className="flex items-center gap-2"><Icon name="dumbbell" style={{ fontSize: 14 }} />{isFa ? 'توزیع ست بین گروه‌های عضلانی' : 'Set distribution by muscle group'}</span>
            <Icon name="chevronDown" style={{ fontSize: 13 }} />
          </summary>
          <ul className="space-y-2 border-t border-black/[0.05] px-3 py-3 dark:border-white/[0.07]">
            {analysis.muscleBalance.map(item => (
              <li key={item.key} className="flex items-center justify-between gap-3 text-xs">
                <span>{item.label}</span><span className="shrink-0 font-bold tabular-nums">{item.sets} {isFa ? 'ست' : 'sets'}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {analysis.detailsText && (
        <details className="group rounded-xl border border-black/[0.06] dark:border-white/[0.08]">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 text-xs font-bold marker:hidden">
            <Icon name="list" style={{ fontSize: 14 }} />{isFa ? 'مرور کامل برنامه و نکته‌ها' : 'Full plan review and notes'}
          </summary>
          <div className="border-t border-black/[0.05] px-3 py-3 dark:border-white/[0.07]">
            <FormattedAssistantMessage text={analysis.detailsText} isFa={isFa} />
          </div>
        </details>
      )}

      <p className="text-[10px] leading-relaxed text-[var(--label-3)]">
        {isFa ? 'این جمع‌بندی از برنامه ذخیره‌شده ساخته شده است؛ برای تحلیل دقیق‌تر، هدفت و محدودیت‌هایت را هم بگو.' : 'This summary uses your saved plan. Share your goal and constraints for a more tailored review.'}
      </p>
    </section>
  )
}
