import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WorkoutReportHighlights({ setActiveTab, isFa, weightUp, repsUp, prs, topMuscleTags }) {
  const hasGains = weightUp > 0 || repsUp > 0 || prs > 0

  return (
    <div className="wd-quick-cards-grid">

      {/* ── Card 1: Progression ── */}
      <div
        className="wd-quick-highlight-card wd-card-progression"
        onClick={() => setActiveTab('progression')}
        role="button"
        tabIndex={0}
      >
        {/* Header row */}
        <div className="wd-qc-header">
          <span className="card-icon-squircle mini blue">
            <Icon name="chartLine" />
          </span>
          <span className="wd-qc-title">
            {isFa ? 'پیشرفت و اضافه بار' : t('Progression')}
          </span>
          <Icon name="chevronLeft" className="wd-qc-chev" style={{ fontSize: 12 }} />
        </div>

        {/* Big stat */}
        {hasGains ? (
          <div className="wd-qc-stat-row">
            {prs > 0 && (
              <div className="wd-qc-stat">
                <span className="wd-qc-stat-val gold">{isFa ? toPersianDigits(prs) : prs}</span>
                <span className="wd-qc-stat-lbl">{isFa ? 'رکورد' : 'PRs'}</span>
              </div>
            )}
            {weightUp > 0 && (
              <div className="wd-qc-stat">
                <span className="wd-qc-stat-val green">{isFa ? toPersianDigits(weightUp) : weightUp}</span>
                <span className="wd-qc-stat-lbl">{isFa ? 'وزنه بیشتر' : 'heavier'}</span>
              </div>
            )}
            {repsUp > 0 && (
              <div className="wd-qc-stat">
                <span className="wd-qc-stat-val blue">{isFa ? toPersianDigits(repsUp) : repsUp}</span>
                <span className="wd-qc-stat-lbl">{isFa ? 'تکرار بیشتر' : 'more reps'}</span>
              </div>
            )}
          </div>
        ) : (
          <p className="wd-qc-empty">
            {isFa ? 'مقایسه با جلسات گذشته' : 'Compare with past sessions'}
          </p>
        )}
      </div>

      {/* ── Card 2: Muscle Map ── */}
      <div
        className="wd-quick-highlight-card wd-card-muscles"
        onClick={() => setActiveTab('muscles')}
        role="button"
        tabIndex={0}
      >
        {/* Header row */}
        <div className="wd-qc-header">
          <span className="card-icon-squircle mini mint">
            <Icon name="activity" />
          </span>
          <span className="wd-qc-title">
            {isFa ? 'نقشه عضلات' : t('Muscle Load')}
          </span>
          <Icon name="chevronLeft" className="wd-qc-chev" style={{ fontSize: 12 }} />
        </div>

        {/* Muscle tags */}
        {topMuscleTags.length > 0 ? (
          <div className="wd-qc-tags">
            {topMuscleTags.map((m, i) => (
              <span key={m} className={`wd-qc-muscle-tag ${i === 0 ? 'primary' : ''}`}>
                {m}
              </span>
            ))}
          </div>
        ) : (
          <p className="wd-qc-empty">
            {isFa ? 'مشاهده نقشه کامل بدن' : 'View full body map'}
          </p>
        )}
      </div>

    </div>
  )
}
