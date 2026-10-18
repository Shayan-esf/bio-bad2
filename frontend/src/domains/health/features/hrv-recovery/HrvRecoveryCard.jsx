import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import HrvSinus3dSvg from '../../components/HrvSinus3dSvg.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function HrvRecoveryCard({
  hrvMs = 64,
  baselineMs = 58,
  readinessScore = 84,
  status = 'optimal',
  hasData = hrvMs != null,
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && hrvMs != null
  const diff = isAvailable && baselineMs != null ? (hrvMs - baselineMs) : null
  const isAbove = diff != null ? diff >= 0 : true

  const statusConfig = {
    optimal: {
      label: isFa ? 'ریکاوری عالی' : 'Optimal Readiness',
      color: '#10B981',
      insight: isFa
        ? 'برتری سیستم پاراسمپاتیک؛ آمادگی کامل برای تمرین پرفشار'
        : 'High parasympathetic tone; ready for heavy strain'
    },
    balanced: {
      label: isFa ? 'متعادل و پایدار' : 'Balanced',
      color: '#8B5CF6',
      insight: isFa
        ? 'سیستم عصبی خودکار در تعادل پایدار برای تمرین استاندارد'
        : 'Autonomic balance optimal for standard training'
    },
    strained: {
      label: isFa ? 'تنش عصبی / خستگی' : 'Sympathetic Strain',
      color: '#EF4444',
      insight: isFa
        ? 'تنش سمپاتیک بالا؛ پیشنهاد ریکاوری فعال یا تمرین سبک'
        : 'Elevated sympathetic tone; active recovery recommended'
    },
  }[status] || {
    label: isFa ? 'متعادل' : 'Balanced',
    color: '#8B5CF6',
    insight: isFa ? 'سیستم عصبی در وضعیت تعادل قرار دارد.' : 'Autonomic nervous system is in balance.'
  }

  const insightText = !isAvailable
    ? (isFa ? 'داده‌های تغییرپذیری ضربان (HRV) در طول خواب عمیق شبانه ثبت می‌شوند' : 'HRV telemetry recorded during deep sleep')
    : statusConfig.insight

  return (
    <div
      className="card purple"
      data-tone="purple"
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
          <CardIcon name="heart" tone="purple" size="md" />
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
              {isFa ? 'تغییرپذیری ضربان قلب (HRV)' : 'Heart Rate Variability'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable
                ? (isFa ? 'شاخص RMSSD و توازن سیستم عصبی خودکار (CNS)' : 'RMSSD index & Autonomic nervous balance')
                : (isFa ? 'هنوز داده‌ای ثبت نشده است' : 'No HRV recorded today')}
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
          title={isFa ? 'مشاهده جزئیات ریکاوری عصبی' : 'View HRV details'}
          aria-label={isFa ? 'مشاهده جزئیات ریکاوری عصبی' : 'View HRV details'}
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
              {isAvailable ? toPersianDigits(hrvMs) : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              ms (RMSSD)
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

        <HrvSinus3dSvg score={isAvailable ? readinessScore : null} hrvMs={isAvailable ? hrvMs : null} label={isFa ? 'ریکاوری' : 'Recovery'} status={status} size={86} />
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
            {isFa ? 'خط پایه فردی' : 'Baseline'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && baselineMs != null ? `${toPersianDigits(baselineMs)} ms` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'انحراف روزانه' : 'Daily Delta'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: isAvailable && diff != null ? (isAbove ? '#10B981' : '#EF4444') : 'var(--label-2)' }}>
            {isAvailable && diff != null ? `${isAbove ? '+' : ''}${toPersianDigits(diff)} ms` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'وضعیت CNS' : 'CNS State'}
          </span>
          <span style={{ fontSize: 12, fontWeight: 800, color: isAvailable ? statusConfig.color : 'var(--label-2)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
            {isAvailable ? statusConfig.label : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
