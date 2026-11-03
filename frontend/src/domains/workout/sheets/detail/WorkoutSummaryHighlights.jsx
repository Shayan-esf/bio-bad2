import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WorkoutSummaryHighlights({ setActiveTab, isFa, progStats, topMuscleTags }) {
  return (
    <div className="wd-quick-cards-grid">
      <div className="wd-quick-highlight-card" onClick={() => setActiveTab('progression')} role="button" tabIndex={0}>
        <div className="row between" style={{ alignItems: 'center' }}>
          <div className="row" style={{ gap: 8, alignItems: 'center' }}>
            <span className="card-icon-squircle mini blue">
              <Icon name="chartLine" />
            </span>
            <span style={{ fontWeight: 700, fontSize: 13.5 }}>
              {isFa ? 'پیشرفت و اضافه بار' : t('Progression')}
            </span>
          </div>
          <Icon name="chevronRight" className="chev" style={{ fontSize: 13 }} />
        </div>
        <div className="dim small" style={{ fontSize: 12 }}>
          {progStats.weightUp > 0 || progStats.repsUp > 0 || progStats.prs > 0
            ? (isFa ? 'ثبت بهبود وزنه و تکرارها در مقایسه با گذشته' : 'Progressive overload achievements recorded')
            : (isFa ? 'مشاهده مقایسه با جلسات گذشته' : 'Compare with previous workouts')}
        </div>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
          {progStats.weightUp > 0 && (
            <span className="wd-delta-badge green" style={{ fontSize: 10.5, padding: '2px 8px' }}>
              <Icon name="arrowUp" style={{ fontSize: 10 }} />
              {isFa ? `${toPersianDigits(progStats.weightUp)} وزنه بیشتر` : `${progStats.weightUp} heavier`}
            </span>
          )}
          {progStats.repsUp > 0 && (
            <span className="wd-delta-badge blue" style={{ fontSize: 10.5, padding: '2px 8px' }}>
              <Icon name="bolt" style={{ fontSize: 10 }} />
              {isFa ? `${toPersianDigits(progStats.repsUp)} تکرار بیشتر` : `${progStats.repsUp} more reps`}
            </span>
          )}
          {progStats.prs > 0 && (
            <span className="wd-delta-badge gold" style={{ fontSize: 10.5, padding: '2px 8px' }}>
              <Icon name="trophy" style={{ fontSize: 10 }} />
              {isFa ? `${toPersianDigits(progStats.prs)} رکورد` : `${progStats.prs} PRs`}
            </span>
          )}
        </div>
      </div>

      <div className="wd-quick-highlight-card" onClick={() => setActiveTab('muscles')} role="button" tabIndex={0}>
        <div className="row between" style={{ alignItems: 'center' }}>
          <div className="row" style={{ gap: 8, alignItems: 'center' }}>
            <span className="card-icon-squircle mini mint">
              <Icon name="activity" />
            </span>
            <span style={{ fontWeight: 700, fontSize: 13.5 }}>
              {isFa ? 'نقشه عضلات درگیر' : t('Muscle Load')}
            </span>
          </div>
          <Icon name="chevronRight" className="chev" style={{ fontSize: 13 }} />
        </div>
        <div className="dim small" style={{ fontSize: 12 }}>
          {topMuscleTags.length > 0
            ? (isFa ? `تمرکز اصلی روی ${topMuscleTags.join('، ')}` : `Focused on ${topMuscleTags.join(', ')}`)
            : (isFa ? 'مشاهده نقشه کامل بدن' : 'View full body map')}
        </div>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
          {topMuscleTags.map(m => (
            <span key={m} className="tag nocap" style={{ fontSize: 10.5, padding: '2px 8px' }}>
              {m}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
