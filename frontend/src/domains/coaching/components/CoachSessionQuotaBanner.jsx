import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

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

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {[
          { label: 'کل پکیج', value: quota.totalPackageSessions, unit: 'جلسه', primary: true },
          { label: 'استفاده‌شده', value: quota.completedSessions, unit: 'جلسه', primary: true },
          {
            label: 'باقیمانده',
            value: remaining,
            unit: 'جلسه',
            primary: true,
            attention: isCritical,
          },
          { label: 'حضور در باشگاه', value: quota.attendedInGymCount || 0, unit: 'بار' },
          { label: 'چک‌این آنلاین', value: quota.onlineCheckinCount || 0, unit: 'بار' },
        ].map(tile => (
          <div key={tile.label} className="coach-stat">
            <div className="truncate text-[10.5px] font-bold text-[var(--label-3)]" title={tile.label}>
              {tile.label}
            </div>
            <div
              className={
                tile.primary
                  ? `coach-stat__value mt-1${tile.attention ? ' text-[var(--amber)]' : ''}`
                  : 'mt-1 text-base font-black text-[var(--label-2)]'
              }
            >
              {toPersianDigits(Number(tile.value) || 0)}
              <span className="ms-1 text-[10px] font-bold text-[var(--label-3)]">{tile.unit}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
