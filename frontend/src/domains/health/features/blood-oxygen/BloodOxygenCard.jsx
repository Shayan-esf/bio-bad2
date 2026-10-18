import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import OxygenDroplet3dSvg from '../../components/OxygenDroplet3dSvg.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function BloodOxygenCard({
  spo2 = 98,
  minNightSpo2 = 95,
  status = 'optimal',
  hasData = spo2 != null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && spo2 != null

  const statusConfig = {
    optimal: {
      label: isFa ? 'اشباع بهینه و عالی' : 'Optimal Saturation',
      color: '#06B6D4',
      insight: isFa
        ? 'تهویه ریوی عالی و اکسیژن‌رسانی بهینه به بافت‌های عضلانی'
        : 'Optimal pulmonary ventilation and tissue oxygenation'
    },
    normal: {
      label: isFa ? 'نرمال و طبیعی' : 'Normal',
      color: '#10B981',
      insight: isFa
        ? 'سطح اشباع اکسیژن در محدوده طبیعی و پایدار'
        : 'Oxygen saturation stable within normal limits'
    },
    low: {
      label: isFa ? 'افت اشباع / توجه' : 'Low Saturation',
      color: '#F59E0B',
      insight: isFa
        ? 'کاهش نسبی سطح اکسیژن؛ بررسی کیفیت تهویه محیط خواب'
        : 'Mild desaturation noted; check room airflow'
    },
  }[status] || {
    label: isFa ? 'طبیعی' : 'Normal',
    color: '#06B6D4',
    insight: isFa ? 'سطح اکسیژن خون در وضعیت طبیعی است.' : 'Blood oxygen saturation is normal.'
  }

  const insightText = !isAvailable
    ? (isFa ? 'داده‌های اشباع اکسیژن خون (SpO2) از طریق سنسور نوری ساعت ثبت می‌شوند' : 'SpO2 saturation is recorded via wearable optical pulse oximeter')
    : statusConfig.insight

  return (
    <div
      className="card cyan"
      data-tone="cyan"
      onClick={onClick}
      style={{
        padding: '16px',
        marginBottom: 16,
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
          <CardIcon name="drop" tone="cyan" size="md" />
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
              {isFa ? 'سطح اکسیژن خون (SpO2)' : 'Blood Oxygen (SpO2)'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa
                    ? 'پایش تنفسی روزانه و درصد اشباع اکسیژن مویرگی در خواب'
                    : 'Peripheral capillary oxygen saturation & breathing quality')
                : (isFa ? 'هنوز داده‌ای ثبت نشده است' : 'No SpO2 recorded today')}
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
          title={isFa ? 'مشاهده جزئیات اکسیژن خون' : 'View SpO2 details'}
          aria-label={isFa ? 'مشاهده جزئیات اکسیژن خون' : 'View SpO2 details'}
        >
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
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
              {isAvailable ? toPersianDigits(spo2) : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              ٪ {isFa ? 'اشباع اکسیژن' : 'SpO2'}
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

        <OxygenDroplet3dSvg spo2={isAvailable ? (minNightSpo2 || spo2) : null} label={isFa ? 'کمینه شب' : 'Night Min'} size={86} />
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
            {isFa ? 'میانگین روز' : 'Average'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: isAvailable ? '#06B6D4' : 'var(--label-2)' }}>
            {isAvailable ? `${toPersianDigits(spo2)}٪` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'کمینه شبانه' : 'Night Min'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && minNightSpo2 != null ? `${toPersianDigits(minNightSpo2)}٪` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'ارزیابی ریوی' : 'Status'}
          </span>
          <span style={{ fontSize: 12, fontWeight: 800, color: isAvailable ? statusConfig.color : 'var(--label-2)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
            {isAvailable ? statusConfig.label : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
