import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { Flame } from '@domains/health/components/HealthScenes.jsx'

export default function WorkoutBurnHero({
  isDailyView,
  loading,
  mode,
  activeLabel,
  active,
  rest,
  total,
  goal,
  unit,
  dailyPct,
  weeksCount,
  analytics,
  netRatioPct,
  heroMeterPct,
  heroFlamePct,
  num,
  fmtInt,
  pctStr,
  tr,
}) {
  return (
    <section className="ed-hero text-start" aria-busy={isDailyView && loading}>
      <div className="ed-main">
        <div className="min-w-0">
          {isDailyView ? (
            <>
              <span>
                {mode === 'sample' ? t("Sample data") + ' · ' : ''}
                {activeLabel}
              </span>
              <strong>{loading ? '…' : fmtInt(active)}</strong>
              <span>
                {loading
                  ? t("Loading…")
                  : active == null
                  ? t("No activity recorded")
                  : fmtInt(dailyPct) + t("% of ") + fmtInt(goal) + ' ' + unit}
              </span>
            </>
          ) : (
            <>
              <span>
                {tr(`مجموع ${toPersianDigits(weeksCount)} هفته اخیر`, `Last ${weeksCount} weeks total`)}
              </span>
              <div className="flex items-baseline gap-1.5 flex-wrap">
                <strong>{num(analytics.totalGross)}</strong>
                <span>{t("kcal")}</span>
              </div>
              <span>
                {tr(
                  `${num(analytics.totalSessions)} جلسه · ${num(analytics.totalMin)} دقیقه`,
                  `${analytics.totalSessions} sessions · ${analytics.totalMin} min`,
                )}
              </span>
              {analytics.wowDeltaPct != null && (
                <div>
                  <span
                    className="ed-hero-badge"
                    data-trend={analytics.wowDeltaPct >= 0 ? 'up' : 'down'}
                  >
                    <span aria-hidden="true">{analytics.wowDeltaPct >= 0 ? '▲' : '▼'}</span>
                    <bdi dir="ltr">
                      {analytics.wowDeltaPct > 0 ? `+${pctStr(analytics.wowDeltaPct)}` : pctStr(analytics.wowDeltaPct)}
                    </bdi>
                    <span>{t("vs last wk")}</span>
                  </span>
                </div>
              )}
            </>
          )}
        </div>
        <Flame percent={heroFlamePct} />
      </div>

      <div
        className="ed-meter"
        role="progressbar"
        aria-label={isDailyView ? activeLabel : t("Net active share")}
        aria-valuenow={isDailyView && active == null ? undefined : heroMeterPct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <i style={{ width: `${heroMeterPct}%` }} />
      </div>

      {isDailyView && !loading && active != null && (
        <p className="text-[#ffdfb6]">
          {active >= goal
            ? t("Daily goal met")
            : fmtInt(goal - active) + t(" kcal to go")}
        </p>
      )}

      {!isDailyView && analytics.totalGross > 0 && (
        <p className="text-[#ffdfb6]">
          {tr(
            `خالص فعال: ${num(analytics.totalNet)} (${pctStr(netRatioPct)}) · پایه استراحت: ${num(analytics.totalResting)}`,
            `Net active: ${num(analytics.totalNet)} (${pctStr(netRatioPct)}) · Resting: ${num(analytics.totalResting)}`,
          )}
        </p>
      )}

      <div className="ed-totals">
        {isDailyView && !loading && total != null ? (
          <>
            {rest != null && (
              <span>
                {t("Resting")}
                <b>{fmtInt(rest)}</b>
              </span>
            )}
            <span>
              {t("Total burn")}
              <b>{fmtInt(total)}</b>
            </span>
            {analytics.avgMet > 0 && (
              <span>
                {t("Avg MET")}
                <b dir="ltr">{num(analytics.avgMet)}</b>
              </span>
            )}
          </>
        ) : (
          <>
            <span>
              {t("Avg MET")}
              <b dir="ltr">{analytics.avgMet > 0 ? `${num(analytics.avgMet)}` : '–'}</b>
            </span>
            <span>
              {t("Avg / Sess")}
              <b>{analytics.avgPerSession > 0 ? num(analytics.avgPerSession) : '–'}</b>
            </span>
            <span>
              {t("Active")}
              <b>{analytics.activePct > 0 ? pctStr(analytics.activePct) : '–'}</b>
            </span>
          </>
        )}
      </div>

      {!isDailyView && (
        <div className="ed-hero-insight">
          <Icon name="sparkles" size={15} />
          <span>{analytics.insight}</span>
        </div>
      )}
    </section>
  )
}
