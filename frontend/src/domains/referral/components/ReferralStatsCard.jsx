import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calcMilestoneProgress, REFERRAL_MILESTONES } from '../lib/referral-model.js'

export default function ReferralStatsCard({
  referralTokens = 0,
  totalReferredCount = 0,
  isFa = true
}) {
  const progress = calcMilestoneProgress(totalReferredCount)
  const current = progress.currentMilestone
  const next = progress.nextMilestone

  return (
    <div className="rounded-3xl p-5 bg-white dark:bg-[var(--surface-card)] border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
      {/* 3 Key Metric Tiles */}
      <div className="grid grid-cols-3 gap-2.5">
        {/* Metric 1: Tokens */}
        <div className="p-3.5 rounded-2xl bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 text-center flex flex-col items-center justify-center">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm mb-1.5 shadow-sm">
            <Icon name="star" size={16} />
          </div>
          <span className="text-xl font-black text-amber-600 dark:text-amber-400 tabular-nums">
            {isFa ? toPersianDigits(referralTokens) : referralTokens}
          </span>
          <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">
            {isFa ? 'توکن‌های پاداش' : 'Reward Tokens'}
          </span>
        </div>

        {/* Metric 2: Successful Referrals */}
        <div className="p-3.5 rounded-2xl bg-sky-500/10 dark:bg-sky-400/10 border border-sky-500/20 text-center flex flex-col items-center justify-center">
          <div className="w-8 h-8 rounded-xl bg-sky-500 text-white flex items-center justify-center font-black text-sm mb-1.5 shadow-sm">
            <Icon name="users" size={16} />
          </div>
          <span className="text-xl font-black text-sky-600 dark:text-sky-400 tabular-nums">
            {isFa ? toPersianDigits(totalReferredCount) : totalReferredCount}
          </span>
          <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">
            {isFa ? 'دعوت‌های موفق' : 'Total Invited'}
          </span>
        </div>

        {/* Metric 3: Current Level / Badge */}
        <div className="p-3.5 rounded-2xl bg-purple-500/10 dark:bg-purple-400/10 border border-purple-500/20 text-center flex flex-col items-center justify-center">
          <div className="w-8 h-8 rounded-xl bg-purple-500 text-white flex items-center justify-center font-black text-sm mb-1.5 shadow-sm">
            <Icon name="trophy" size={16} />
          </div>
          <span className="text-xs font-black text-purple-700 dark:text-purple-300 mt-1">
            {current ? (isFa ? current.badgeFa : current.badgeEn) : (isFa ? 'شروع' : 'Starter')}
          </span>
          <span className="text-[10px] font-bold text-[var(--label-2)] mt-0.5">
            {isFa ? 'سطح سفیر' : 'Ambassador Level'}
          </span>
        </div>
      </div>

      {/* Progress towards Next Tier */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/50 dark:border-white/5 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-slate-800 dark:text-slate-200">
            {next
              ? (isFa
                  ? `پیشرفت به سمت ${next.titleFa}`
                  : `Progress to ${next.titleEn}`)
              : (isFa ? 'شما به بالاترین پله سفیر رسیده‌اید!' : 'Highest Ambassador tier reached!')}
          </span>
          <span className="text-amber-600 dark:text-amber-400 tabular-nums font-black">
            {isFa ? `${toPersianDigits(progress.percent)}٪` : `${progress.percent}%`}
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-white/10 h-2.5 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        {next && (
          <p className="text-[11px] text-[var(--label-2)] leading-relaxed">
            {isFa
              ? `تنها با ${toPersianDigits(progress.needed)} دعوت دیگر، پله "${next.titleFa}" و جایزه (${next.perkFa}) برای شما آزاد می‌شود.`
              : `Only ${progress.needed} more invites needed to unlock "${next.titleEn}" (${next.perkEn}).`}
          </p>
        )}
      </div>

      {/* Milestone Badges Strip */}
      <div className="space-y-2 pt-1">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
          {isFa ? 'پله‌های دریافت پاداش و توکن:' : 'Tiered Milestone Rewards:'}
        </span>
        <div className="grid grid-cols-2 gap-2">
          {REFERRAL_MILESTONES.map(m => {
            const unlocked = totalReferredCount >= m.minInvites
            return (
              <div
                key={m.tier}
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                  unlocked
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
                    : 'bg-slate-100/60 dark:bg-white/[0.02] border-slate-200/50 dark:border-white/5 opacity-70'
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                    unlocked
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {unlocked ? <Icon name="check" size={13} /> : toPersianDigits(m.minInvites)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-black truncate">
                    {isFa ? m.titleFa : m.titleEn}
                  </div>
                  <div className="text-[9.5px] text-[var(--label-2)] truncate">
                    {isFa ? m.perkFa : m.perkEn}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
