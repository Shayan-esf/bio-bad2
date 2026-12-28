import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  CHALLENGE_CATEGORIES,
  getCategoryMeta,
  formatRemainingDays,
} from '../lib/challenges-model.js'
import { getChallengeMilestones } from '../hooks/useChallenges.js'

const SOURCE_FILTERS = [
  { id: 'all', label: 'همه' },
  { id: 'coach', label: 'چالش مربی' },
  { id: 'public', label: 'سراسری' },
  { id: 'personal', label: 'شخصی' },
]

function challengeTimingLabel(ch) {
  if (ch.endDate) {
    const diffMs = new Date(ch.endDate).getTime() - Date.now()
    if (diffMs > 0) return formatRemainingDays(ch.endDate)
  }
  if (ch.durationDays) {
    return `دوره ${toPersianDigits(ch.durationDays)} روزه`
  }
  return 'چالش فعال'
}

function sourceLabelOf(ch) {
  if (ch.creatorType === 'personal') return 'چالش شخصی'
  if (ch.creatorType === 'coach') return `چالش مربی${ch.coachName ? ` · ${ch.coachName}` : ''}`
  return 'چالش سراسری'
}

export default function ChallengeTodayTab({
  joinedActive = [],
  discoverList = [],
  loading = false,
  busyId = null,
  today,
  onQuickCheckin,
  onJoinChallenge,
  onOpenDetail,
  onOpenLeaderboard,
  onOpenTrends,
  onOpenCreatePersonal,
  onUseFreeze,
  onInviteFriend,
}) {
  const [sourceFilter, setSourceFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')

  const matchFilters = ch => {
    if (sourceFilter === 'coach' && ch.creatorType !== 'coach') return false
    if (sourceFilter === 'public' && ch.creatorType !== 'admin') return false
    if (sourceFilter === 'personal' && ch.creatorType !== 'personal') return false
    if (categoryFilter !== 'all' && ch.category !== categoryFilter) return false
    return true
  }

  const filteredActive = useMemo(() => joinedActive.filter(matchFilters), [joinedActive, sourceFilter, categoryFilter])
  const filteredDiscover = useMemo(() => discoverList.filter(matchFilters), [discoverList, sourceFilter, categoryFilter])

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Clean Blue Filter Bar (Source + Category) */}
      <div className="space-y-2">
        <div className="grid grid-cols-4 gap-1 rounded-2xl bg-black/[0.04] p-1 dark:bg-white/[0.05]">
          {SOURCE_FILTERS.map(f => {
            const active = sourceFilter === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setSourceFilter(f.id)}
                className={`min-h-9 cursor-pointer rounded-xl px-1.5 text-[11px] font-black transition-colors ${
                  active
                    ? 'bg-[var(--surface)] text-blue-700 shadow-xs dark:text-blue-300'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`min-h-8 shrink-0 cursor-pointer rounded-full border px-3 text-[11px] font-bold transition-colors ${
              categoryFilter === 'all'
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-black/10 bg-[var(--surface)] text-[var(--label-2)] dark:border-white/10'
            }`}
          >
            همه دسته‌ها
          </button>
          {Object.values(CHALLENGE_CATEGORIES).map(cat => {
            const active = categoryFilter === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`flex min-h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 text-[11px] font-bold transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                    : 'border-black/10 bg-[var(--surface)] text-[var(--label-2)] dark:border-white/10'
                }`}
              >
                <Icon name={cat.icon} size={12} />
                <span>{cat.labelFa}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Create Personal Challenge Card */}
      <section className="card blue flex items-center justify-between gap-3 p-3.5" data-tone="blue">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="plus" tone="blue" size="sm" />
          <div className="min-w-0">
            <div className="text-xs font-black text-[var(--label)]">چالش شخصی خودت را بساز</div>
            <div className="mt-0.5 text-[11px] leading-snug text-[var(--label-2)]">
              هدف و مدت دلخواه برای تثبیت عادت‌های روزانه
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenCreatePersonal}
          className="min-h-9 shrink-0 cursor-pointer rounded-xl bg-blue-700 px-3 text-[11.5px] font-black text-white shadow-xs transition-colors hover:bg-blue-600"
        >
          ساخت چالش
        </button>
      </section>

      {/* 3. My Active Challenges Section */}
      {joinedActive.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="m-0 text-sm font-black text-[var(--label)]">
              چالش‌های فعال من ({toPersianDigits(filteredActive.length)})
            </h3>
            {loading && (
              <span className="text-[11px] font-medium text-[var(--label-2)]">در حال بروزرسانی...</span>
            )}
          </div>

          {filteredActive.length === 0 ? (
            <div className="card blue p-5 text-center" data-tone="blue">
              <p className="m-0 text-xs font-bold text-[var(--label-2)]">
                چالش فعالی در این فیلتر نداری.
              </p>
            </div>
          ) : (
            filteredActive.map(ch => {
              const meta = getCategoryMeta(ch.category)
              const myProg = ch.myProgress || { progressPct: 0, currentVal: 0 }
              const pct = Math.min(100, myProg.progressPct || 0)
              const checkedToday = myProg.lastCheckinDate === today
              const canQuickStep = ch.category === 'streak' || ch.category === 'workout_count'
              const milestones = getChallengeMilestones(pct)

              return (
                <article key={ch.id} className="card blue p-4" data-tone="blue">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CardIcon name={meta.icon} tone="blue" size="md" />
                      <div className="min-w-0">
                        <h4 className="m-0 line-clamp-1 text-sm font-black text-[var(--label)]">
                          {ch.title}
                        </h4>
                        <p className="m-0 mt-0.5 truncate text-[11px] font-semibold text-[var(--label-2)]">
                          {sourceLabelOf(ch)} · {meta.labelFa}
                        </p>
                      </div>
                    </div>

                    <span className="shrink-0 rounded-full bg-blue-500/10 px-2.5 py-1 text-[10.5px] font-bold text-blue-700 tabular-nums dark:text-blue-300">
                      {ch.frozenToday ? 'استراحت مجاز' : checkedToday ? 'امروز ثبت شد' : challengeTimingLabel(ch)}
                    </span>
                  </div>

                  {/* Auto-Sync Transparent Status Pill */}
                  {ch.autoSyncReason && (
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-1 text-[10.5px] font-bold text-blue-700 dark:text-blue-300">
                      <Icon name="refresh" size={11} />
                      <span>{ch.autoSyncReason}</span>
                    </div>
                  )}

                  {/* Progress + Milestones Strip */}
                  <div className="mt-3 rounded-2xl bg-blue-500/[0.07] p-3">
                    <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs tabular-nums">
                      <span className="font-bold text-[var(--label-2)]">
                        <strong className="text-sm font-black text-[var(--label)]">{toPersianDigits(myProg.currentVal || 0)}</strong> از {toPersianDigits(ch.targetValue)} {ch.targetUnit}
                      </span>
                      <span className="text-sm font-black text-blue-700 dark:text-blue-300">
                        {toPersianDigits(pct)}٪
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={ch.title}
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
                    >
                      <div
                        className="h-full rounded-full bg-blue-600 transition-[width] duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>

                    {/* 4-Step Milestones Bar */}
                    <div className="mt-2.5 grid grid-cols-4 gap-1 text-center">
                      {milestones.map(m => (
                        <div
                          key={m.step}
                          className={`rounded-lg py-0.5 text-[10px] font-black tabular-nums ${
                            m.reached
                              ? 'bg-blue-600 text-white'
                              : 'bg-black/[0.04] text-[var(--label-3)] dark:bg-white/[0.06]'
                          }`}
                        >
                          {toPersianDigits(m.step)}٪
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action Row: Primary Checkin + Freeze + Invite + Leaderboard */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    {canQuickStep && !checkedToday && !ch.frozenToday ? (
                      <button
                        type="button"
                        disabled={busyId === ch.id}
                        onClick={() => onQuickCheckin?.(ch, 1)}
                        className="flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 text-xs font-black text-white shadow-xs transition-colors hover:bg-blue-600 disabled:opacity-50"
                      >
                        <Icon name="check" size={14} />
                        <span>ثبت امروز (+۱)</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenDetail?.(ch)}
                        className="flex min-h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 text-xs font-black text-white shadow-xs transition-colors hover:bg-blue-600"
                      >
                        <Icon name="plus" size={14} />
                        <span>ثبت پیشرفت</span>
                      </button>
                    )}

                    {!checkedToday && !ch.freezeUsed && (
                      <button
                        type="button"
                        onClick={() => onUseFreeze?.(ch)}
                        title="۱ روز استراحت مجاز بدون سوختن استریک"
                        className="flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl bg-blue-500/10 px-2.5 text-[11px] font-bold text-blue-700 transition-colors hover:bg-blue-500/15 dark:text-blue-300"
                      >
                        <Icon name="shield" size={13} />
                        <span>استراحت مجاز</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onInviteFriend?.(ch)}
                      aria-label="دعوت هم‌تمرینی"
                      title="دعوت هم‌تمرینی"
                      className="flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-black/[0.04] text-[var(--label)] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.07]"
                    >
                      <Icon name="share" size={14} />
                    </button>

                    {ch.creatorType !== 'personal' && (
                      <button
                        type="button"
                        onClick={() => onOpenLeaderboard?.(ch)}
                        aria-label="جدول رتبه‌بندی"
                        title="جدول رتبه‌بندی"
                        className="flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-black/[0.04] text-[var(--label)] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.07]"
                      >
                        <Icon name="trophy" size={14} />
                      </button>
                    )}
                  </div>
                </article>
              )
            })
          )}
        </section>
      )}

      {/* 4. Discover & Join New Challenges */}
      {filteredDiscover.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="m-0 text-sm font-black text-[var(--label)]">
              کشف و عضویت در چالش‌های جدید ({toPersianDigits(filteredDiscover.length)})
            </h3>
            {loading && joinedActive.length === 0 && (
              <span className="text-[11px] font-medium text-[var(--label-2)]">در حال بروزرسانی...</span>
            )}
          </div>

          {filteredDiscover.map(ch => {
            const meta = getCategoryMeta(ch.category)
            const participantsCount = ch.participants?.length || 0

            return (
              <article key={ch.id} className="card blue p-4" data-tone="blue">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <CardIcon name={meta.icon} tone="blue" size="md" />
                    <div className="min-w-0">
                      <h4 className="m-0 line-clamp-1 text-sm font-black text-[var(--label)]">
                        {ch.title}
                      </h4>
                      <p className="m-0 mt-0.5 truncate text-[11px] font-semibold text-[var(--label-2)]">
                        {sourceLabelOf(ch)} · {meta.labelFa}
                      </p>
                    </div>
                  </div>

                  <span className="shrink-0 rounded-full bg-blue-500/10 px-2.5 py-1 text-[10.5px] font-bold text-blue-700 tabular-nums dark:text-blue-300">
                    {challengeTimingLabel(ch)}
                  </span>
                </div>

                {ch.description && (
                  <p className="m-0 mt-2.5 line-clamp-2 text-xs leading-relaxed text-[var(--label-2)]">
                    {ch.description}
                  </p>
                )}

                <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-blue-500/[0.06] p-2.5 text-center">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-[var(--label-2)]">هدف چالش</div>
                    <div className="mt-0.5 truncate text-xs font-black tabular-nums text-[var(--label)]">
                      {toPersianDigits(ch.targetValue)} {ch.targetUnit}
                    </div>
                  </div>
                  <div className="min-w-0 border-x border-black/5 px-1 dark:border-white/10">
                    <div className="text-[10px] font-bold text-[var(--label-2)]">امتیاز مدال</div>
                    <div className="mt-0.5 truncate text-xs font-black tabular-nums text-blue-700 dark:text-blue-300">
                      +{toPersianDigits(ch.rewardPoints || 100)}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold text-[var(--label-2)]">رقابت‌کنندگان</div>
                    <div className="mt-0.5 truncate text-xs font-black tabular-nums text-[var(--label)]">
                      {participantsCount > 0 ? `${toPersianDigits(participantsCount)} نفر` : 'جدید'}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === ch.id}
                    onClick={() => onJoinChallenge?.(ch)}
                    className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-4 text-xs font-black text-white shadow-xs transition-colors hover:bg-blue-600 disabled:opacity-50"
                  >
                    <Icon name="plus" size={14} />
                    <span>عضویت در چالش</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onInviteFriend?.(ch)}
                    aria-label="دعوت هم‌تمرینی"
                    title="دعوت هم‌تمرینی"
                    className="flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-black/[0.04] text-[var(--label)] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.07]"
                  >
                    <Icon name="share" size={14} />
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDetail?.(ch)}
                    className="flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-xl bg-black/[0.04] px-3 text-xs font-bold text-[var(--label)] transition-colors hover:bg-black/[0.08] dark:bg-white/[0.07]"
                  >
                    <span>جزئیات</span>
                  </button>
                </div>
              </article>
            )
          })}
        </section>
      )}

      {/* 5. Thirty-Day Challenges Hub Bridge */}
      <Link
        to="/thirty-day-challenges"
        className="card blue flex min-h-12 w-full items-center justify-between gap-3 p-3.5 text-start no-underline transition-colors hover:border-blue-500/30"
        data-tone="blue"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="calendar" tone="blue" size="sm" />
          <div className="min-w-0">
            <div className="text-xs font-black text-[var(--label)]">چالش‌های ۳۰ روزه تمرینی</div>
            <div className="mt-0.5 text-[11px] text-[var(--label-2)]">
              برنامه‌های روزبه‌روز شکم، شنا، پلانک و فرم‌دهی ۳۰ روزه
            </div>
          </div>
        </div>
        <Icon name="chevronLeft" size={14} className="shrink-0 text-[var(--label-2)]" />
      </Link>

      {/* 6. Bridge to Trends & Leaderboards */}
      <button
        type="button"
        onClick={onOpenTrends}
        className="card blue flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-start transition-colors hover:border-blue-500/30"
        data-tone="blue"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="chart" tone="blue" size="sm" />
          <div className="min-w-0">
            <div className="text-xs font-black text-[var(--label)]">
              تقویم پیوستگی، رتبه‌بندی و مدال‌ها
            </div>
            <div className="mt-0.5 text-[11px] text-[var(--label-2)]">
              روند ۱۴ روزه، جایگاهت در رقابت و چالش‌های تکمیل‌شده
            </div>
          </div>
        </div>
        <Icon name="chevronLeft" size={14} className="shrink-0 text-[var(--label-2)]" />
      </button>
    </div>
  )
}
