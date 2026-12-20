import { CardHeader } from '@shared/ui'
import { useMemo } from 'react'
import { workoutMediaOf } from '../../../media/lib/media-refs.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ProgressPhotosCard({ S, nav }) {
  const isFa = baseLang(getLang()) === 'fa'
  const count = useMemo(() => {
    let c = 0
    for (const w of S?.workouts || []) {
      for (const m of workoutMediaOf(w)) {
        if (m.kind !== 'video') c++
      }
    }
    return c
  }, [S?.workouts])

  return (
    <div className="card card-energy card-spec overflow-hidden" {...tappable(() => nav('/progress-photos'))} style={{ cursor: 'pointer' }}>
      <CardHeader
        title={t("Progress photos")}
        subtitle={t("Before & after timeline")}
        icon="camera"
        tone="peach"
        openLabel={t('Open')}
        onOpen={() => nav('/progress-photos')}
      />

      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val">
          {count > 0 ? (isFa ? `${toPersianDigits(count)} عکس` : `${count} photos`) : (t("No photos"))}
        </div>
        <div className="card-spec-badge orange">
          <span className="card-spec-dot" />
          {count >= 2 ? (t("Ready")) : (t("Timeline"))}
        </div>
      </div>
      <div className="card-spec-metric-desc">
        {t("Every photo you kept with a workout, lined up by date. Plus a before/after slider.")}
      </div>

      <div className="card-spec-chart card-photos-chart">
        <div className="photos-comparison-preview" onClick={() => nav('/progress-photos')} role="button" tabIndex={0}>
          <div className="photo-preview-half before">
            <div className="photo-preview-tag">{t("Before")}</div>
            <div className="photo-silhouette-icon">
              <Icon name="person" />
            </div>
            <span className="photo-preview-sub">{t("Start")}</span>
          </div>
          <div className="photo-preview-divider">
            <span className="photo-preview-divider-badge">VS</span>
          </div>
          <div className="photo-preview-half after">
            <div className="photo-preview-tag active">{t("After")}</div>
            <div className="photo-silhouette-icon active">
              <Icon name="person" />
            </div>
            <span className="photo-preview-sub active">{t("Current")}</span>
          </div>
        </div>
      </div>

      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
          {isFa
            ? 'ثبت عکس هر ۲ الی ۴ هفته یک‌بار در شرایط نوری یکسان، بهترین راه سنجش عینی کاهش چربی و رشد عضلانی است.'
            : t('Take photos every 2-4 weeks under consistent lighting for objective progress tracking.')}
        </span>
      </div>
    </div>
  )
}
