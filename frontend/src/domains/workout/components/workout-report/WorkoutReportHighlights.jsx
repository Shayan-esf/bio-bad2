import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WorkoutReportHighlights({ setActiveTab, isFa, weightUp, repsUp, prs, topMuscleTags }) {
  const hasGains = weightUp > 0 || repsUp > 0 || prs > 0
  const navIcon = isFa ? 'chevronLeft' : 'chevronRight'

  return (
    <div className="wd-quick-cards-grid">

      {/* ── Card 1: Progression ── */}
      <button
        type="button"
        className="wd-quick-highlight-card wd-card-progression"
        onClick={() => setActiveTab('progression')}
      >
        <div className="wd-qc-header">
          <div className="wd-qc-title-group">
            <CardIcon name="chartLine" tone="blue" size="sm" />
            <span className="wd-qc-title">
              {isFa ? 'پیشرفت و اضافه بار' : t('Progression')}
            </span>
          </div>
          <span className="wd-qc-nav" aria-hidden="true">
            <Icon name={navIcon} className="wd-qc-chev" />
          </span>
        </div>

        {hasGains ? (
          <div className="wd-qc-stat-row">
            {prs > 0 && (
              <div className="wd-qc-stat is-gold">
                <span className="wd-qc-stat-val gold">{isFa ? toPersianDigits(prs) : prs}</span>
                <span className="wd-qc-stat-lbl">{isFa ? 'رکورد' : 'PRs'}</span>
              </div>
            )}
            {weightUp > 0 && (
              <div className="wd-qc-stat is-green">
                <span className="wd-qc-stat-val green">{isFa ? toPersianDigits(weightUp) : weightUp}</span>
                <span className="wd-qc-stat-lbl">{isFa ? 'وزنه بیشتر' : 'heavier'}</span>
              </div>
            )}
            {repsUp > 0 && (
              <div className="wd-qc-stat is-blue">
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
      </button>

      {/* ── Card 2: Muscle Map ── */}
      <button
        type="button"
        className="wd-quick-highlight-card wd-card-muscles"
        onClick={() => setActiveTab('muscles')}
      >
        <div className="wd-qc-header">
          <div className="wd-qc-title-group">
            <CardIcon name="activity" tone="mint" size="sm" />
            <span className="wd-qc-title">
              {isFa ? 'نقشه عضلات' : t('Muscle Load')}
            </span>
          </div>
          <span className="wd-qc-nav" aria-hidden="true">
            <Icon name={navIcon} className="wd-qc-chev" />
          </span>
        </div>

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
      </button>

    </div>
  )
}
