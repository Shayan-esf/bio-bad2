import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CardOpenButton } from '@shared/ui'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  sleepOf,
  calculateSleepNeed,
  calculateSleepScore,
  calculateSleepDebtHistory,
  calculateSleepConsistency,
  formatDurationFa,
  formatDuration,
  formatDurationCompactFa,
} from '../../../health/lib/sleep/sleep-model.js'
import SleepScore3dOrb from './SleepScore3dOrb.jsx'

/**
 * SleepTodayCard
 * Redesigned glanceable Home widget matching CalorieTodayCard & Glp1TodayCard.
 * Displays sleep duration vs strain-adaptive need, progress bar, 3D score orb,
 * bedtime/debt/consistency tiles, and direct quick-log & quick-nap actions.
 */
export default function SleepTodayCard({ S, today = todayISO() }) {
  const isFa = baseLang(getLang()) === 'fa'

  const sleepEntry = useMemo(() => sleepOf(S, today), [S, today])
  const needInfo = useMemo(() => calculateSleepNeed(S, today), [S, today])
  const evalScore = useMemo(
    () => calculateSleepScore(sleepEntry, needInfo.needMinutes),
    [sleepEntry, needInfo.needMinutes]
  )
  const debtData = useMemo(() => calculateSleepDebtHistory(S, today, 7), [S, today])
  const consistency = useMemo(() => calculateSleepConsistency(S, today, 7), [S, today])

  const hasRecorded = sleepEntry.recorded && sleepEntry.totalMinutes > 0
  const target = Math.max(360, needInfo.needMinutes || 480)
  const pct = hasRecorded ? Math.min(100, Math.round((sleepEntry.totalMinutes / target) * 100)) : 0
  const delta = sleepEntry.totalMinutes - target

  const statusText = !hasRecorded
    ? (isFa
        ? `نیاز خواب امروز: ${formatDurationFa(target)}`
        : `Today's sleep need: ${formatDuration(target)}`)
    : delta >= 0
      ? (isFa ? 'به هدف خواب تمرینی رسیدی' : 'Daily sleep goal reached')
      : (isFa
          ? `${formatDurationFa(Math.abs(delta))} کمتر از نیاز امروز`
          : `${formatDuration(Math.abs(delta))} below today's need`)

  const progressColor = !hasRecorded
    ? 'bg-purple-500/40'
    : pct >= 95
      ? 'bg-emerald-500'
      : pct >= 80
        ? 'bg-purple-500'
        : 'bg-amber-500'

  return (
    <section
      className="card purple relative isolate mb-4 p-4"
      data-tone="purple"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'پنجرهٔ خواب و ریکاوری' : 'Sleep & Recovery Window'}
    >
      {/* 1. Standardized Header Row */}
      <header className="flex items-center justify-between gap-2.5">
        <CardIcon name="moon" tone="purple" size="md" />
        <div className="min-w-0 flex-1 text-start">
          <h3 className="m-0 text-start text-sm font-extrabold text-[var(--label)]">
            {isFa ? 'پنجرهٔ خواب و ریکاوری' : 'Sleep & Recovery Window'}
          </h3>
          <p className="m-0 mt-0.5 text-start text-xs leading-relaxed text-[var(--label-2)]">
            {hasRecorded
              ? (isFa
                  ? `${evalScore.pillFa}${sleepEntry.napMinutes > 0 ? ` · +${toPersianDigits(sleepEntry.napMinutes)} د چرت` : ''}`
                  : `${evalScore.score}% score${sleepEntry.napMinutes > 0 ? ` · +${sleepEntry.napMinutes}m nap` : ''}`)
              : (isFa ? 'خواب دیشب را ثبت کن تا ریکاوری دقیق شود' : 'Log last night’s sleep to calibrate recovery')}
          </p>
        </div>

        <CardOpenButton
          as={Link}
          to="/sleep"
          size="sm"
          label={isFa ? 'جزئیات پنجره خواب' : 'View sleep window details'}
        />
      </header>

      {/* 2. Tinted Hero Summary Block with Progress Bar & 3D Score Orb */}
      <div className="my-3 rounded-2xl bg-purple-500/[0.08] p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="m-0 text-xs font-semibold text-[var(--label-2)]">
              {isFa ? 'مدت خواب ثبت‌شده' : 'Logged sleep duration'}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
              <strong className="text-2xl leading-none font-black text-[var(--label)]">
                {hasRecorded
                  ? (isFa ? formatDurationFa(sleepEntry.totalMinutes) : formatDuration(sleepEntry.totalMinutes))
                  : (isFa ? 'ثبت نشده' : 'Not logged')}
              </strong>
              <span className="text-xs text-[var(--label-2)]">
                {isFa ? `از ${formatDurationFa(target)}` : `of ${formatDuration(target)}`}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            <SleepScore3dOrb size={62} score={evalScore.score} />
          </div>
        </div>

        <div
          role="progressbar"
          aria-label={isFa ? 'پیشرفت هدف خواب روزانه' : 'Daily sleep goal progress'}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="my-2.5 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
        >
          <div
            className={`h-full rounded-full motion-safe:transition-[width] ${progressColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-semibold text-[var(--label-2)]">
          <p className="m-0">{statusText}</p>
          {hasRecorded && (
            <span className="tabular-nums text-purple-700 dark:text-purple-300">
              {isFa ? `${toPersianDigits(pct)}٪ هدف` : `${pct}% of goal`}
            </span>
          )}
        </div>
      </div>

      {/* 3. Glanceable Sleep Tiles (Timing, 7-Day Debt, Consistency) */}
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'بازه خواب' : 'Window'}
          </p>
          <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]" dir="ltr">
            {hasRecorded
              ? `${toPersianDigits(sleepEntry.bedTime)}–${toPersianDigits(sleepEntry.wakeTime)}`
              : '—'}
          </p>
        </li>

        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'بدهی ۷ روزه' : '7d Debt'}
          </p>
          <p
            className="m-0 mt-1 truncate text-xs font-black tabular-nums"
            style={{ color: debtData.cumulativeDebtMinutes > 0 ? debtData.severityTone : '#10B981' }}
          >
            {debtData.cumulativeDebtMinutes > 0
              ? `-${formatDurationCompactFa(debtData.cumulativeDebtMinutes)}`
              : (isFa ? 'بدون بدهی' : 'Optimal')}
          </p>
        </li>

        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'نظم ریتم' : 'Regularity'}
          </p>
          <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-purple-700 dark:text-purple-300">
            {consistency.hasSufficientData
              ? (isFa ? `${toPersianDigits(consistency.consistencyPct)}٪` : `${consistency.consistencyPct}%`)
              : (isFa ? 'در حال جمع‌آوری' : 'Building')}
          </p>
        </li>
      </ul>
    </section>
  )
}
