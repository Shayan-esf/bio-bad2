import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatRemainingDays } from '../lib/challenges-model.js'

export default function ChallengeHeroCard({
  joinedActive = [],
  completedList = [],
  discoverList = [],
  checkedInTodayCount = 0,
  overallPct = 0,
  earnedPoints = 0,
  today,
  compact = false,
  busyId = null,
  onQuickCheckin,
  onJoinChallenge,
  onOpenDetail,
}) {
  const featured = joinedActive[0] || discoverList[0] || null
  const hasActive = joinedActive.length > 0
  const featuredCheckedToday = Boolean(featured && featured.myProgress?.lastCheckinDate === today)
  const canQuickStep = featured && (featured.category === 'streak' || featured.category === 'workout_count')

  // Compact Hero for Trends & Settings tabs
  if (compact) {
    return (
      <section className="card blue mb-4 p-4" data-tone="blue">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="trophy" tone="blue" size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="m-0 truncate text-base font-black text-[var(--label)]">
                چالش‌های ورزشی
              </h2>
              <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10.5px] font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                {toPersianDigits(joinedActive.length)} فعال
              </span>
            </div>
            <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--label-2)]">
              {completedList.length > 0
                ? `${toPersianDigits(completedList.length)} تکمیل‌شده · ${toPersianDigits(earnedPoints)} امتیاز`
                : 'رقابت با خودت، چالش‌های مربی و جامعه بیوپاد'}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-xs text-[var(--label-2)]">
          <span className="truncate font-semibold">
            {hasActive
              ? `ثبت امروز: ${toPersianDigits(checkedInTodayCount)} از ${toPersianDigits(joinedActive.length)} چالش`
              : 'هنوز در چالشی عضو نشده‌ای'}
          </span>
          <strong className="shrink-0 font-black tabular-nums text-blue-700 dark:text-blue-300">
            {hasActive ? `${toPersianDigits(overallPct)}٪ میانگین` : '–'}
          </strong>
        </div>
      </section>
    )
  }

  // Expanded Hero on Today tab — when user has active challenges
  if (hasActive && featured) {
    const myProg = featured.myProgress || { currentVal: 0, progressPct: 0 }
    return (
      <section className="card blue mb-4 p-4 sm:p-5" data-tone="blue">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name="trophy" tone="blue" size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h2 className="m-0 text-base font-black text-[var(--label)]">
                  وضعیت چالش‌های امروز
                </h2>
                <span className="rounded-full bg-blue-500/15 px-2 py-0.5 text-[10.5px] font-black text-blue-700 dark:text-blue-300 tabular-nums">
                  {toPersianDigits(joinedActive.length)} فعال
                </span>
              </div>
              <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">
                {checkedInTodayCount === joinedActive.length
                  ? 'همهٔ چالش‌های امروز ثبت شدند؛ عالی پیش رفتی!'
                  : `${toPersianDigits(checkedInTodayCount)} از ${toPersianDigits(joinedActive.length)} چالش امروز ثبت شده`}
              </p>
            </div>
          </div>

          <div className="shrink-0 text-end">
            <div className="text-2xl font-black leading-none tabular-nums text-blue-700 dark:text-blue-300">
              {toPersianDigits(overallPct)}٪
            </div>
            <div className="mt-1 text-[10px] font-bold text-[var(--label-2)]">میانگین پیشرفت</div>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div
          role="progressbar"
          aria-label="میانگین پیشرفت چالش‌های فعال"
          aria-valuenow={overallPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3.5 h-2.5 overflow-hidden rounded-full bg-black/10 dark:bg-white/10"
        >
          <div
            className="h-full rounded-full bg-blue-600 transition-[width] duration-500"
            style={{ width: `${Math.min(100, overallPct)}%` }}
          />
        </div>

        {/* Featured Active Challenge Spotlight */}
        <div className="mt-4 rounded-2xl border border-blue-500/15 bg-blue-500/[0.06] p-3">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[var(--label-2)]">
            <span className="truncate text-blue-700 dark:text-blue-300">
              {featured.creatorType === 'coach' ? `چالش اولویت‌دار مربی (${featured.coachName || 'مربی'})` : 'چالش اولویت‌دار امروز'}
            </span>
            <span className="shrink-0 tabular-nums">{formatRemainingDays(featured.endDate)}</span>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2">
            <h3 className="m-0 truncate text-sm font-black text-[var(--label)]">
              {featured.title}
            </h3>
            <span className="shrink-0 text-xs font-black tabular-nums text-[var(--label)]">
              {toPersianDigits(myProg.currentVal || 0)} / {toPersianDigits(featured.targetValue)} {featured.targetUnit}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {canQuickStep && !featuredCheckedToday ? (
              <button
                type="button"
                disabled={busyId === featured.id}
                onClick={() => onQuickCheckin?.(featured, 1)}
                className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 py-2 text-xs font-black text-white shadow-xs transition-colors hover:bg-blue-600 disabled:opacity-50"
              >
                <Icon name="check" size={14} />
                <span>ثبت سریع امروز (+۱)</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenDetail?.(featured)}
                className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-blue-700 px-3 py-2 text-xs font-black text-white shadow-xs transition-colors hover:bg-blue-600"
              >
                <Icon name="plus" size={14} />
                <span>{featuredCheckedToday ? 'ثبت پیشرفت بیشتر' : 'ثبت پیشرفت امروز'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onOpenDetail?.(featured)}
              className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-black/5 bg-[var(--surface-2)] px-3 py-2 text-xs font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] dark:border-white/10"
            >
              <Icon name="trophy" size={14} />
              <span>جزئیات و تاریخچه</span>
            </button>
          </div>
        </div>
      </section>
    )
  }

  // Expanded Empty Hero when user has not joined any challenge yet
  return (
    <section className="card blue mb-4 p-4 sm:p-5" data-tone="blue">
      <div className="flex items-start gap-3">
        <CardIcon name="trophy" tone="blue" size="md" />
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-base font-black text-[var(--label)]">
            هنوز وارد چالشی نشده‌ای
          </h2>
          <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--label-2)]">
            با عضویت در یک چالش پیوستگی، کاهش وزن یا رکورد، انگیزهٔ روزانه‌ات را با جدول رتبه‌بندی و مدال‌های بیوپاد بالا نگه دار.
          </p>
        </div>
      </div>

      {featured && (
        <div className="mt-4 flex flex-col gap-2 border-t border-black/5 pt-3.5 sm:flex-row dark:border-white/10">
          <button
            type="button"
            disabled={busyId === featured.id}
            onClick={() => onJoinChallenge?.(featured)}
            className="flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-3.5 py-2.5 text-xs font-black text-white shadow-xs transition-colors hover:bg-blue-600 disabled:opacity-50"
          >
            <Icon name="plus" size={15} />
            <span className="truncate">عضویت در «{featured.title}»</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenDetail?.(featured)}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-blue-500/20 bg-blue-500/10 px-3.5 py-2.5 text-xs font-black text-blue-700 transition-colors hover:bg-blue-500/15 dark:text-blue-300"
          >
            <span>جزئیات</span>
          </button>
        </div>
      )}
    </section>
  )
}
