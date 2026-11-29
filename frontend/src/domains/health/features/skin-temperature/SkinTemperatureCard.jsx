import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import ThermalCapsule3dSvg from '../../components/ThermalCapsule3dSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

export default function SkinTemperatureCard({
  deltaCelsius = 0.2,
  baselineCelsius = 36.6,
  status = 'stable',
  hasData = deltaCelsius != null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && deltaCelsius != null
  const isElevated = isAvailable && deltaCelsius > 0.5
  const isDrop = isAvailable && deltaCelsius < -0.5
  const sign = isAvailable && deltaCelsius > 0 ? '+' : ''
  const nightTemp = isAvailable && baselineCelsius != null ? baselineCelsius + deltaCelsius : null

  const statusConfig = isElevated
    ? {
        label: isFa ? 'افزایش دما / التهاب' : 'Elevated Temp',
        color: '#F59E0B',
        insight: isFa
          ? 'افزایش دمای شبانه؛ احتمال التهاب عضلانی یا فشار تمرینی'
          : 'Elevated skin temp; potential muscular strain'
      }
    : isDrop
    ? {
        label: isFa ? 'کاهش دما نسبت به پایه' : 'Lower Than Baseline',
        color: '#0284C7',
        insight: isFa
          ? 'راندمان مناسب خنک‌سازی فیزیولوژیک در فاز عمیق خواب'
          : 'Effective circadian cooling during deep sleep'
      }
    : {
        label: isFa ? 'پایدار و نرمال' : 'Stable & Normal',
        color: '#10B981',
        insight: isFa
          ? 'دمای پوست در محدوده پایدار بدون تنش التهابی'
          : 'Skin temperature stable within healthy baseline'
      }

  const insightText = !isAvailable
    ? (isFa ? 'داده‌های دمای پوست حین خواب شبانه و ریکاوری توسط سنسور حرارتی ساعت ثبت می‌شوند' : 'Nightly wrist skin temperature telemetry recorded during sleep')
    : statusConfig.insight

  return (
    <div
      className="card peach"
      data-tone="peach"
      onClick={onClick}
      style={{
        padding: '16px',
        position: 'relative',
        overflow: 'hidden',
        cursor: 'pointer',
      }}
    >
      {/* 1. Header Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
          <CardIcon name="thermometer" tone="peach" size="md" />
          <div style={{ minWidth: 0 }}>
            <h3
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 800,
                color: 'var(--label)',
                letterSpacing: '-0.02em',
              }}
            >
              {isFa ? 'دمای شبانه پوست' : 'Nightly Skin Temperature'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa
                    ? 'انحراف دمای مچ دست نسبت به خط پایه فیزیولوژیک خواب'
                    : 'Wrist skin temperature deviation from circadian baseline')
                : (isFa ? 'هنوز داده‌ای ثبت نشده است' : 'No skin temperature recorded')}
            </div>
          </div>
        </div>

        {/* Standard Icon Details Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            if (onClick) onClick()
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات دمای پوست' : 'View temperature details'}
          aria-label={isFa ? 'مشاهده جزئیات دمای پوست' : 'View temperature details'}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Primary Metric & Health Insight Row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          margin: '4px 0 14px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: 28,
                fontWeight: 900,
                color: 'var(--label)',
                letterSpacing: '-0.03em',
                lineHeight: 1.1,
              }}
            >
              {isAvailable ? `${sign}${toPersianDigits(deltaCelsius.toFixed(1))}` : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              °C {isFa ? 'انحراف نسبت به پایه' : 'vs baseline'}
            </span>
          </div>

          <div
            style={{
              marginTop: 6,
              fontSize: 12.5,
              fontWeight: 500,
              color: 'var(--label-2)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {insightText}
          </div>
        </div>

        <ThermalCapsule3dSvg delta={isAvailable ? deltaCelsius : null} tempCelsius={isAvailable ? nightTemp : null} label={isFa ? 'دمای شب' : 'Night temp'} size={86} />
      </div>

      {/* 3. Sub-metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
        }}
      >
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'دمای پایه خواب' : 'Baseline'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {baselineCelsius != null ? `${toPersianDigits(baselineCelsius)}°C` : '—'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'انحراف شبانه' : 'Daily Delta'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: isAvailable ? statusConfig.color : 'var(--label-2)' }}>
            {isAvailable ? `${sign}${toPersianDigits(deltaCelsius.toFixed(1))}°C` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'پایداری حرارتی' : 'Thermal State'}
          </span>
          <span style={{ fontSize: 12, fontWeight: 800, color: isAvailable ? statusConfig.color : 'var(--label-2)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
            {isAvailable ? statusConfig.label : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
