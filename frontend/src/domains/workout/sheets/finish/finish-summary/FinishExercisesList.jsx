import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

/* Exercises Summary List */
export function FinishExercisesList({ isFa, w, prs, st }) {
  if (!w.entries || w.entries.length === 0) return null
  return (
    <div className="finish-card finish-exercises-summary-card">
      <div className="finish-card-header">
        <span className="card-icon-squircle mini blue">
          <Icon name="list" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{isFa ? 'حرکات اجرا شده' : t('Exercises')}</div>
          <div className="finish-card-sub">
            {isFa ? `${toPersianDigits(w.entries.length)} حرکت در این برنامه` : `${w.entries.length} movements in this routine`}
          </div>
        </div>
      </div>
      <div className="finish-ex-list">
        {w.entries.map((entry, idx) => {
          const ex = EXIDX[entry.id]
          const dSets = (entry.sets || []).filter(s => s.done)
          const bestW = dSets.length ? Math.max(...dSets.map(s => s.w || 0)) : 0
          const totalReps = dSets.reduce((sum, s) => sum + (s.r || 0), 0)
          return (
            <div key={idx} className="finish-ex-item">
              <div className="finish-ex-item-info">
                <div className="row" style={{ gap: 6, alignItems: 'center' }}>
                  <span className={'tt ' + exerciseNameClass(ex)} style={{ fontWeight: 700, fontSize: 13.5 }}>
                    {ex ? exerciseNameFor(ex) : entry.id}
                  </span>
                  {entry.replaced && (
                    <span className="finish-tag-badge replaced">
                      <Icon name="swap" style={{ fontSize: 9.5 }} />
                      <span>{isFa ? 'حرکت جایگزین' : t('Replaced')}</span>
                    </span>
                  )}
                  {entry.added && (
                    <span className="finish-tag-badge added">
                      <Icon name="plus" style={{ fontSize: 9.5 }} />
                      <span>{isFa ? 'حرکت اضافه' : t('Added')}</span>
                    </span>
                  )}
                </div>
                <span className="finish-ex-item-sub">
                  {dSets.length > 0 ? (
                    isFa
                      ? `${toPersianDigits(dSets.length)} ست ${bestW > 0 ? `· بیشترین: ${toPersianDigits(bestW)} ${st.unit}` : (totalReps > 0 ? `· مجموع ${toPersianDigits(totalReps)} تکرار` : '')}`
                      : `${dSets.length} sets ${bestW > 0 ? `· Top: ${bestW} ${st.unit}` : (totalReps > 0 ? `· ${totalReps} total reps` : '')}`
                  ) : (
                    isFa ? 'بدون ست ثبت‌شده' : 'No sets logged'
                  )}
                </span>
              </div>
              {prs.includes(entry.id) && (
                <span className="finish-pr-badge">
                  <Icon name="trophy" style={{ fontSize: 10 }} />
                  <span>{t('New PR')}</span>
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
