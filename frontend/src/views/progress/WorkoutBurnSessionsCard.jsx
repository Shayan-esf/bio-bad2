import { Link } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import WorkoutBurnDailyRows from './WorkoutBurnDailyRows.jsx'

export default function WorkoutBurnSessionsCard({
  isDailyView,
  mode,
  periodSessions,
  visibleSessions,
  hiddenCount,
  periodPeakId,
  maxSessionKcal,
  date,
  rows,
  locale,
  unit,
  isFa,
  num,
  fmtInt,
  tr,
  openReport,
  onShowAll,
}) {
  return (
    <section className="ed-panel text-start">
      <header>
        <h2>{isDailyView ? t("Sessions in Last 7 Days") : t("Sessions in Period")}</h2>
        <span className="ed-count-pill">
          {periodSessions.length > 0
            ? tr(`${num(periodSessions.length)} جلسه`, `${periodSessions.length} sessions`)
            : isDailyView && rows.length > 0
            ? tr(`${fmtInt(rows.length)} ثبت`, `${rows.length} logs`)
            : t("0 sessions")}
        </span>
      </header>

      {visibleSessions.length > 0 ? (
        <div className="ed-sessions">
          {visibleSessions.map(({ w, burn, day: sessionDay }, idx) => {
            const isPeak = periodPeakId != null && w.id === periodPeakId
            const isSelectedDay = isDailyView && sessionDay === date
            const barPct = Math.max(8, Math.round(((burn.grossKcal || 0) / maxSessionKcal) * 100))
            return (
              <button
                key={w.id || `${sessionDay}-${idx}`}
                type="button"
                onClick={() => openReport(w)}
                className="ed-session"
                data-peak={isPeak}
                data-highlight={isSelectedDay}
              >
                <CardIcon
                  name={isPeak ? 'flame' : 'dumbbell'}
                  tone={isPeak ? 'peach' : 'amber'}
                  size="md"
                  className="ed-session-icon"
                  aria-hidden="true"
                />
                <div className="ed-session-body">
                  <div className="ed-session-head">
                    <span className="ed-session-title">{w.name || t("Workout")}</span>
                    {isPeak && <span className="ed-session-peak">{t("Peak")}</span>}
                  </div>
                  <div className="ed-session-meta">
                    <span>{fmtDate(sessionDay)}</span>
                    <span>·</span>
                    <span>{num(Math.round(burn.durationMin))} {t("min")}</span>
                    <span className="ed-session-met" dir="ltr">{num(burn.effectiveAvgMet)} MET</span>
                  </div>
                  <div className="ed-session-bar" aria-hidden="true">
                    <i style={{ width: `${barPct}%` }} />
                  </div>
                </div>
                <div className="ed-session-kcal">
                  <strong>
                    {num(burn.grossKcal)}
                    <small>{unit}</small>
                  </strong>
                  <span>{tr(`${num(burn.netActiveKcal)} خالص`, `${num(burn.netActiveKcal)} net`)}</span>
                </div>
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} className="text-[var(--label-3)] shrink-0" />
              </button>
            )
          })}
        </div>
      ) : isDailyView && rows.length > 0 ? (
        <WorkoutBurnDailyRows rows={rows} locale={locale} unit={unit} fmtInt={fmtInt} isFa={isFa} />
      ) : (
        <p>{t("No workouts logged in this timeframe.")}</p>
      )}

      {hiddenCount > 0 && (
        <button type="button" onClick={onShowAll} className="ed-link w-full">
          {tr(`نمایش ${num(hiddenCount)} جلسه دیگر`, `Show ${hiddenCount} more sessions`)}
        </button>
      )}

      {isDailyView && mode === 'live' && (
        <Link className="ed-link" to="/history">
          {t("Workout history")}
        </Link>
      )}
    </section>
  )
}
