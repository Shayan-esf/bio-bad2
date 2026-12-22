import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export default function WorkoutBurnDailyRows({ rows, locale, unit, fmtInt, isFa }) {
  return (
    <div className="ed-sessions">
      {rows.map((row, i) => {
        const inner = (
          <>
            <CardIcon
              name="dumbbell"
              tone="amber"
              size="md"
              className="ed-session-icon"
              aria-hidden="true"
            />
            <div className="ed-session-body">
              <div className="ed-session-head">
                <span className="ed-session-title">
                  {row.name || t("Workout")}
                </span>
              </div>
              <div className="ed-session-meta">
                {[
                  row.time
                    ? new Date(row.time).toLocaleTimeString(locale, {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                      })
                    : null,
                  row.minutes ? fmtInt(row.minutes) + t(" min") : null,
                  row.imported,
                  row.estimated ? t("Estimate") : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            </div>
            <div className="ed-session-kcal">
              <strong>
                {fmtInt(row.kcal)}
                <small>{unit}</small>
              </strong>
            </div>
            {row.report != null && (
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} className="text-[var(--label-3)] shrink-0" />
            )}
          </>
        )
        return row.report != null ? (
          <Link key={i} className="ed-session" to={'/workout/detail/' + encodeURIComponent(row.report)}>
            {inner}
          </Link>
        ) : (
          <div key={i} className="ed-session">
            {inner}
          </div>
        )
      })}
    </div>
  )
}
