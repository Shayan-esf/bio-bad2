import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ReferralLeaderboardCard({
  leaderboard = [],
  isFa = true,
}) {
  if (!Array.isArray(leaderboard) || leaderboard.length === 0) {
    return null
  }

  const getRankBadge = (index) => {
    if (index === 0) {
      return (
        <span className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-black text-xs shadow-xs">
          🥇
        </span>
      )
    }
    if (index === 1) {
      return (
        <span className="w-6 h-6 rounded-full bg-slate-300 dark:bg-slate-400 text-slate-950 flex items-center justify-center font-black text-xs shadow-xs">
          🥈
        </span>
      )
    }
    if (index === 2) {
      return (
        <span className="w-6 h-6 rounded-full bg-amber-700 text-white flex items-center justify-center font-black text-xs shadow-xs">
          🥉
        </span>
      )
    }
    return (
      <span className="w-6 h-6 rounded-full bg-[var(--surface-sunken)] text-[var(--label-2)] flex items-center justify-center font-black text-[11px]">
        {isFa ? toPersianDigits(index + 1) : index + 1}
      </span>
    )
  }

  return (
    <div className="rounded-3xl p-5 bg-white dark:bg-[var(--surface-card)] border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <Icon name="crown" size={17} />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-[var(--label)]">
              {isFa ? 'برترین سفیران بیوپاد (جامعه کاربران)' : 'Top Ambassadors Leaderboard'}
            </h3>
            <p className="text-[11px] text-[var(--label-2)]">
              {isFa ? 'ورزشکارانی که بیشترین دعوت موفق را داشته‌اند' : 'Users with the highest successful referrals'}
            </p>
          </div>
        </div>
        <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-lg bg-[var(--surface-sunken)] text-[var(--label-2)]">
          {isFa ? `۱۰ نفر برتر` : 'Top 10'}
        </span>
      </div>

      {/* Leaderboard rows */}
      <div className="space-y-2">
        {leaderboard.map((item, index) => (
          <div
            key={item.userId || index}
            className={`p-3 rounded-2xl flex items-center justify-between gap-3 transition-all ${
              item.isMe
                ? 'bg-amber-500/15 dark:bg-amber-400/15 border-2 border-amber-500/40 shadow-xs'
                : 'bg-[var(--surface-sunken)]/60 border border-[var(--separator)]/40 hover:bg-[var(--surface-sunken)]'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="shrink-0">{getRankBadge(index)}</div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black text-[var(--label)] truncate">
                    {item.name || (isFa ? 'ورزشکار بیوپاد' : 'BioPod Athlete')}
                  </span>
                  {item.isMe && (
                    <span className="text-[9px] font-black px-1.5 py-0.2 rounded-md bg-amber-500 text-slate-950">
                      {isFa ? 'شما' : 'You'}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-[var(--label-3)]">
                  {isFa
                    ? `${toPersianDigits(item.invitedCount)} دعوت موفق`
                    : `${item.invitedCount} referrals`}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0 text-amber-600 dark:text-amber-400 font-black text-xs">
              <Icon name="star" size={12} />
              <span>{isFa ? `${toPersianDigits(item.tokensBalance)} توکن` : `${item.tokensBalance} pts`}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
