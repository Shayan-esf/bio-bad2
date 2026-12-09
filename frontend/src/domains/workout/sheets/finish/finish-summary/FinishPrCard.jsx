import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/* Personal Records Banner / List (if PRs exist) */
export function FinishPrCard({ isFa, prs, e1prs, prCount, st }) {
  if (!(prs.length > 0 || e1prs.length > 0)) return null
  return (
    <section className="workout-recap-card finish-pr-card">
      <div className="finish-card-header finish-pr-head">
        <div className="finish-pr-lead">
          <CardIcon name="trophy" tone="amber" size="md" />
          <div className="finish-card-header-text">
            <h3 className="finish-card-title">{isFa ? 'رکوردهای شخصی جدید!' : t('New personal records!')}</h3>
            <p className="finish-card-sub">
              {isFa ? `${toPersianDigits(prCount)} رکورد در این جلسه شکسته شد` : `${prCount} records achieved today`}
            </p>
          </div>
        </div>
        <span className="finish-pr-count-pill">
          {isFa ? `${toPersianDigits(prCount)} رکورد` : `${prCount} PR`}
        </span>
      </div>
      <div className="finish-pr-list">
        {prs.map(id => (
          <div key={id} className="finish-pr-row">
            <span className={'tt finish-pr-name ' + exerciseNameClass(EXIDX[id])}>
              {EXIDX[id] ? exerciseNameFor(EXIDX[id]) : id}
            </span>
            <span className="finish-pr-badge">
              <Icon name="trophy" aria-hidden="true" />
              <span>{isFa ? 'رکورد جدید' : t('New PR')}</span>
            </span>
          </div>
        ))}
        {e1prs.map(p => (
          <div key={p.id} className="finish-pr-row">
            <span className={'tt finish-pr-name ' + exerciseNameClass(EXIDX[p.id])}>
              {EXIDX[p.id] ? exerciseNameFor(EXIDX[p.id]) : p.id}
            </span>
            <div className="finish-pr-trail">
              <span className="finish-pr-e1rm-val">
                {isFa ? `${toPersianDigits(fmtNum(p.est))} ${st.unit}` : `${fmtNum(p.est)} ${st.unit}`}
              </span>
              <span className="finish-pr-badge e1rm">
                <Icon name="chartLine" aria-hidden="true" />
                <span>{isFa ? 'بهترین ۱RM' : t('Best 1RM')}</span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
