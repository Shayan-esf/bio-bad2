import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CardOpenButton } from '@shared/ui'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcCaffeineDaySummary,
  formatTime24,
  SLEEP_THRESHOLD_MG,
} from '../../../nutrition/lib/caffeine/caffeine.js'
import { resolveCaffeineSettings } from '../../../nutrition/lib/caffeine/settings.js'
import CaffeineCupSvg from './CaffeineCupSvg.jsx'

export default function CaffeineTodayCard({ S, today = todayISO() }) {
  const isFa = baseLang(getLang()) === 'fa'

  const recoveryGoals = S?.goals?.recovery || {}
  const settings = useMemo(
    () => resolveCaffeineSettings(S?.caffeine?.settings, recoveryGoals),
    [S?.caffeine?.settings, recoveryGoals]
  )
  const summary = useMemo(
    () => calcCaffeineDaySummary(S?.caffeine, today, new Date(), settings),
    [S?.caffeine, today, settings]
  )

  const cutoffStr = formatTime24(summary.cutoffTime, isFa)
  const isWindowOpen = new Date().getTime() < summary.cutoffTime.getTime()
  const isBedSafe = summary.remainingAtBed <= SLEEP_THRESHOLD_MG
  const pct = Math.min(100, summary.goalPct || 0)

  const subtitle = summary.isOverGoal
    ? (isFa ? `بالاتر از سقف ${toPersianDigits(summary.goal)} mg` : `Over ${summary.goal} mg cap`)
    : isWindowOpen
      ? (isFa ? `پنجره باز تا ${cutoffStr}` : `Open until ${cutoffStr}`)
      : summary.totalMg === 0
        ? (isFa ? `پنجره از ${cutoffStr} بسته شد` : `Closed since ${cutoffStr}`)
        : isBedSafe
          ? (isFa ? 'پنجره بسته · خواب ایمن' : 'Cutoff passed · Sleep safe')
          : (isFa ? 'پنجره بسته · احتیاط خواب' : 'Cutoff passed · Watch bedtime')

  const statusText = summary.totalMg === 0
    ? (isFa ? `سقف مجاز امروز: ${toPersianDigits(summary.goal)} میلی‌گرم` : `Daily cap: ${summary.goal} mg`)
    : summary.isOverGoal
      ? (isFa
          ? `${toPersianDigits(summary.totalMg - summary.goal)} میلی‌گرم بالاتر از سقف`
          : `${summary.totalMg - summary.goal} mg above daily cap`)
      : (isFa
          ? `${toPersianDigits(Math.max(0, summary.goal - summary.totalMg))} میلی‌گرم تا سقف روزانه`
          : `${Math.max(0, summary.goal - summary.totalMg)} mg left to cap`)

  return (
    <section
      className="card coffee relative isolate mb-4 p-4"
      data-tone="coffee"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={isFa ? 'پنجرهٔ کافئین و خواب' : 'Caffeine & Sleep Window'}
    >
      {/* 1. Standardized Header Row with CardOpenButton */}
      <header className="flex items-center justify-between gap-2.5">
        <CardIcon name="coffee" tone="coffee" size="md" />
        <div className="min-w-0 flex-1 text-start">
          <h3 className="m-0 text-start text-sm font-extrabold text-[var(--label)]">
            {isFa ? 'پنجرهٔ کافئین و خواب' : 'Caffeine & Sleep'}
          </h3>
          <p className="m-0 mt-0.5 text-start text-xs leading-relaxed text-[var(--label-2)]">
            {subtitle}
          </p>
        </div>

        <CardOpenButton
          as={Link}
          to="/caffeine"
          size="sm"
          label={isFa ? 'جزئیات پنجره کافئین' : 'View caffeine details'}
        />
      </header>

      {/* 2. Row 1: Tinted Hero Summary Block */}
      <div className="my-3 rounded-2xl bg-[#A77450]/[0.09] p-3">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="m-0 text-xs font-semibold text-[var(--label-2)]">
              {isFa ? 'کافئین ثبت‌شده امروز' : 'Caffeine logged today'}
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2 tabular-nums">
              <strong className="text-2xl leading-none font-black text-[var(--label)]">
                {toPersianDigits(summary.totalMg)}
              </strong>
              <span className="text-xs text-[var(--label-2)]">
                {isFa ? `از ${toPersianDigits(summary.goal)} میلی‌گرم` : `of ${summary.goal} mg`}
              </span>
            </div>
          </div>

          <div className="shrink-0">
            <CaffeineCupSvg size={62} />
          </div>
        </div>

        <div
          role="progressbar"
          aria-label={isFa ? 'پیشرفت سقف کافئین روزانه' : 'Daily caffeine cap progress'}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="my-2.5 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
        >
          <div
            className="h-full rounded-full motion-safe:transition-[width]"
            style={{
              width: `${pct}%`,
              background: summary.isOverGoal ? '#d97706' : '#A77450',
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs font-semibold text-[var(--label-2)]">
          <p className="m-0">{statusText}</p>
          <span className="tabular-nums text-[#8f5f3e] dark:text-[#d7a47e]">
            {isFa ? `${toPersianDigits(summary.goalPct)}٪ سقف` : `${summary.goalPct}% of cap`}
          </span>
        </div>
      </div>

      {/* 3. Row 2: Glanceable 3-Column Tiles */}
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'در خون:' : 'Active:'}
          </p>
          <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[#8f5f3e] dark:text-[#d7a47e]">
            ~{toPersianDigits(summary.currentMg)} mg
          </p>
        </li>

        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'پایان پنجره' : 'Cutoff'}
          </p>
          <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">
            {cutoffStr}
          </p>
        </li>

        <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
          <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
            {isFa ? 'مانده در خواب' : 'At bedtime'}
          </p>
          <p
            className={`m-0 mt-1 truncate text-xs font-black tabular-nums ${
              isBedSafe
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            ~{toPersianDigits(summary.remainingAtBed)} mg
          </p>
        </li>
      </ul>
    </section>
  )
}
