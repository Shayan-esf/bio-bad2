import CareFacts from '../CareFacts.jsx'
import CareReading, { CareSymbol } from '../CareReading.jsx'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { CardHeader } from '@shared/ui'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calcCaffeineDaySummary,
  formatTime24,
  SLEEP_THRESHOLD_MG,
} from '../../../nutrition/lib/caffeine/caffeine.js'
import { resolveCaffeineSettings } from '../../../nutrition/lib/caffeine/settings.js'
import CaffeineCupSvg from './CaffeineCupSvg.jsx'

export default function CaffeineTodayCard({ care, S, today = todayISO() }) {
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

  const estimate = mg => <bdi dir="ltr">~{isFa ? toPersianDigits(mg) : mg} mg</bdi>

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
          ? (t("Cutoff passed · Sleep safe"))
          : (t("Cutoff passed · Watch bedtime"))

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
      className="card coffee relative isolate mb-4 overflow-hidden p-4"
      data-tone="coffee"
      dir={isFa ? 'rtl' : 'ltr'}
      aria-label={t("Caffeine & Sleep Window")}
    >
      {/* 1. Standardized Header Row */}
      <CardHeader
        title={t("Caffeine Window")}
        subtitle={subtitle}
        icon="coffee"
        tone="coffee"
        openLabel={t("View caffeine details")}
        openButtonProps={{ as: Link, to: '/caffeine' }}
      />

      {care ? (
        <CareReading kind={summary.isOverGoal ? 'over' : 'coffee'} isFa={isFa} progress={pct}
          value={isFa ? toPersianDigits(summary.totalMg) : summary.totalMg}
          unit={t("mg")}
          caption={summary.isOverGoal ? statusText : (isFa ? `سقف روزانه ${toPersianDigits(summary.goal)} میلی‌گرم` : `Daily cap: ${summary.goal} mg`)}>
          <CaffeineCupSvg size={72} />
        </CareReading>
      ) : (
        <div className="my-3 rounded-2xl bg-[#A77450]/[0.09] p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="m-0 text-xs font-semibold text-[var(--label-2)]">
                {t("Caffeine logged today")}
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
            aria-label={t("Daily caffeine cap progress")}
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
      )}

      {/* 3. Row 2: Glanceable 3-Column Tiles */}
      {care ? (
        <CareFacts items={[
          { id: 'active', label: t("Active (mg)"), icon: <CareSymbol name="bean" />,
            value: <bdi dir="ltr">≈{isFa ? toPersianDigits(summary.currentMg) : summary.currentMg}</bdi> },
          { id: 'cutoff', label: t("Cutoff"), icon: <CareSymbol name="clock" />,
            value: <bdi dir="ltr">{cutoffStr}</bdi> },
          { id: 'sleep', label: t("Bedtime (mg)"), icon: <CareSymbol name="moon" />,
            value: <bdi dir="ltr">≈{isFa ? toPersianDigits(summary.remainingAtBed) : summary.remainingAtBed}</bdi> },
        ]} />
      ) : (
        <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {t("Active")}
            </p>
            <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[#8f5f3e] dark:text-[#d7a47e]">
              {estimate(summary.currentMg)}
            </p>
          </li>

          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {t("Cutoff")}
            </p>
            <p className="m-0 mt-1 truncate text-xs font-black tabular-nums text-[var(--label)]">
              {cutoffStr}
            </p>
          </li>

          <li className="min-w-0 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
            <p className="m-0 text-[11px] font-bold text-[var(--label-2)]">
              {t("At bedtime")}
            </p>
            <p
              className={`m-0 mt-1 truncate text-xs font-black tabular-nums ${
                isBedSafe
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {estimate(summary.remainingAtBed)}
            </p>
          </li>
        </ul>
      )}
    </section>
  )
}
