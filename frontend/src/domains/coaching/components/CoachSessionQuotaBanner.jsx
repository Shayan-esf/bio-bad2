import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'

const FALLBACK_QUOTA = {
  totalPackageSessions: 0,
  completedSessions: 0,
  remainingSessions: 0,
  attendedInGymCount: 0,
  onlineCheckinCount: 0,
}

export default function CoachSessionQuotaBanner({ selectedTrainee }) {
  const quota = { ...FALLBACK_QUOTA, ...(selectedTrainee?.sessionQuota || {}) }
  const remaining = Number(quota.remainingSessions) || 0
  const isCritical = remaining <= 2

  return (
    <section className="coach-card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--sep)] pb-2.5">
        <h3 className="coach-section-title m-0">سهمیه جلسات و کارت پانچ</h3>
        {isCritical && (
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--amber)]">
            <Icon name="warning" size={13} />
            <span>سهمیه دوره رو به اتمام است</span>
          </span>
        )}
      </div>

      <div className="dossier-tiles">
        <MetricTile
          label="کل پکیج"
          value={toPersianDigits(Number(quota.totalPackageSessions) || 0)}
          unit="جلسه"
        />
        <MetricTile
          label="استفاده‌شده"
          value={toPersianDigits(Number(quota.completedSessions) || 0)}
          unit="جلسه"
        />
        <MetricTile
          label="باقی‌مانده"
          value={toPersianDigits(remaining)}
          unit="جلسه"
          attention={isCritical}
        />
      </div>

      <details className="dossier-disclosure">
        <summary>
          <span>حضور در باشگاه و چک‌این آنلاین</span>
          <Icon name="chevronDown" size={14} className="icn" />
        </summary>
        <div className="dossier-tiles dossier-tiles--2 mt-2">
          <MetricTile
            label="حضور در باشگاه"
            value={toPersianDigits(Number(quota.attendedInGymCount) || 0)}
            unit="بار"
          />
          <MetricTile
            label="چک‌این آنلاین"
            value={toPersianDigits(Number(quota.onlineCheckinCount) || 0)}
            unit="بار"
          />
        </div>
      </details>
    </section>
  )
}