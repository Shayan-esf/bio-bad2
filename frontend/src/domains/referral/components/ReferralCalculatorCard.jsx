import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calcMilestoneProgress, REFERRAL_MILESTONES } from '../lib/referral-model.js'

const PRESET_INVITES = [1, 3, 5, 10, 15]

export default function ReferralCalculatorCard({ isFa = true }) {
  const [targetInvites, setTargetInvites] = useState(5)

  const progress = calcMilestoneProgress(targetInvites)
  const currentTier = progress.currentMilestone || REFERRAL_MILESTONES[0]

  // Approximate reward calculation: 1 token per invite
  const calculatedTokens = targetInvites
  const freeDays = targetInvites >= 10 ? 180 : (targetInvites >= 5 ? 90 : (targetInvites >= 3 ? 30 : 7))
  const freePlanName = targetInvites >= 5 ? (isFa ? 'پلن VIP' : 'VIP Plan') : (targetInvites >= 3 ? (isFa ? 'پلن حرفه‌ای Pro' : 'Pro Plan') : (isFa ? 'پلن پلاس' : 'Plus Plan'))

  return (
    <div className="rounded-3xl p-5 bg-gradient-to-br from-white via-white/95 to-amber-50/40 dark:from-[var(--surface-card)] dark:via-[var(--surface-card)] dark:to-amber-950/20 border border-amber-500/20 dark:border-amber-400/15 shadow-sm space-y-4">
      {/* Title & Badge */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <Icon name="sparkles" size={17} />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-[var(--label)]">
              {isFa ? 'محاسبه‌گر هوشمند پاداش و جوایز' : 'Reward Value Simulator'}
            </h3>
            <p className="text-[11px] text-[var(--label-2)]">
              {isFa ? 'تعداد دوستان فرضی را انتخاب کنید و پاداش دریافتی را ببینید' : 'Choose invite count to simulate unlocked perks'}
            </p>
          </div>
        </div>
        <span
          className="text-[10.5px] font-black px-2.5 py-1 rounded-full text-white shadow-xs"
          style={{ backgroundColor: currentTier.color }}
        >
          {isFa ? `سطح ${currentTier.badgeFa}` : `${currentTier.badgeEn} Tier`}
        </span>
      </div>

      {/* Preset Count Selector Pills */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] mb-2">
          <span>{isFa ? 'هدف دعوت دوستان:' : 'Target Invites:'}</span>
          <span className="text-amber-600 dark:text-amber-400 font-black text-sm">
            {isFa ? `${toPersianDigits(targetInvites)} نفر` : `${targetInvites} friends`}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {PRESET_INVITES.map(count => (
            <button
              key={count}
              type="button"
              onClick={() => setTargetInvites(count)}
              className={`flex-1 py-1.5 rounded-xl font-black text-xs transition-all ${
                targetInvites === count
                  ? 'bg-amber-500 text-slate-950 shadow-sm scale-105'
                  : 'bg-[var(--surface-sunken)] text-[var(--label-2)] hover:bg-[var(--surface-highlight)]'
              }`}
            >
              {isFa ? toPersianDigits(count) : count}
            </button>
          ))}
        </div>
      </div>

      {/* Real-time Calculation Result Tiles */}
      <div className="grid grid-cols-3 gap-2.5 pt-1">
        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-center">
          <div className="text-[10px] font-bold text-[var(--label-2)]">
            {isFa ? 'توکن قابل دریافت' : 'Tokens Earned'}
          </div>
          <div className="text-lg font-black text-amber-600 dark:text-amber-400 mt-0.5">
            {isFa ? `${toPersianDigits(calculatedTokens)} توکن` : `${calculatedTokens} Tokens`}
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-center">
          <div className="text-[10px] font-bold text-[var(--label-2)]">
            {isFa ? 'اشتراک رایگان هدیه' : 'Free Subscription'}
          </div>
          <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-0.5">
            {isFa ? `${toPersianDigits(freeDays)} روز` : `${freeDays} Days`}
          </div>
        </div>

        <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-center">
          <div className="text-[10px] font-bold text-[var(--label-2)]">
            {isFa ? 'تخفیف دوستان شما' : 'Friends Discount'}
          </div>
          <div className="text-lg font-black text-sky-600 dark:text-sky-400 mt-0.5">
            {isFa ? `${toPersianDigits(20)}٪` : '20% OFF'}
          </div>
        </div>
      </div>

      {/* Perk Highlight Description */}
      <div className="p-3 rounded-2xl bg-[var(--surface-sunken)] border border-[var(--separator)]/50 flex items-center gap-2.5">
        <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
          <Icon name="check" size={13} />
        </div>
        <div className="text-xs font-bold text-[var(--label)] leading-relaxed">
          {isFa
            ? `با دعوت ${toPersianDigits(targetInvites)} نفر، دسترسی رایگان به ${freePlanName} و تمامی قابلیت‌های آنالیز هوش مصنوعی بیوپاد برای شما باز می‌شود!`
            : `Inviting ${targetInvites} friends unlocks free ${freePlanName} with full AI Coach & health analytics!`}
        </div>
      </div>
    </div>
  )
}
