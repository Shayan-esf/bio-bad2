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
import CardIcon from '@shared/ui/CardIcon.jsx'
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
      <div className="card purple card-spec">
        <div className="flex items-center gap-2.5">
          <CardIcon name="trophy" tone="purple" size="md" />
          <div className="min-w-0">
            <h2 className="card-spec-title m-0">{isFa ? 'عضویت باشگاه' : 'Gym Membership'}</h2>
            <p className="m-0 text-xs text-[var(--label-2)]">
              {isFa ? 'هنوز اشتراکی ثبت نشده است.' : 'No membership has been added yet.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-xl bg-violet-600 px-3 text-xs font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={openMembership}
        >
          <Icon name="plus" size={14} />
          {isFa ? 'ثبت کارت باشگاه' : 'Add gym pass'}
        </button>
      </div>
    )
  }

  const { membership } = stats
  const { unlockedCount, totalCount } = badgesResult
  const statusColor = stats.isExpired ? 'var(--red)' : stats.isExpiringSoon ? 'var(--amber)' : 'var(--green)'
  const statusLabel = stats.isExpired
    ? (isFa ? 'منقضی' : 'Expired')
    : stats.isExpiringSoon
      ? (isFa ? 'رو به اتمام' : 'Expiring soon')
      : (isFa ? 'معتبر' : 'Active')

  const progress = Math.min(100, Math.max(0, Math.round(stats.sessionProgressPct)))
  const attendance = stats.isUnlimited
    ? (isFa ? 'اشتراک نامحدود' : 'Unlimited pass')
    : (isFa
        ? `${format(stats.attendedCount)} جلسه از ${format(stats.totalSessions)} استفاده شده`
        : `${format(stats.attendedCount)} of ${format(stats.totalSessions)} sessions used`)
  const metrics = [
    { label: isFa ? 'کل جلسات' : 'Total sessions', value: format(allTimeStats.allTimeWorkoutsCount) },
    {
      label: isFa ? 'سابقه' : 'Tenure',
      value: allTimeStats.tenureMonths >= 1
        ? `${format(allTimeStats.tenureMonths)} ${isFa ? 'ماه' : 'mo'}`
        : `${format(allTimeStats.tenureDays)} ${isFa ? 'روز' : 'd'}`,
    },
    { label: isFa ? 'میانگین ماهانه' : 'Monthly average', value: format(allTimeStats.monthlyAvgWorkouts) },
    { label: isFa ? 'نشان‌ها' : 'Badges', value: <bdi dir="ltr">{format(unlockedCount)}/{format(totalCount)}</bdi> },
  ]

  return (
    <div className="card purple card-spec">
      <div className="card-spec-header">
        <div className="card-spec-header-right min-w-0">
          <CardIcon name="trophy" tone="purple" size="md" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <h2 className="card-spec-title m-0 [overflow-wrap:anywhere]">
                {membership.gymName || (isFa ? 'عضویت باشگاه' : 'Gym Membership')}
              </h2>
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-bold"
                style={{ color: statusColor, background: `color-mix(in srgb, ${statusColor} 12%, transparent)` }}
              >
                {statusLabel}
              </span>
            </div>
            <div className="mt-0.5 flex flex-wrap gap-x-2 text-xs text-[var(--label-2)]">
              {membership.planName && <span>{membership.planName}</span>}
              <span>{membership.issuedBy === 'coach'
                ? (isFa ? 'صادرشده توسط مربی' : 'Coach issued')
                : (isFa ? 'خوداظهاری' : 'Self declared')}</span>
            </div>
          </div>
        </div>
        <button
          type="button"
          className="card-circle-open-btn"
          onClick={openMembership}
          aria-label={t('Open')}
        >
          <span className="sr-only">{t('Open')}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
        </button>
      </div>

      <div className="mt-3 rounded-xl bg-[var(--surface-2)] p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <strong className="text-xl tabular-nums text-[var(--label)]">
              {format(stats.isUnlimited ? stats.attendedCount : stats.remainingSessions)}
            </strong>
            <span className="text-xs font-semibold text-[var(--label)]">
              {stats.isUnlimited
                ? (isFa ? 'جلسه انجام‌شده' : 'sessions attended')
                : stats.isExpired
                  ? (isFa ? 'جلسه استفاده‌نشده' : 'unused sessions')
                  : (isFa ? 'جلسه باقی‌مانده' : 'sessions left')}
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
            aria-label={isFa ? 'پیشرفت مصرف جلسات' : 'Session usage'}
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
