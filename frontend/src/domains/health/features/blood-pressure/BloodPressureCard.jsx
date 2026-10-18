import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import VascularGauge3dSvg from '../../components/VascularGauge3dSvg.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function BloodPressureCard({
  systolic = 118,
  diastolic = 78,
  pulse = 68,
  status = 'optimal',
  hasData = (systolic != null && diastolic != null),
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && systolic != null && diastolic != null

  const statusConfig = {
    optimal: {
      label: isFa ? 'ایده‌آل و بهینه' : 'Optimal Blood Pressure',
      color: '#10B981',
      insight: isFa
        ? 'فشار خون ایده‌آل؛ الاستیسیته دیواره شریانی در وضعیت عالی'
        : 'Optimal blood pressure; healthy arterial elasticity'
    },
    normal: {
      label: isFa ? 'طبیعی و نرمال' : 'Normal',
      color: '#6366F1',
      insight: isFa
        ? 'فشار خون در دامنه نرمال فیزیولوژیک برای تمرین'
        : 'Blood pressure within normal physiological range'
    },
    elevated: {
      label: isFa ? 'ماقبل پرفشاری / پایش' : 'Elevated',
      color: '#F59E0B',
      insight: isFa
        ? 'فشار سیستولیک اندکی بالا؛ کنترل سدیم و هیدراتاسیون'
        : 'Elevated systolic reading; check sodium and hydration'
    },
  }[status] || {
    label: isFa ? 'نرمال' : 'Normal',
    color: '#6366F1',
    insight: isFa ? 'فشار خون در وضعیت طبیعی است.' : 'Blood pressure is normal.'
  }

  const insightText = !isAvailable
    ? (isFa ? 'داده‌های فشار خون با فشارسنج هوشمند یا ساعت با قابلیت سنسور اپتیکال ثبت می‌شوند' : 'Blood pressure recorded via smart cuff or optical wrist sensor')
    : statusConfig.insight

  return (
    <div
      className="card indigo"
      data-tone="indigo"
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
          <CardIcon name="activity" tone="indigo" size="md" />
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
              {isFa ? 'فشار خون و سلامت عروق' : 'Blood Pressure Telemetry'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa ? 'سنجش فشار شریانی سیستولیک و دیاستولیک' : 'Arterial systolic & diastolic vascular metrics')
                : (isFa ? 'هنوز داده‌ای ثبت نشده است' : 'No blood pressure recorded today')}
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
          title={isFa ? 'مشاهده جزئیات فشار خون' : 'View blood pressure details'}
          aria-label={isFa ? 'مشاهده جزئیات فشار خون' : 'View blood pressure details'}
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
              {isAvailable ? `${toPersianDigits(systolic)} / ${toPersianDigits(diastolic)}` : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              mmHg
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

        <VascularGauge3dSvg systolic={isAvailable ? systolic : null} diastolic={isAvailable ? diastolic : null} pulse={isAvailable ? pulse : null} label={isFa ? 'BPM نبض' : 'Pulse'} size={86} />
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
            {isFa ? 'سیستولیک' : 'Systolic'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: isAvailable ? '#6366F1' : 'var(--label-2)' }}>
            {isAvailable ? `${toPersianDigits(systolic)} mmHg` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'دیاستولیک' : 'Diastolic'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable ? `${toPersianDigits(diastolic)} mmHg` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'نبض همگام' : 'Pulse'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: isAvailable && pulse != null ? '#10B981' : 'var(--label-2)' }}>
            {isAvailable && pulse != null ? `${toPersianDigits(pulse)} BPM` : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
