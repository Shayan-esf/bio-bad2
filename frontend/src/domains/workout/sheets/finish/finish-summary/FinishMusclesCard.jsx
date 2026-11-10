import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'

/* Muscles Engaged / Trained Card with Highlighted Muscle Tags */
export function FinishMusclesCard({ isFa, loadMap, topMuscles, st }) {
  return (
    <div className="finish-card finish-muscles-card">
      <div className="finish-card-header">
        <span className="card-icon-squircle mini mint">
          <Icon name="activity" />
        </span>
        <div className="finish-card-header-text">
          <div className="finish-card-title">{t('What you just trained')}</div>
          <div className="finish-card-sub">
            {isFa ? 'توزیع فشار تمرینی روی عضلات بدن' : 'Muscle load and stimulation'}
          </div>
        </div>
      </div>
      {/* The named muscles read first; the map is the proof underneath them, not the headline. */}
      {topMuscles.length > 0 ? (
        <div className="finish-top-muscles-chips">
          <span className="finish-top-muscles-title">{isFa ? 'عضلات اصلی درگیر:' : 'Primary muscles:'}</span>
          <div className="finish-muscles-tags-row">
            {topMuscles.map(m => (
              <span key={m} className="finish-muscle-tag">{m}</span>
            ))}
          </div>
        </div>
      ) : (
        <div className="dim small text-center" style={{ textAlign: 'center', padding: '4px 0' }}>
          {isFa ? 'تحریک سبک بدون ثبت فشار مستقیم وزنه' : 'Light stimulation session'}
        </div>
      )}
      <div className="finish-bodymap-box">
        <BodyMap load={loadMap} body={st.body} />
      </div>
    </div>
  )
}
