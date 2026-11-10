import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const clockOf = ms => {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function FinishMetricsGrid({
  isFa, durationStr, volStr, doneSets, workSets, warmupSets, prCount, w,
  hasCardioOnly, hasBodyweightOnly, isMobility,
}) {
  // "Elapsed time" only repeated the number above it. The clock range is the part the duration
  // cannot tell, and it is what a user reads when comparing two sessions.
  const span = w.start && w.end && w.end > w.start
    ? (isFa ? `${clockOf(w.start)} تا ${clockOf(w.end)}` : `${clockOf(w.start)} – ${clockOf(w.end)}`)
    : null
  const volumeSub = w.vol > 0
    ? (isFa ? 'مجموع بار وزنه‌ها' : 'Total lifted')
    : hasCardioOnly
      ? (isFa ? 'جلسه هوازی بدون وزنه' : 'Cardio session')
      : hasBodyweightOnly
        ? (isFa ? 'مقاومت وزن بدن' : 'Body resistance')
        : isMobility
          ? (isFa ? 'دامنه حرکتی و گرم‌کردن' : 'Range of motion')
          : (isFa ? 'بدون بار ثبت‌شده' : 'No load logged')

  return (
    <div className="finish-metrics-grid">
      <div className="finish-metric-tile">
        <div className="finish-metric-top">
          <span className="card-icon-squircle mini blue finish-metric-squircle">
            <Icon name="clock" />
          </span>
          <span className="finish-metric-label">{t('Duration')}</span>
        </div>
        <div className="finish-metric-value">
          {isFa && durationStr !== '—' ? toPersianDigits(durationStr) : durationStr}
        </div>
        <div className="finish-metric-sub">
          {span ? (isFa ? toPersianDigits(span) : span) : (isFa ? 'ثبت مستقیم' : 'Direct log')}
        </div>
      </div>

      <div className="finish-metric-tile">
        <div className="finish-metric-top">
          <span className="card-icon-squircle mini mint finish-metric-squircle">
            <Icon name={hasCardioOnly ? 'figureRun' : hasBodyweightOnly ? 'person' : isMobility ? 'sparkles' : 'dumbbell'} />
          </span>
          <span className="finish-metric-label">
            {w.vol > 0 ? t('Volume') : hasCardioOnly ? t('Cardio') : hasBodyweightOnly ? (isFa ? 'نوع تمرین' : t('Type')) : isMobility ? (isFa ? 'نوع تمرین' : t('Type')) : t('Volume')}
          </span>
        </div>
        <div className="finish-metric-value">
          {w.vol > 0
            ? (isFa ? toPersianDigits(volStr) : volStr)
            : hasCardioOnly
              ? (isFa ? 'هوازی' : 'Cardio')
              : hasBodyweightOnly
                ? (isFa ? 'وزن بدن' : 'Bodyweight')
                : isMobility
                  ? (isFa ? 'موبیلیتی' : 'Mobility')
                  : '—'}
        </div>
        <div className="finish-metric-sub">{volumeSub}</div>
      </div>

      <div className="finish-metric-tile">
        <div className="finish-metric-top">
          <span className="card-icon-squircle mini purple finish-metric-squircle">
            <Icon name="layers" />
          </span>
          <span className="finish-metric-label">{t('Sets')}</span>
        </div>
        <div className="finish-metric-value">
          {doneSets > 0
            ? (isFa ? `${toPersianDigits(doneSets)} ست` : `${doneSets} sets`)
            : (isFa ? '۰ ست' : '0 sets')}
        </div>
        <div className="finish-metric-sub">
          {doneSets > 0
            ? (isFa
                ? `${toPersianDigits(workSets)} اصلی ${warmupSets > 0 ? `· ${toPersianDigits(warmupSets)} گرم‌کردن` : ''}`
                : `${workSets} work ${warmupSets > 0 ? `· ${warmupSets} warm` : ''}`)
            : (isFa ? 'ستی ثبت نشد' : 'No logged sets')}
        </div>
      </div>

      <div className={`finish-metric-tile ${prCount > 0 ? 'pr-active' : ''}`}>
        <div className="finish-metric-top">
          <span className={`card-icon-squircle mini ${prCount > 0 ? 'orange' : 'lavender'} finish-metric-squircle`}>
            <Icon name={prCount > 0 ? 'trophy' : 'dumbbell'} />
          </span>
          <span className="finish-metric-label">
            {prCount > 0 ? t('PRs') : (isFa ? 'حرکات' : t('Exercises'))}
          </span>
        </div>
        <div className="finish-metric-value">
          {prCount > 0
            ? (isFa ? `${toPersianDigits(prCount)} رکورد` : `${prCount} PRs`)
            : (isFa ? `${toPersianDigits(w.entries?.length || 0)} حرکت` : `${w.entries?.length || 0} exercises`)}
        </div>
        <div className="finish-metric-sub">
          {prCount > 0
            ? (isFa ? 'بهترین رکوردهای جدید' : 'All-time best')
            : (isFa ? 'حرکات این جلسه' : 'Completed movements')}
        </div>
      </div>
    </div>
  )
}
