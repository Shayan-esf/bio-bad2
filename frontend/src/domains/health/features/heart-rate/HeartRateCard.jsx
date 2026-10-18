import CardIcon from '../../../../components/ui/CardIcon.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import HeartPulse3dSvg from '../../components/HeartPulse3dSvg.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'

export default function HeartRateCard({
  currentBpm = 72,
  restingBpm = 58,
  minBpm = 52,
  maxBpm = 148,
  status = 'resting',
  hasData = (restingBpm != null || currentBpm != null),
  onClick
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && (restingBpm != null || currentBpm != null)

  const zoneConfig = {
    resting: { label: isFa ? 'استراحت بهینه' : 'Optimal Resting', tone: '#10B981' },
    warmup: { label: isFa ? 'گرم‌کردن' : 'Warm-up', tone: '#06B6D4' },
    fatBurn: { label: isFa ? 'چربی‌سوزی' : 'Fat Burn', tone: '#F59E0B' },
    cardio: { label: isFa ? 'هوازی و استقامت' : 'Cardio', tone: '#F97316' },
    peak: { label: isFa ? 'اوج توان و بیشینه' : 'Peak Zone', tone: '#EF4444' },
  }[status] || { label: isFa ? 'نرمال' : 'Normal', tone: '#10B981' }

  const insightText = !isAvailable
    ? (isFa ? 'داده‌های ضربان قلب و نبض پس از همگام‌سازی سنسور ساعت ثبت می‌شوند' : 'Heart telemetry will appear once wearable syncs')
    : restingBpm != null && restingBpm <= 60
    ? (isFa ? 'ضربان استراحت بهینه؛ کارایی قلبی-عروقی عالی' : 'Optimal resting rate; high cardio efficiency')
    : restingBpm != null && restingBpm <= 75
    ? (isFa ? 'ضربان استراحت پایدار در محدوده نرمال فیزیولوژیک' : 'Steady resting rate within normal baseline')
    : (isFa ? 'ضربان استراحت کمی بالاتر از خط پایه' : 'Slightly elevated resting pulse')

  const displayMainBpm = isAvailable
    ? (restingBpm != null ? restingBpm : currentBpm)
    : null

  return (
    <div
      className="card pink"
      data-tone="pink"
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
          <CardIcon name="heart" tone="pink" size="md" />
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
              {isFa ? 'ضربان قلب و سلامت عروق' : 'Heart Rate & Cardio Vitals'}
            </h3>
            <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
              {isAvailable && currentBpm != null
                ? (isFa ? `نبض لحظه‌ای: ${toPersianDigits(currentBpm)} BPM · پایش ۲۴ ساعته` : `Live pulse: ${currentBpm} BPM · 24h Telemetry`)
                : (isFa ? 'هنوز ضربانی ثبت نشده است' : 'No heart rate recorded today')}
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
          title={isFa ? 'مشاهده جزئیات ضربان قلب' : 'View heart rate details'}
          aria-label={isFa ? 'مشاهده جزئیات ضربان قلب' : 'View heart rate details'}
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
              {isAvailable && displayMainBpm != null ? toPersianDigits(displayMainBpm) : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              BPM {isFa ? 'نبض استراحت' : 'Resting'}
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

        <HeartPulse3dSvg bpm={isAvailable ? (currentBpm || restingBpm || 0) : 0} label={isFa ? 'زنده' : 'Live'} size={86} />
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
            {isFa ? 'ضربان فعلی' : 'Current'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: isAvailable && currentBpm != null ? '#F43F5E' : 'var(--label-2)' }}>
            {isAvailable && currentBpm != null ? `${toPersianDigits(currentBpm)} BPM` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'دامنه امروز' : 'Range'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {isAvailable && minBpm != null && maxBpm != null ? `${toPersianDigits(minBpm)} - ${toPersianDigits(maxBpm)}` : '--'}
          </span>
        </div>
        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'زون فیزیولوژیک' : 'Zone'}
          </span>
          <span style={{ fontSize: 12, fontWeight: 800, color: isAvailable ? 'var(--label)' : 'var(--label-2)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', display: 'block' }}>
            {isAvailable ? zoneConfig.label : '--'}
          </span>
        </div>
      </div>
    </div>
  )
}
