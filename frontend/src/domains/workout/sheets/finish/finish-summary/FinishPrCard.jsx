import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/* Personal Records Banner / List (if PRs exist) */
export function FinishPrCard({ isFa, prs, e1prs, prCount, st }) {
  if (!(prs.length > 0 || e1prs.length > 0)) return null
  return (
    <div className="finish-card finish-pr-card">
      <div className="finish-card-header">
        <span className="card-icon-squircle mini orange">
          <Icon name="trophy" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{isFa ? 'رکوردهای شخصی جدید!' : t('New personal records!')}</div>
          <div className="finish-card-sub">
            {isFa ? `${toPersianDigits(prCount)} رکورد در این جلسه شکسته شد` : `${prCount} records achieved today`}
          </div>
        </div>
      </div>
      <div className="finish-pr-list">
        {prs.map(id => (
          <div key={id} className="finish-pr-row">
            <span className="finish-pr-badge">
              <Icon name="trophy" style={{ fontSize: 11 }} />
              <span>{isFa ? 'رکورد جدید' : t('New PR')}</span>
            </span>
            <span className={'tt ' + exerciseNameClass(EXIDX[id])} style={{ fontWeight: 700, fontSize: 14 }}>
              {EXIDX[id] ? exerciseNameFor(EXIDX[id]) : id}
            </span>
          </div>
        ))}
        {e1prs.map(p => (
          <div key={p.id} className="finish-pr-row">
            <span className="finish-pr-badge e1rm">
              <Icon name="chartLine" style={{ fontSize: 11 }} />
              <span>{t('Best 1RM')}</span>
            </span>
            <span className={'tt ' + exerciseNameClass(EXIDX[p.id])} style={{ fontWeight: 700, fontSize: 14, flex: 1 }}>
              {EXIDX[p.id] ? exerciseNameFor(EXIDX[p.id]) : p.id}
            </span>
            <span className="finish-pr-e1rm-val">
              {isFa ? `${toPersianDigits(fmtNum(p.est))} ${st.unit}` : `${fmtNum(p.est)} ${st.unit}`}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
