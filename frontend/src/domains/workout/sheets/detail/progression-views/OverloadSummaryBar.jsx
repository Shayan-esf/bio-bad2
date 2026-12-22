import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/* Overload Summary Banner */
export function OverloadSummaryBar({ isFa, rows, overloadStats }) {
  return (
    <div className="wd-overload-summary-bar">
      <div className="row between" style={{ alignItems: 'center' }}>
        <div className="row" style={{ gap: 8, alignItems: 'center' }}>
          <span className="card-icon-squircle mini blue">
            <IllustratedIcon name="workoutProgression" size={29} />
          </span>
          <span style={{ fontWeight: 700, fontSize: 14 }}>
            {t("Progressive Overload Analysis")}
          </span>
        </div>
        <span className="dim small">
          {isFa ? `${toPersianDigits(rows.length)} حرکت تحلیل‌شده` : `${rows.length} movements analyzed`}
        </span>
      </div>

      <div className="wd-overload-chips-row">
        {overloadStats.weightUp > 0 && (
          <span className="wd-overload-chip green">
            <Icon name="arrowUp" />
            <span>{isFa ? `${toPersianDigits(overloadStats.weightUp)} حرکت وزنه سنگین‌تر` : `${overloadStats.weightUp} heavier`}</span>
          </span>
        )}
        {overloadStats.repsUp > 0 && (
          <span className="wd-overload-chip blue">
            <Icon name="bolt" />
            <span>{isFa ? `${toPersianDigits(overloadStats.repsUp)} حرکت تکرار بیشتر` : `${overloadStats.repsUp} more reps`}</span>
          </span>
        )}
        {overloadStats.prs > 0 && (
          <span className="wd-overload-chip gold">
            <IllustratedIcon name="trophy" size={16} />
            <span>{isFa ? `${toPersianDigits(overloadStats.prs)} رکورد جدید` : `${overloadStats.prs} PRs`}</span>
          </span>
        )}
        {overloadStats.maintained > 0 && (
          <span className="wd-overload-chip neutral">
            <Icon name="minus" />
            <span>{isFa ? `${toPersianDigits(overloadStats.maintained)} تثبیت عملکرد` : `${overloadStats.maintained} maintained`}</span>
          </span>
        )}
        {overloadStats.firstTime > 0 && (
          <span className="wd-overload-chip neutral">
            <Icon name="sparkles" />
            <span>{isFa ? `${toPersianDigits(overloadStats.firstTime)} اولین اجرا` : `${overloadStats.firstTime} first time`}</span>
          </span>
        )}
      </div>
    </div>
  )
}
