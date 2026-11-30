import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import HeartPulse3dSvg from '../../components/HeartPulse3dSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'

export default function HeartRateCard({
  currentBpm = null,
  measuredAt = null,
  averageBpm = null,
  minBpm = null,
  maxBpm = null,
  hasData = currentBpm != null || averageBpm != null || minBpm != null || maxBpm != null,
  onClick,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const isAvailable = hasData && currentBpm != null

  const recordedAt = measuredAt > 0 ? new Date(measuredAt).toLocaleString(isFa ? 'fa-IR' : undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : null

  return (
    <div
      className="card pink"
      data-tone="pink"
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
              {recordedAt ?? (hasData ? 'Health Connect' : (isFa ? 'نمونه‌ای ثبت نشده' : 'No measurements recorded'))}
            </div>
          </div>
        </div>

        {/* View Details Chevron Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            if (onClick) onClick()
          }}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده جزئیات ضربان قلب' : 'View heart rate details'}
          aria-label={isFa ? 'مشاهده جزئیات ضربان قلب' : 'View heart rate details'}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Primary Metric & 3D Pulse Visual Row */}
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
              {isAvailable && currentBpm != null ? toPersianDigits(currentBpm) : '--'}
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)' }}>
              BPM {isFa ? 'آخرین ضربان ثبت‌شده' : 'Latest recorded'}
            </span>
          </div>


        </div>

        <HeartPulse3dSvg
          bpm={isAvailable ? currentBpm : null}
          size={86}
          label={isFa ? 'ثبت‌شده' : 'Recorded'}
        />
      </div>

      {/* 3. Daily statistics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 8,
          paddingTop: 10,
          borderTop: '1px solid var(--border)',
          textAlign: 'center',
        }}
      >
        <div style={{ padding: 8, borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span className="muted small">{isFa ? 'میانگین روز ثبت' : 'Recorded day average'}</span>
          <div className="font-bold">{hasData && averageBpm != null ? <>{toPersianDigits(averageBpm)} bpm</> : '--'}</div>
        </div>

        <div style={{ padding: '8px', borderRadius: 12, backgroundColor: 'var(--surface-2)' }}>
          <span style={{ fontSize: 10.5, color: 'var(--label-2)', display: 'block' }}>
            {isFa ? 'کمینه و بیشینهٔ روز ثبت' : 'Recorded day range'}
          </span>
          <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
            {hasData && minBpm != null && maxBpm != null
              ? `${toPersianDigits(minBpm)} - ${toPersianDigits(maxBpm)}`
              : '--'}
          </span>
        </div>

      </div>
    </div>
  )
}
