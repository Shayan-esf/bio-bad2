import Icon from '@shared/ui/Icon.jsx'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WorkoutQualityCard({ w, st, isFa, qualityEval }) {
  return (
    <div className="card wd-ai-eval-card" style={{ margin: '14px 0' }}>
      <div className="row between wd-eval-header" style={{ alignItems: 'flex-start', marginBottom: 8 }}>
        <div className="row" style={{ gap: 10, alignItems: 'center' }}>
          <span className="card-icon-squircle mini gold">
            <Icon name="sparkles" />
          </span>
          <div>
            <div className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>
                {isFa ? 'ارزیابی هوشمند کیفیت و عملکرد' : t('Session Quality & Rating')}
              </span>
              <span className={`wd-quality-tag ${qualityEval.qualityTone}`}>
                {qualityEval.qualityLabel}
              </span>
            </div>
            <div className="dim small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isFa ? 'تحلیل خودکار کیفیت جلسه بر اساس ست‌ها، حجم و شدت تمرینی' : t('Automated analysis based on execution, sets and volume')}
            </div>
          </div>
        </div>
        <div className="wd-eval-score-badge">
          <span className="wd-eval-score-num">{qualityEval.scoreFormatted}</span>
          <span className="wd-eval-score-den">/۱۰</span>
        </div>
      </div>

      <p className="wd-eval-summary-text" style={{ margin: '6px 0 10px', fontSize: 12.5, lineHeight: 1.55, color: 'var(--label-2)' }}>
        {qualityEval.summaryText}
      </p>

      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
        <span className="wd-eval-chip">
          <Icon name="check" style={{ fontSize: 11, color: 'var(--green)' }} />
          <span>{isFa ? `${toPersianDigits(qualityEval.done)} ست انجام‌شده` : `${qualityEval.done} sets done`}</span>
        </span>
        {qualityEval.prCount > 0 && (
          <span className="wd-eval-chip gold">
            <Icon name="trophy" style={{ fontSize: 11, color: '#f59e0b' }} />
            <span>{isFa ? `${toPersianDigits(qualityEval.prCount)} رکورد شخصی` : `${qualityEval.prCount} PRs`}</span>
          </span>
        )}
        {w.vol > 0 && (
          <span className="wd-eval-chip">
            <Icon name="dumbbell" style={{ fontSize: 11, color: 'var(--acc)' }} />
            <span>{isFa ? `${toPersianDigits(fmtNum(w.vol))} ${st.unit} بار کل` : `${fmtNum(w.vol)} ${st.unit}`}</span>
          </span>
        )}
      </div>
    </div>
  )
}
