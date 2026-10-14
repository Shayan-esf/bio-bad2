import { measurementEntryHasValues, toMeasurementDisplay } from '../../../../lib/history/measurements.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function BodyMeasurementsCard({ S, nav }) {
  const isFa = baseLang(getLang()) === 'fa'
  const list = (S?.measurements || []).filter(e => measurementEntryHasValues(e))
  const unit = S?.unit === 'lb' ? 'in' : 'cm'

  if (!list.length) {
    return (
      <div className="card card-sleep card-spec" {...tappable(() => nav('/measurements'))} style={{ cursor: 'pointer' }}>
        <div className="card-spec-header">
          <div className="card-spec-header-right">
            <span className="card-icon-squircle purple">
              <Icon name="ruler" />
            </span>
            <div>
              <h2 className="card-spec-title" style={{ margin: 0 }}>{isFa ? 'اندازه‌گیری ابعاد و ترکیب بدن' : t('Body measurements')}</h2>
              <div className="card-spec-sub">{isFa ? 'پایش تغییرات دور کمر، بازو، چربی و شاخص‌های آنتروپومتریک' : t('Waist, arms, body fat and anything else you measure, each with its own curve.')}</div>
            </div>
          </div>
          <button
            className="card-circle-open-btn"
            onClick={e => { e.stopPropagation(); nav('/measurements') }}
            aria-label={t('Open')}
            type="button"
          >
            <span className="sr-only">{t('Open')}</span>
            <Icon name="chevronRight" />
          </button>
        </div>

        <div className="card-spec-empty">
          <div className="card-spec-empty-icon purple">
            <Icon name="ruler" />
          </div>
          <div className="card-spec-empty-title">
            {isFa ? 'هنوز اندازه‌گیری ثبت نشده است' : t('No measurements logged')}
          </div>
          <div className="card-spec-empty-sub">
            {isFa ? 'برای ردیابی تغییرات ابعاد بدن و ترکیب بدنی، اولین بررسی خود را ثبت کنید.' : t('Log your circumference or body composition to track your physical progress.')}
          </div>
          <button
            type="button"
            className="card-spec-empty-btn"
            onClick={e => { e.stopPropagation(); nav('/measurements') }}
          >
            <Icon name="plus" />
            <span>{isFa ? 'ثبت اولین اندازه‌گیری' : t('Log measurements')}</span>
          </button>
        </div>
      </div>
    )
  }

  // Real data
  const latest = list[list.length - 1]
  const prev = list.length > 1 ? list[list.length - 2] : null

  // Metric values
  const waistCm = latest?.waist
  const waist = waistCm != null ? toMeasurementDisplay(waistCm, S.unit) : null
  const waistPrev = prev?.waist != null ? toMeasurementDisplay(prev.waist, S.unit) : null
  const waistDelta = waist != null && waistPrev != null ? Math.round((waist - waistPrev) * 10) / 10 : null

  const fat = latest?.bodyFat != null ? Math.round(latest.bodyFat * 10) / 10 : null
  const armCm = latest?.upperArmRight ?? latest?.upperArmLeft
  const arm = armCm != null ? toMeasurementDisplay(armCm, S.unit) : null

  // Real sparkline points for waist (or body fat)
  const sparkPoints = list
    .map(e => ({
      d: e.d,
      v: e.waist != null ? toMeasurementDisplay(e.waist, S.unit) : (e.bodyFat != null ? e.bodyFat : null),
    }))
    .filter(p => p.v != null)
    .slice(-7)

  const hasSpark = sparkPoints.length >= 2
  let polylinePts = ''
  if (hasSpark) {
    const vals = sparkPoints.map(p => p.v)
    const minV = Math.min(...vals)
    const maxV = Math.max(...vals)
    const range = maxV - minV || 1
    const plotMin = minV - range * 0.15
    const plotMax = maxV + range * 0.15
    const plotRange = plotMax - plotMin
    polylinePts = sparkPoints.map((pt, i) => {
      const x = 20 + (i / (sparkPoints.length - 1)) * 260
      const y = 60 - ((pt.v - plotMin) / plotRange) * 45
      return `${x},${y}`
    }).join(' ')
  }

  return (
    <div className="card card-sleep card-spec" {...tappable(() => nav('/measurements'))} style={{ cursor: 'pointer' }}>
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle purple">
            <Icon name="ruler" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>{isFa ? 'اندازه‌گیری ابعاد و ترکیب بدن' : t('Body measurements')}</h2>
            <div className="card-spec-sub">{isFa ? 'پایش تغییرات دور کمر، بازو، چربی و شاخص‌های آنتروپومتریک' : t('Waist, arms, body fat and anything else you measure, each with its own curve.')}</div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav('/measurements') }}
          aria-label={t('Open')}
          type="button"
        >
          <span className="sr-only">{t('Open')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val" style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
          <span style={{ fontSize: 14, color: 'var(--label-2)', fontWeight: 600 }}>
            {waist != null ? (isFa ? 'دور کمر:' : `${t('Waist')}:`) : (fat != null ? (isFa ? 'چربی بدن:' : `${t('Body fat')}:`) : (isFa ? 'آخرین ثبت:' : `${t('Latest')}:`))}
          </span>
          <span className="card-spec-num" style={{ fontSize: 24, fontWeight: 800 }}>
            {waist != null ? (isFa ? toPersianDigits(waist) : waist) : (fat != null ? (isFa ? toPersianDigits(fat) : fat) : '–')}
          </span>
          <span className="card-spec-unit" style={{ fontSize: 13, color: 'var(--label-3)' }}>
            {waist != null ? unit : (fat != null ? '%' : '')}
          </span>
        </div>
        {waistDelta != null && (
          <div className={`card-spec-badge ${waistDelta <= 0 ? 'good' : 'purple'}`}>
            <span className="card-spec-dot" />
            <span>
              {waistDelta > 0 ? '+' : ''}{isFa ? toPersianDigits(waistDelta) : waistDelta} {unit}
            </span>
          </div>
        )}
      </div>

      <div className="card-spec-metric-desc">
        {isFa ? `${toPersianDigits(list.length)} تاریخ ثبت‌شده در تاریخچه` : `${list.length} check-ins recorded`}
      </div>

      {hasSpark && (
        <div className="card-spec-chart card-measure-chart">
          <svg viewBox="0 0 300 75" className="measure-sparkline-svg">
            <line x1="15" y1="36" x2="285" y2="36" stroke="currentColor" strokeDasharray="4 4" className="measure-spark-guide" />
            <polyline points={polylinePts} fill="none" stroke="var(--purple)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {sparkPoints.map((pt, i) => {
              const vals = sparkPoints.map(p => p.v)
              const minV = Math.min(...vals), maxV = Math.max(...vals)
              const range = maxV - minV || 1
              const plotMin = minV - range * 0.15
              const plotMax = maxV + range * 0.15
              const x = 20 + (i / (sparkPoints.length - 1)) * 260
              const y = 60 - ((pt.v - plotMin) / (plotMax - plotMin)) * 45
              const isLatest = i === sparkPoints.length - 1
              return (
                <circle key={i} cx={x} cy={y} r={isLatest ? 4.5 : 3} fill={isLatest ? 'var(--purple)' : 'var(--surface)'} stroke="var(--purple)" strokeWidth="2" />
              )
            })}
          </svg>
        </div>
      )}

      <div className="measure-mini-tiles" style={{ marginTop: hasSpark ? 0 : 8 }}>
        <div className="measure-mini-tile">
          <span className="measure-mini-lbl">{isFa ? 'دور کمر' : t('Waist')}</span>
          <span className="measure-mini-val" style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2 }}>
            <span>{waist != null ? (isFa ? toPersianDigits(waist) : waist) : '–'}</span>
            {waist != null && <span style={{ fontSize: 10, color: 'var(--label-3)' }}>{unit}</span>}
          </span>
        </div>
        <div className="measure-mini-tile">
          <span className="measure-mini-lbl">{isFa ? 'دور بازو' : t('Arms')}</span>
          <span className="measure-mini-val" style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2 }}>
            <span>{arm != null ? (isFa ? toPersianDigits(arm) : arm) : '–'}</span>
            {arm != null && <span style={{ fontSize: 10, color: 'var(--label-3)' }}>{unit}</span>}
          </span>
        </div>
        <div className="measure-mini-tile">
          <span className="measure-mini-lbl">{isFa ? 'درصد چربی' : t('Body fat')}</span>
          <span className="measure-mini-val" style={{ display: 'inline-flex', alignItems: 'baseline', gap: 2 }}>
            <span>{fat != null ? (isFa ? toPersianDigits(fat) : fat) : '–'}</span>
            {fat != null && <span style={{ fontSize: 10, color: 'var(--label-3)' }}>%</span>}
          </span>
        </div>
      </div>

      {/* Action awareness bar */}
      <div className="flex items-center justify-between gap-2 pt-1" onClick={e => e.stopPropagation()}>
        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => nav('/measurements')}
        >
          <Icon name="plus" style={{ fontSize: 13 }} />
          <span>{isFa ? 'ثبت اندازه‌گیری' : t('Log')}</span>
        </button>

        <button
          type="button"
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-semibold text-[var(--label-1)] transition-colors border border-[var(--sep)]"
          onClick={() => nav('/measurements')}
        >
          <Icon name="ruler" style={{ fontSize: 13 }} />
          <span>{isFa ? 'نمودار تفکیکی اندام‌ها' : t('Body curves')}</span>
        </button>
      </div>

      {/* Bottom AI Biometrics Coaching Insight */}
      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
          {isFa
            ? 'اندازه‌گیری دور کمر، ران و بازوها تغییرات هایپرتروفی عضلانی و چربی‌سوزی را مستقل از نوسانات ترازوی وزن آشکار می‌سازد.'
            : t('Circumference measurements track fat loss and muscle hypertrophy independently of scale weight shifts.')}
        </span>
      </div>
    </div>
  )
}
