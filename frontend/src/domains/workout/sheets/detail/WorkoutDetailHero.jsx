import Icon from '@shared/ui/Icon.jsx'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'

export function WorkoutDetailHero({ w, st, dur, totalSets, routineGlyph, isFa, qualityEval }) {
  return (
    <div className="card card-activity wd-hero-card" style={{ marginBottom: 4 }}>
      <div className="row between wd-hero-top" style={{ alignItems: 'flex-start', marginBottom: 14 }}>
        <div className="row" style={{ gap: 12, alignItems: 'center', minWidth: 0 }}>
          <span className="card-icon-squircle blue wd-hero-squircle">
            <Icon name={routineGlyph || 'dumbbell'} />
          </span>
          <div style={{ minWidth: 0 }}>
            <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: '-.02em', lineHeight: 1.25 }}>{w.name}</h3>
            <div className="dim small" style={{ marginTop: 3, fontSize: 13, color: 'var(--label-2)' }}>
              {[fmtDate(w.d, true), ...(w.bw ? [fmtNum(w.bw) + ' ' + st.unit] : [])].join(' · ')}
            </div>
          </div>
        </div>
        {w.prs && w.prs.length > 0 && (
          <span className="pr wd-pr-badge" style={{ flexShrink: 0, padding: '4px 10px', borderRadius: 9999 }}>
            <Icon name="trophy" />{w.prs.length} PR
          </span>
        )}
      </div>

      {/* 4 Metric Tiles: Duration, Volume, Sets, Quality/Score */}
      <div className="wd-stat-tiles-grid">
        <div className="wd-stat-tile">
          <div className="wd-tile-lbl row" style={{ gap: 5, alignItems: 'center' }}>
            <Icon name="stopwatch" style={{ fontSize: 13, color: 'var(--blue)' }} />
            <span>{t('Duration')}</span>
          </div>
          <div className="wd-tile-val">{dur || '—'}</div>
        </div>

        <div className="wd-stat-tile">
          <div className="wd-tile-lbl row" style={{ gap: 5, alignItems: 'center' }}>
            <Icon name="dumbbell" style={{ fontSize: 13, color: 'var(--acc)' }} />
            <span>{t('Volume')}</span>
          </div>
          <div className="wd-tile-val">{fmtNum(w.vol)} <span className="wd-tile-unit">{st.unit}</span></div>
        </div>

        <div className="wd-stat-tile">
          <div className="wd-tile-lbl row" style={{ gap: 5, alignItems: 'center' }}>
            <Icon name="check" style={{ fontSize: 13, color: 'var(--green)' }} />
            <span>{t('Sets')}</span>
          </div>
          <div className="wd-tile-val">{totalSets}</div>
        </div>

        <div className="wd-stat-tile wd-stat-score-tile">
          <div className="wd-tile-lbl row" style={{ gap: 5, alignItems: 'center' }}>
            <Icon name="sparkles" style={{ fontSize: 13, color: '#f59e0b' }} />
            <span>{isFa ? 'امتیاز و کیفیت' : t('Score')}</span>
          </div>
          <div className="wd-tile-val wd-score-tile-val">
            <span>{qualityEval.scoreFormatted}</span>
            <span className="wd-tile-sub-score">/۱۰</span>
          </div>
        </div>
      </div>
    </div>
  )
}
