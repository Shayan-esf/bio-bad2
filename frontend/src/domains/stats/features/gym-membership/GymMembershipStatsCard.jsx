import { CardHeader } from '@shared/ui'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang, t } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  calculateMembershipStats,
  calculateAllTimeMembershipStats,
  calculateMembershipBadges,
} from '../../../membership/lib/membership-model.js'
import Icon from '@shared/ui/Icon.jsx'

export default function GymMembershipStatsCard({ S, nav: navProp }) {
  const routerNav = useNavigate()
  const nav = navProp || routerNav
  const isFa = baseLang(getLang()) === 'fa'

  // Use fallback=false to detect true empty state when user has not declared or received a membership
  const stats = useMemo(() => calculateMembershipStats(S, null, todayISO(), false), [S])
  const allTimeStats = useMemo(() => calculateAllTimeMembershipStats(S), [S])
  const badgesResult = useMemo(
    () => calculateMembershipBadges(S, stats, allTimeStats),
    [S, stats, allTimeStats]
  )

  const format = value => isFa ? toPersianDigits(value) : String(value)
  const openMembership = () => nav('/membership')

  if (!stats.hasMembership) {
    return (
      <div className="card blue card-spec overflow-hidden">
        <CardHeader
          title={t("Gym Membership")}
          subtitle={t("No membership yet")}
          icon="gymMembership"
          tone="blue"
          showOpen={false}
          className="!mb-0"
        />
        <button
          type="button"
          className="mt-3 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={openMembership}
        >
          <Icon name="plus" size={16} />
          {t("Add gym pass")}
        </button>
      </div>
    )
  }
  const { membership } = stats
  const { unlockedCount, totalCount } = badgesResult
  const statusColor = stats.isExpired ? 'var(--red)' : stats.isExpiringSoon ? 'var(--amber)' : 'var(--green)'
  const statusLabel = stats.isExpired
    ? (t("Expired"))
    : stats.isExpiringSoon
      ? (t("Expiring soon"))
      : (t("Active"))

  const progress = Math.min(100, Math.max(0, Math.round(stats.sessionProgressPct)))
  const attendance = stats.isUnlimited
    ? (t("Unlimited pass"))
    : (isFa
        ? `${format(stats.attendedCount)} جلسه از ${format(stats.totalSessions)} استفاده شده`
        : `${format(stats.attendedCount)} of ${format(stats.totalSessions)} sessions used`)
  const metrics = [
    { label: t("Total sessions"), value: format(allTimeStats.allTimeWorkoutsCount) },
    {
      label: t("Tenure"),
      value: allTimeStats.tenureMonths >= 1
        ? `${format(allTimeStats.tenureMonths)} ${t("mo")}`
        : `${format(allTimeStats.tenureDays)} ${t("d")}`,
    },
    { label: t("Monthly average"), value: format(allTimeStats.monthlyAvgWorkouts) },
    { label: t("Badges"), value: <bdi dir="ltr">{format(unlockedCount)}/{format(totalCount)}</bdi> },
  ]

  return (
    <div className="card purple card-spec overflow-hidden">
      <CardHeader
        title={membership.gymName || (t("Gym Membership"))}
        subtitle={[
          membership.planName || null,
          membership.issuedBy === 'coach'
            ? (t("Coach issued"))
            : (t("Self declared")),
        ].filter(Boolean).join(' · ')}
        icon="gymMembership"
        tone="purple"
        badge={
          <span
            className="rounded-full px-2 py-0.5 text-[11px] font-bold"
            style={{ color: statusColor, background: `color-mix(in srgb, ${statusColor} 12%, transparent)` }}
          >
            {statusLabel}
          </span>
        }
        openLabel={t('Open')}
        onOpen={openMembership}
      />

      <div className="mt-3 rounded-xl bg-[var(--surface-2)] p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <strong className="text-xl tabular-nums text-[var(--label)]">
              {format(stats.isUnlimited ? stats.attendedCount : stats.remainingSessions)}
            </strong>
            <span className="text-xs font-semibold text-[var(--label)]">
              {stats.isUnlimited
                ? (t("sessions attended"))
                : stats.isExpired
                  ? (t("unused sessions"))
                  : (t("sessions left"))}
            </span>
          </div>
          {!stats.isExpired && (
            <span className="text-xs text-[var(--label-2)]">
              {isFa ? `${format(stats.daysRemaining)} روز اعتبار` : `${format(stats.daysRemaining)} days left`}
            </span>
          )}
        </div>
        {!stats.isUnlimited && (
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-[var(--surface-3)]"
            role="progressbar"
            aria-label={t("Session usage")}
            aria-valuenow={progress}
            aria-valuetext={attendance}
          >
            <div className="h-full rounded-full bg-violet-500" style={{ width: `${progress}%` }} />
          </div>
        )}
        <p className="mb-0 mt-1.5 text-xs text-[var(--label-2)]">{attendance}</p>
      </div>

      <dl className="m-0 mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {metrics.map(({ label, value }) => (
          <div key={label} className="min-w-0 rounded-lg bg-[var(--surface-2)] px-2.5 py-2">
            <dt className="text-[11px] text-[var(--label-2)]">{label}</dt>
            <dd className="m-0 text-sm font-bold tabular-nums text-[var(--label)]">{value}</dd>
          </div>
        ))}
      </dl>

    </div>
  )
}










