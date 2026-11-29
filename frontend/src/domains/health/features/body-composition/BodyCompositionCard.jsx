import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import SmartScale3dSvg from '../../components/SmartScale3dSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

export default function BodyCompositionCard({
  weightKg = 78.4,
  bodyFatPercent = 14.8,
  bmi = 23.2,
  unit = 'kg',
  hasData = weightKg != null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && weightKg != null
  const displayWeight = isAvailable && unit === 'lb' ? Math.round(weightKg * 2.2046226218 * 10) / 10 : weightKg
  const unitLabel = isFa ? (unit === 'lb' ? 'پوند' : 'کیلوگرم') : unit

  const insightText = !isAvailable
    ? (isFa ? 'داده‌های وزن و ترکیب بدنی از طریق ترازوی هوشمند یا ثبت دستی دریافت می‌شوند' : 'Body composition syncs via smart scale or manual entry')
    : bodyFatPercent != null && bodyFatPercent <= 16
    ? (isFa ? 'چگالی عضلانی بالا و ترکیب بدنی ورزشکاری ایده‌آل' : 'Athletic body composition and lean muscle retention')
    : bodyFatPercent != null && bodyFatPercent <= 22
    ? (isFa ? 'ترکیب بدنی متناسب و متعادل در محدوده سلامت' : 'Balanced composition within healthy standard ranges')
    : (isFa ? 'پایش تراز کالری برای بهبود نسبت عضله به چربی' : 'Calorie tracking advised to optimize muscle-to-fat ratio')

  return (
    <div
      className="card mint"
      data-tone="mint"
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
          <CardIcon name="scale" tone="mint" size="md" />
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
              {isFa ? 'ترکیب بدنی و آنتروپومتری' : 'Body Composition & Weight'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa ? 'ترازوی هوشمند بیوامپدانس و درصد بافت‌های بدن' : 'Smart bioimpedance scale telemetry')
                : (isFa ? 'هنوز داده‌ای ثبت نشده است' : 'No body composition recorded')}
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
          title={isFa ? 'مشاهده جزئیات ترکیب بدنی' : 'View composition details'}
          aria-label={isFa ? 'مشاهده جزئیات ترکیب بدنی' : 'View composition details'}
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
              {isAvailable ? toPersianDigits(displayWeight) : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              {isAvailable ? unitLabel : ''}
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

        <SmartScale3dSvg bodyFat={isAvailable ? bodyFatPercent : null} size={86} />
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
            {isFa ? 'درصد چربی' : 'Body Fat'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: isAvailable && bodyFatPercent != null ? '#10B981' : 'var(--label-2)' }}>
            {isAvailable && bodyFatPercent != null ? `${toPersianDigits(bodyFatPercent)}٪` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'شاخص BMI' : 'BMI'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && bmi != null ? toPersianDigits(bmi) : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'تیپ ساختاری' : 'Category'}
          </span>
          <span style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
            {isAvailable ? (isFa ? 'ورزشکاری' : 'Athletic') : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
