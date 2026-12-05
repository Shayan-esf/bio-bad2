import { useState } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getCategoryMeta, formatRemainingDays } from '../lib/challenges-model.js'
import { getChallengeMilestones } from '../hooks/useChallenges.js'

export default function ChallengeTrendsTab({
  joinedActive = [],
  completedList = [],
  earnedPoints = 0,
  overallPct = 0,
  heatmapDays = [],
  onOpenLeaderboard,
  onOpenDetail,
  onInviteFriend,
}) {
  const allJoined = [...joinedActive, ...completedList]
  const [selectedLbId, setSelectedLbId] = useState(allJoined[0]?.id || null)
  const selectedLb = allJoined.find(c => c.id === selectedLbId) || allJoined[0] || null

  const sortedParticipants = selectedLb?.participants
    ? [...selectedLb.participants].sort((a, b) => (b.progressPct || 0) - (a.progressPct || 0))
    : []

  const doneCount14d = heatmapDays.filter(d => d.status === 'done').length
  const freezeCount14d = heatmapDays.filter(d => d.status === 'freeze').length

  return (
    <div className="flex flex-col gap-4">
      {/* 1. KPI Overview Grid */}
      <section className="grid grid-cols-3 gap-2.5">
        <div className="card blue p-3.5 text-center" data-tone="blue">
          <div className="text-xl font-black tabular-nums text-blue-700 dark:text-blue-300">
            {toPersianDigits(joinedActive.length)}
          </div>
          <div className="mt-1 text-[11px] font-bold text-[var(--label-2)]">چالش فعال</div>
        </div>
        <div className="card blue p-3.5 text-center" data-tone="blue">
          <div className="text-xl font-black tabular-nums text-blue-700 dark:text-blue-300">
            {toPersianDigits(completedList.length)}
          </div>
          <div className="mt-1 text-[11px] font-bold text-[var(--label-2)]">تکمیل‌شده</div>
        </div>
        <div className="card blue p-3.5 text-center" data-tone="blue">
          <div className="text-xl font-black tabular-nums text-blue-700 dark:text-blue-300">
            {toPersianDigits(earnedPoints)}
          </div>
          <div className="mt-1 text-[11px] font-bold text-[var(--label-2)]">امتیاز مدال</div>
        </div>
      </section>

      {/* 2. 14-Day Check-in Consistency Heatmap */}
      {heatmapDays.length > 0 && (
        <section className="card blue p-4" data-tone="blue">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CardIcon name="calendar" tone="blue" size="sm" />
              <div>
                <h3 className="m-0 text-sm font-black text-[var(--label)]">تقویم پیوستگی ۱۴ روز اخیر</h3>
                <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                  {toPersianDigits(doneCount14d)} روز ثبت‌شده{freezeCount14d > 0 ? ` · ${toPersianDigits(freezeCount14d)} روز استراحت مجاز` : ''}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-blue-500/12 px-2.5 py-1 text-[11px] font-black tabular-nums text-blue-700 dark:text-blue-300">
              {toPersianDigits(Math.round((doneCount14d / 14) * 100))}٪
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {heatmapDays.map(day => (
              <div
                key={day.iso}
                title={day.iso}
                className={`flex flex-col items-center justify-center rounded-xl py-2 text-center transition-colors ${
                  day.status === 'done'
                    ? 'bg-blue-600 text-white shadow-2xs'
                    : day.status === 'freeze'
                      ? 'border border-blue-500/50 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                      : 'bg-black/[0.04] text-[var(--label-3)] dark:bg-white/[0.06]'
                } ${day.isToday ? 'ring-2 ring-blue-500/50 ring-offset-1 ring-offset-[var(--surface)]' : ''}`}
              >
                <span className="text-[9.5px] font-bold opacity-80">{day.dayShort}</span>
                <span className="mt-0.5 text-xs font-black tabular-nums">{day.dayNum}</span>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-[10.5px] font-bold text-[var(--label-2)]">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-blue-600" />
              ثبت‌شده
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm border border-blue-500/60 bg-blue-500/20" />
              استراحت مجاز
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-black/10 dark:bg-white/15" />
              ثبت‌نشده
            </span>
          </div>
        </section>
      )}

      {/* 3. Progress & Milestones Comparison Across Active Challenges */}
      <section className="card blue p-4" data-tone="blue">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardIcon name="chart" tone="blue" size="sm" />
            <div>
              <h3 className="m-0 text-sm font-black text-[var(--label)]">مقایسه پیشرفت و ایستگاه‌ها</h3>
              <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                میانگین کل پیشرفت فعلی: {toPersianDigits(overallPct)}٪
              </p>
            </div>
          </div>
        </div>

        {joinedActive.length === 0 ? (
          <p className="m-0 py-4 text-center text-xs text-[var(--label-2)]">
            هنوز چالش فعالی برای نمایش نمودار پیشرفت نداری.
          </p>
        ) : (
          <div className="space-y-3">
            {joinedActive.map(ch => {
              const meta = getCategoryMeta(ch.category)
              const pct = Math.min(100, ch.myProgress?.progressPct || 0)
              const milestones = getChallengeMilestones(pct)
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onOpenDetail?.(ch)}
                  className="block w-full cursor-pointer rounded-xl bg-black/[0.025] p-3 text-start transition-colors hover:bg-black/[0.045] dark:bg-white/[0.04]"
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
                    <span className="truncate font-black text-[var(--label)]">{ch.title}</span>
                    <span className="shrink-0 font-black tabular-nums text-blue-700 dark:text-blue-300">
                      {toPersianDigits(pct)}٪
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-[width] duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[10.5px] font-semibold text-[var(--label-2)]">
                    <span>{meta.labelFa} · {toPersianDigits(milestones.filter(m => m.reached).length)}/۴ ایستگاه</span>
                    <span>{ch.endDate ? formatRemainingDays(ch.endDate) : `${toPersianDigits(ch.durationDays || 14)} روزه`}</span>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {/* 4. Live Leaderboard Preview + Invite Friend Duel */}
      {selectedLb && (
        <section className="card blue p-4" data-tone="blue">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CardIcon name="trophy" tone="blue" size="sm" />
              <div className="min-w-0">
                <h3 className="m-0 text-sm font-black text-[var(--label)]">جدول رتبه‌بندی و رقابت</h3>
                <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--label-2)]">{selectedLb.title}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => onInviteFriend?.(selectedLb)}
                className="cursor-pointer rounded-xl bg-blue-700 px-2.5 py-1.5 text-[11px] font-black text-white transition-colors hover:bg-blue-600"
              >
                دعوت دوست
              </button>
              <button
                type="button"
                onClick={() => onOpenLeaderboard?.(selectedLb)}
                className="cursor-pointer rounded-xl bg-blue-500/10 px-2.5 py-1.5 text-[11px] font-black text-blue-700 dark:text-blue-300"
              >
                جدول کامل
              </button>
            </div>
          </div>

          {allJoined.length > 1 && (
            <div className="mb-3 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {allJoined.map(ch => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setSelectedLbId(ch.id)}
                  className={`min-h-8 shrink-0 cursor-pointer rounded-full px-3 text-[11px] font-bold transition-colors ${
                    selectedLb.id === ch.id
                      ? 'bg-blue-700 text-white'
                      : 'bg-black/[0.04] text-[var(--label-2)] dark:bg-white/[0.06]'
                  }`}
                >
                  {ch.title}
                </button>
              ))}
            </div>
          )}

          {sortedParticipants.length === 0 ? (
            <p className="m-0 py-3 text-center text-xs text-[var(--label-2)]">
              هنوز شرکت‌کننده‌ای در جدول ثبت نشده است.
            </p>
          ) : (
            <ul className="m-0 list-none space-y-2 p-0">
              {sortedParticipants.slice(0, 5).map((p, idx) => {
                const isMe = p.userName === 'شما'
                return (
                  <li
                    key={`${p.userName}-${idx}`}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs ${
                      isMe
                        ? 'border border-blue-500/30 bg-blue-500/10 font-black'
                        : 'bg-black/[0.03] font-bold dark:bg-white/[0.04]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-black tabular-nums ${
                        idx === 0
                          ? 'bg-blue-600 text-white'
                          : 'bg-blue-500/12 text-blue-700 dark:text-blue-300'
                      }`}>
                        {toPersianDigits(idx + 1)}
                      </span>
                      <span className="truncate text-[var(--label)]">{p.userName}</span>
                    </div>
                    <span className="shrink-0 tabular-nums text-blue-700 dark:text-blue-300">
                      {toPersianDigits(p.progressPct || 0)}٪
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}

      {/* 5. Completed Challenges & Earned Medals Wall */}
      <section className="card blue p-4" data-tone="blue">
        <div className="mb-3 flex items-center gap-2">
          <CardIcon name="sparkles" tone="blue" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-[var(--label)]">ویترین مدال‌ها و چالش‌های تکمیل‌شده</h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              مدال‌های افتخار کسب‌شده از تکمیل چالش‌ها
            </p>
          </div>
        </div>

        {completedList.length === 0 ? (
          <div className="rounded-xl bg-black/[0.03] p-4 text-center text-xs text-[var(--label-2)] dark:bg-white/[0.04]">
            اولین چالشت را به ۱۰۰٪ برسان تا مدال افتخارش اینجا ثبت شود.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {completedList.map(ch => (
              <div
                key={ch.id}
                className="flex items-center gap-2.5 rounded-xl border border-blue-500/20 bg-blue-500/[0.07] p-3"
              >
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/15 text-blue-700 dark:text-blue-300">
                  <Icon name="trophy" size={16} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-black text-[var(--label)]">
                    {ch.badgeTitle || ch.title}
                  </div>
                  <div className="mt-0.5 text-[10.5px] font-bold text-blue-700 dark:text-blue-300 tabular-nums">
                    +{toPersianDigits(ch.rewardPoints || 100)} امتیاز
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
