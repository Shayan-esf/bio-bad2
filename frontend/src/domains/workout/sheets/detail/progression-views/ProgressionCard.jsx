import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { Thumb } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { setsLine } from '@app/sheets.jsx'

/* Comparison Cards List — one movement, its set lines against the previous session, and the
   micro deltas that explain the badge. */
export function ProgressionCard({
  row, badge, tone, icon, diffW, diffR, todayTopW, lastTopW, todayTotalReps, lastTotalReps, isFa, st,
}) {
  const ex = EXIDX[row.id]
  return (
    <div className="wd-progression-card">
      <div className="wd-progression-card-header">
        <div className="row" style={{ gap: 10, alignItems: 'center', minWidth: 0 }}>
          {ex && <Thumb ex={ex} />}
          <div style={{ minWidth: 0 }}>
            <div className={`tt ${exerciseNameClass(ex)}`} style={{ fontWeight: 700, fontSize: 14 }}>
              {ex ? exerciseNameFor(ex) : row.id}
            </div>
            <div className="dim small" style={{ fontSize: 11.5 }}>
              {isFa ? (row.last ? 'مقایسه با جلسه پیشین' : 'بدون سابقه قبلی در تاریخچه') : (row.last ? 'Compared to last session' : 'First logged session')}
            </div>
          </div>
        </div>
        <span className={`wd-delta-badge ${tone}`}>
          <Icon name={icon} style={{ fontSize: 11 }} />
          <span>{badge}</span>
        </span>
      </div>

      {/* Set Lines Comparison Table */}
      <div className="wd-compare-table">
        <div className="wd-compare-row">
          <span className="wd-compare-row-tag">{t('Today')}</span>
          <span className="wd-compare-row-val">
            {isFa ? toPersianDigits(setsLine(row.today, st.unit)) : setsLine(row.today, st.unit)}
          </span>
        </div>
        {row.last && (
          <div className="wd-compare-row">
            <span className="wd-compare-row-tag dim">{t('Last time')}</span>
            <span className="wd-compare-row-val dim">
              {isFa ? toPersianDigits(setsLine(row.last, st.unit)) : setsLine(row.last, st.unit)}
            </span>
          </div>
        )}
        {row.next && (
          <div className="wd-compare-row">
            <span className="wd-compare-row-tag accent">{t('Next time')}</span>
            <span className="wd-compare-row-val accent">
              {row.next.w != null ? (isFa ? `${toPersianDigits(fmtNum(row.next.w))} ${st.unit}` : `${fmtNum(row.next.w)} ${st.unit}`) : ''}
              {row.next.w != null && row.next.r != null ? ' × ' : ''}
              {row.next.r != null ? (isFa ? toPersianDigits(row.next.r) : row.next.r) : ''}
            </span>
          </div>
        )}
      </div>

      {/* Micro delta stat boxes */}
      {row.last && (
        <div className="wd-compare-stats-grid">
          <div className="wd-compare-stat-box">
            <span className="wd-compare-stat-lbl">{isFa ? 'بیشترین وزنه' : 'Top Weight'}</span>
            <span className="wd-compare-stat-val">
              {isFa ? `${toPersianDigits(fmtNum(todayTopW))} ${st.unit}` : `${fmtNum(todayTopW)} ${st.unit}`}
              {Math.abs(diffW) > 0.01 && (
                <span style={{ fontSize: 11, marginInlineStart: 4, color: diffW > 0 ? 'var(--green)' : 'var(--orange)' }}>
                  {diffW > 0 ? '+' : ''}{isFa ? toPersianDigits(fmtNum(diffW)) : fmtNum(diffW)}
                </span>
              )}
            </span>
          </div>

          <div className="wd-compare-stat-box">
            <span className="wd-compare-stat-lbl">{isFa ? 'مجموع تکرارها' : 'Total Reps'}</span>
            <span className="wd-compare-stat-val">
              {isFa ? `${toPersianDigits(todayTotalReps)}` : todayTotalReps}
              {diffR !== 0 && (
                <span style={{ fontSize: 11, marginInlineStart: 4, color: diffR > 0 ? 'var(--brand-blue)' : 'var(--orange)' }}>
                  {diffR > 0 ? '+' : ''}{isFa ? toPersianDigits(diffR) : diffR}
                </span>
              )}
            </span>
          </div>

          <div className="wd-compare-stat-box">
            <span className="wd-compare-stat-lbl">{isFa ? 'هدف بعدی' : 'Next Target'}</span>
            <span className="wd-compare-stat-val" style={{ color: 'var(--brand-blue)' }}>
              {row.next ? (
                row.next.w != null
                  ? (isFa ? `${toPersianDigits(fmtNum(row.next.w))} ${st.unit}` : `${fmtNum(row.next.w)} ${st.unit}`)
                  : (isFa ? `${toPersianDigits(row.next.r)} تکرار` : `${row.next.r} reps`)
              ) : '—'}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
