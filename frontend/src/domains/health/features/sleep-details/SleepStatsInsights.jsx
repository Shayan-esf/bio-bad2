import { useMemo } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  SLEEP_FACTORS,
  calculateSleepDebtHistory,
  calculateSleepConsistency,
  calculateReadinessWithSleep,
  formatDurationFa,
  formatDuration,
  sleepOf,
} from '../../lib/sleep/sleep-model.js'

/**
 * SleepStatsInsights
 * Mirrors CalorieStatsInsights & Glp1TrendsInsights with purple theme:
 * 7-day averages, CNS readiness impact, top positive/negative self-report factors,
 * and actionable recovery recommendations.
 */
export default function SleepStatsInsights({ S, currentIso }) {
  const isFa = baseLang(getLang()) === 'fa'

  const summary = useMemo(() => {
    const debt = calculateSleepDebtHistory(S, currentIso, 7)
    const consistency = calculateSleepConsistency(S, currentIso, 7)
    const readiness = calculateReadinessWithSleep(S, currentIso)
    const recorded = debt.days.filter(d => d.hasData)

    const avgDuration = recorded.length > 0
      ? Math.round(recorded.reduce((sum, d) => sum + d.actualMinutes, 0) / recorded.length)
      : 0

    const scoredDays = recorded.filter(d => d.score != null)
    const avgScore = scoredDays.length > 0
      ? Math.round(scoredDays.reduce((sum, d) => sum + d.score, 0) / scoredDays.length)
      : 0

    const goalMetDays = recorded.filter(d => d.deltaMinutes >= 0).length

    // Count self-report environmental/behavioral factors over the 7-day window
    const factorCounts = {}
    let totalNapMins = 0
    for (const d of debt.days) {
      const entry = sleepOf(S, d.dateIso)
      if (!entry.recorded) continue
      totalNapMins += Number(entry.napMinutes || 0)
      for (const fId of entry.factors || []) {
        factorCounts[fId] = (factorCounts[fId] || 0) + 1
      }
    }

    const topFactors = Object.entries(factorCounts)
      .map(([id, count]) => {
        const meta = SLEEP_FACTORS.find(f => f.id === id)
        return meta ? { ...meta, count } : null
      })
      .filter(Boolean)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4)

    // Actionable insights list
    const insights = []
    if (recorded.length === 0) {
      insights.push({
        icon: 'moon',
        title: isFa ? 'شروع ثبت منظم خواب' : 'Start logging sleep',
        body: isFa
          ? 'با ثبت ۳ شب متوالی، میانگین خواب، بدهی ۷ روزه و اثر خواب روی ریکاوری عصبی (CNS) فعال می‌شود.'
          : 'Log 3 consecutive nights to unlock averages, debt analysis, and CNS recovery insights.',
      })
    } else {
      if (debt.cumulativeDebtMinutes > 90) {
        insights.push({
          icon: 'alert',
          title: isFa ? 'جبران بدهی خواب در اولویت است' : 'Prioritize repaying sleep debt',
          body: debt.recommendationFa,
        })
      } else {
        insights.push({
          icon: 'sparkles',
          title: isFa ? 'تعادل خواب مطلوب' : 'Healthy sleep balance',
          body: debt.recommendationFa,
        })
      }

      if (consistency.hasSufficientData) {
        insights.push({
          icon: 'clock',
          title: isFa ? `نظم ساعت خواب: ${toPersianDigits(consistency.consistencyPct)}٪` : `Circadian regularity: ${consistency.consistencyPct}%`,
          body: consistency.labelFa,
        })
      }

      const topNegative = topFactors.find(f => !f.positive)
      if (topNegative) {
        insights.push({
          icon: topNegative.icon || 'warning',
          title: isFa ? `تکرار عامل کاهنده کیفیت: ${topNegative.labelFa}` : `Frequent disruptor: ${topNegative.labelEn}`,
          body: isFa
            ? `در هفته اخیر ${toPersianDigits(topNegative.count)} بار ثبت شده؛ کاهش این عامل عمق خواب را به شکل محسوسی بالا می‌برد.`
            : `Logged ${topNegative.count} times this week. Reducing it improves deep restorative sleep.`,
        })
      }
    }

    return {
      recordedCount: recorded.length,
      avgDuration,
      avgScore,
      goalMetDays,
      totalNapMins,
      readiness,
      topFactors,
      insights,
    }
  }, [S, currentIso, isFa])

  return (
    <section className="card purple p-4" data-tone="purple">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="sparkles" tone="purple" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-[var(--label)]">
              {isFa ? 'اینسایت و آمار ۷ روز اخیر خواب' : '7-Day Sleep Stats & Insights'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              {isFa
                ? `${toPersianDigits(summary.recordedCount)} شب ثبت‌شده · همگام با موتور ریکاوری CNS`
                : `${summary.recordedCount} nights logged · Synced with CNS readiness`}
            </p>
          </div>
        </div>

        {summary.avgScore > 0 && (
          <span className="shrink-0 rounded-full bg-purple-500/15 px-2.5 py-1 text-xs font-black tabular-nums text-purple-700 dark:text-purple-300">
            {isFa ? `امتیاز ${toPersianDigits(summary.avgScore)}٪` : `${summary.avgScore}%`}
          </span>
        )}
      </div>

      {/* 1. 4-Tile Weekly Stats Summary */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatTile
          label={isFa ? 'میانگین خواب' : 'Avg Sleep'}
          value={summary.avgDuration > 0 ? (isFa ? formatDurationFa(summary.avgDuration) : formatDuration(summary.avgDuration)) : '—'}
        />
        <StatTile
          label={isFa ? 'شب‌های رسیدن به هدف' : 'Goal Hit'}
          value={`${toPersianDigits(summary.goalMetDays)}/${toPersianDigits(Math.max(1, summary.recordedCount))}`}
        />
        <StatTile
          label={isFa ? 'کل چرت هفته' : 'Weekly Naps'}
          value={summary.totalNapMins > 0 ? (isFa ? `${toPersianDigits(summary.totalNapMins)} د` : `${summary.totalNapMins}m`) : (isFa ? '۰ د' : '0m')}
        />
        <StatTile
          label={isFa ? 'آمادگی عصبی (CNS)' : 'CNS Readiness'}
          value={`${toPersianDigits(summary.readiness.score)}٪`}
        />
      </div>

      {/* 2. Frequent Self-Report Factors */}
      {summary.topFactors.length > 0 && (
        <div className="mt-3.5 rounded-2xl bg-purple-500/[0.06] p-3">
          <div className="mb-2 text-[11px] font-black text-[var(--label)]">
            {isFa ? 'پرتکرارترین عوامل مؤثر در خواب این هفته' : 'Most Frequent Sleep Factors'}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {summary.topFactors.map(fac => (
              <span
                key={fac.id}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold ${
                  fac.positive
                    ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300'
                    : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                }`}
              >
                <Icon name={fac.icon} size={11} />
                <span>{isFa ? fac.labelFa : fac.labelEn}</span>
                <span className="opacity-75">({toPersianDigits(fac.count)})</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 3. Actionable Insights List */}
      <div className="mt-3.5 space-y-2">
        {summary.insights.map((item, idx) => (
          <div
            key={idx}
            className="flex items-start gap-2.5 rounded-xl bg-black/[0.03] p-3 dark:bg-white/[0.04]"
          >
            <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-purple-500/15 text-purple-700 dark:text-purple-300">
              <Icon name={item.icon} size={14} />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-black text-[var(--label)]">{item.title}</div>
              <p className="mb-0 mt-0.5 text-[11px] leading-relaxed text-[var(--label-2)]">
                {item.body}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function StatTile({ label, value }) {
  return (
    <div className="rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.05]">
      <div className="text-[10.5px] font-bold text-[var(--label-2)]">{label}</div>
      <div className="mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">{value}</div>
    </div>
  )
}
