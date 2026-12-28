import { useMemo } from 'react'
import { fmtNum, fmtDayNum, getWeekdayLabels } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, useLang, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { calculateWeeklyReadinessHistory } from '../../../health/lib/readiness/readiness-model.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function ReadinessWeeklyTrendCard({ S, targetIso }) {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const weekData = calculateWeeklyReadinessHistory(S, targetIso, 7)

  const avgScore = useMemo(() => {
    const known = weekData.filter(d => d.score != null)
    return known.length ? Math.round(known.reduce((acc, d) => acc + d.score, 0) / known.length) : null
  }, [weekData])

  const { avgTone, avgStatus } = useMemo(() => {
    if (avgScore == null) return { avgTone: '#94A3B8', avgStatus: t("Insufficient data") }
    if (avgScore >= 85) return { avgTone: '#10B981', avgStatus: t("Excellent") }
    if (avgScore >= 70) return { avgTone: '#0284C7', avgStatus: t("Optimal") }
    if (avgScore >= 55) return { avgTone: '#F59E0B', avgStatus: t("Moderate") }
    return { avgTone: '#EF4444', avgStatus: t("Low") }
  }, [avgScore, isFa])

  const { maxDay, minDay, maxWeekday, minWeekday } = useMemo(() => {
    const known = weekData.filter(d => d.score != null)
    if (!known.length) return {}
    const sorted = [...known].sort((a, b) => b.score - a.score)
    const max = sorted[0]
    const min = sorted[sorted.length - 1]
    const maxDate = new Date(max.dateIso + 'T12:00:00')
    const minDate = new Date(min.dateIso + 'T12:00:00')
    return {
      maxDay: max,
      minDay: min,
      maxWeekday: getWeekdayLabels(maxDate, getLang()),
      minWeekday: getWeekdayLabels(minDate, getLang()),
    }
  }, [weekData])

  return (
    <section className="card p-4 sm:p-5 mb-4 rounded-3xl bg-gradient-to-br from-sky-500/[0.08] via-[var(--surface-1)] to-[var(--surface-1)] border border-sky-500/20 dark:border-sky-400/20 text-start shadow-xs relative overflow-hidden">
      {/* 1. Card Header: Title & 7-Day Average Metric */}
      <div className="flex items-start justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="bolt" tone="cyan" size="md" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm sm:text-[15px] font-black text-[var(--label)] leading-snug">
              {t("7-day recovery trend")}
            </h3>
            <span className="text-[11px] text-[var(--label-2)] block truncate font-medium">
              {t("Days with sufficient data")}
            </span>
          </div>
        </div>

        {/* Average Pill Badge */}
        <div className="shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface-2)] border border-black/5 dark:border-white/8 shadow-2xs">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: avgTone }} />
          <span className="text-[11.5px] font-black text-[var(--label)] tabular-nums">
            {isFa ? `${toPersianDigits(avgScore)}٪` : `${avgScore}%`}
          </span>
          <span className="text-[10px] text-[var(--label-3)]">·</span>
          <span className="text-[10.5px] font-bold" style={{ color: avgTone }}>
            {avgStatus}
          </span>
        </div>
      </div>

      {/* 2. 7-Day Biometric Battery Columns Grid */}
      <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-1">
        {weekData.map(d => {
          const isToday = d.dateIso === targetIso
          const dayDate = new Date(d.dateIso + 'T12:00:00')
          const weekdayLabels = getWeekdayLabels(dayDate, getLang())
          const dayNum = isFa ? toPersianDigits(fmtDayNum(dayDate)) : fmtDayNum(dayDate)

          return (
            <div
              key={d.dateIso}
              title={`${d.dayName} (${d.dateIso}): ${d.score == null ? '–' : fmtNum(d.score)}`}
              className={`flex flex-col items-center py-2 px-0.5 sm:px-1 rounded-2xl transition-all duration-200 select-none ${
                isToday
                  ? 'bg-sky-500/15 dark:bg-sky-400/20 border border-sky-500/40 dark:border-sky-400/40 shadow-xs ring-1 ring-sky-500/25 scale-[1.03] z-1'
                  : 'bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/4 dark:border-white/5'
              }`}
            >
              {/* Score on Top */}
              <span
                className="text-[11px] sm:text-xs font-black leading-none mb-1.5 tabular-nums"
                style={{ color: d.tone }}
              >
                {d.score == null ? '–' : fmtNum(d.score)}
              </span>

              {/* Physical Battery Cell Primitive */}
              <div className="w-[18px] sm:w-[22px] h-14 sm:h-16 flex flex-col items-center">
                {/* Positive Anode Cap Terminal */}
                <div className="w-2 h-1 rounded-t-xs -mb-[1px] bg-slate-400/50 dark:bg-slate-400/40 shrink-0" />

                {/* Battery Outer Glass Casing */}
                <div className="w-full flex-1 rounded-[7px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/10 dark:border-white/10 p-[2px] flex flex-col justify-end overflow-hidden shadow-inner">
                  {/* Battery Liquid Level Fill */}
                  <div
                    className="w-full rounded-[4px] transition-all duration-700 ease-out relative"
                    style={{
                      height: `${d.score == null ? 0 : Math.max(0, Math.min(100, d.score))}%`,
                      backgroundColor: d.tone,
                      boxShadow: isToday ? `0 0 8px ${d.tone}66` : 'none',
                    }}
                  >
                    {/* Glossy Reflection Highlight */}
                    <div className="absolute inset-x-0 top-0 h-[2px] bg-white/45 rounded-t-[4px]" />
                  </div>
                </div>
              </div>

              {/* Weekday & Day Number (Zero Truncation) */}
              <div className="flex flex-col items-center mt-2 leading-none gap-0.5">
                <span
                  className={`text-[10px] sm:text-[10.5px] font-bold ${
                    isToday ? 'text-sky-600 dark:text-sky-400 font-black' : 'text-[var(--label)]'
                  }`}
                >
                  {weekdayLabels.short}
                </span>
                <span
                  className={`text-[9.5px] sm:text-[10px] tabular-nums ${
                    isToday ? 'font-black text-sky-600 dark:text-sky-400' : 'font-medium text-[var(--label-3)]'
                  }`}
                >
                  {isToday ? (t("Today")) : dayNum}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      {/* 3. High/Low Insight Benchmark Strip */}
      {maxDay && minDay && (
        <div className="mt-3.5 pt-2.5 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[11px] text-[var(--label-2)] flex-wrap gap-2 px-0.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>
              {isFa
                ? `اوج شارژ: ${toPersianDigits(maxDay.score)}٪ (${maxWeekday?.short || ''})`
                : `Peak: ${maxDay.score}% (${maxWeekday?.short || ''})`}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span>
              {isFa
                ? `پایین‌ترین: ${toPersianDigits(minDay.score)}٪ (${minWeekday?.short || ''})`
                : `Low: ${minDay.score}% (${minWeekday?.short || ''})`}
            </span>
          </div>
        </div>
      )}
    </section>
  )
}
