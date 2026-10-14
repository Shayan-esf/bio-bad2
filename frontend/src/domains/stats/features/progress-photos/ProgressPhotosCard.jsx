import { useMemo } from 'react'
import { workoutMediaOf } from '../../../../lib/media/media-refs.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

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
    <div className="card card-energy card-spec" {...tappable(() => nav('/progress-photos'))} style={{ cursor: 'pointer' }}>
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle peach">
            <Icon name="camera" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>{isFa ? 'تصاویر پیشرفت بدنی' : t('Progress photos')}</h2>
            <div className="card-spec-sub">{isFa ? 'اسلایدر قبل/بعد و آرشیو تغییرات فیگور' : t('Every photo you kept with a workout, lined up by date.')}</div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav('/progress-photos') }}
          aria-label={t('Open')}
          type="button"
        >
          <span className="sr-only">{t('Open')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val">
          {count > 0 ? (isFa ? `${toPersianDigits(count)} عکس` : `${count} photos`) : (isFa ? 'ثبت تصاویر' : t('No photos'))}
        </div>
        <div className="card-spec-badge orange">
          <span className="card-spec-dot" />
          {count >= 2 ? (isFa ? 'آماده مقایسه' : t('Ready')) : (isFa ? 'روند تغییرات' : t('Timeline'))}
        </div>
      </div>
      <div className="card-spec-metric-desc">
        {isFa ? 'مقایسه مستقیم عکس‌های قبل و بعد با اسلایدر کشویی' : t('Every photo you kept with a workout, lined up by date. Plus a before/after slider.')}
      </div>

      <div className="card-spec-chart card-photos-chart">
        <div className="photos-comparison-preview" onClick={() => nav('/progress-photos')} role="button" tabIndex={0}>
          <div className="photo-preview-half before">
            <div className="photo-preview-tag">{isFa ? 'شروع (قبل)' : 'Before'}</div>
            <div className="photo-silhouette-icon">
              <Icon name="person" />
            </div>
            <span className="photo-preview-sub">{isFa ? 'فرم اولیه' : 'Start'}</span>
          </div>
          <div className="photo-preview-divider">
            <span className="photo-preview-divider-badge">VS</span>
          </div>
          <div className="photo-preview-half after">
            <div className="photo-preview-tag active">{isFa ? 'اکنون (بعد)' : 'After'}</div>
            <div className="photo-silhouette-icon active">
              <Icon name="person" />
            </div>
            <span className="photo-preview-sub active">{isFa ? 'تغییر فرم و تفکیک' : 'Current'}</span>
          </div>
        </div>
      </div>

      {/* Action awareness bar */}
      <div className="flex items-center justify-between gap-2 pt-1" onClick={e => e.stopPropagation()}>
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => nav('/progress-photos')}
        >
          <Icon name="camera" style={{ fontSize: 13 }} />
          <span>{isFa ? 'گالری و اسلایدر قبل/بعد' : t('Photo comparison')}</span>
        </button>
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
