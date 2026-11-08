import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate } from '@shared/lib/i18n/format.js'

export default function ReferralHistoryList({
  referrals = [],
  referralCode = '',
  referralTokens = 0,
  totalReferredCount = 0,
  isFa = true,
}) {
  const count = referrals?.length || totalReferredCount || 0

  return (
    <div className="rounded-3xl p-5 bg-white dark:bg-[var(--surface-card)] border border-slate-200/70 dark:border-white/10 shadow-sm space-y-4">
      {/* Header with Title and Summary Badges */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--separator)]/60 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center font-bold">
            <Icon name="users" size={17} />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-slate-100">
              {isFa ? 'کدهای ریفرال و افراد دعوت‌شده' : 'Referred Users & Codes'}
            </h3>
            <p className="text-[11px] text-[var(--label-2)]">
              {isFa
                ? 'فهرست کاربرانی که با کد یا لینک شما عضو شده‌اند'
                : 'Members registered using your referral code or link'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25 text-[11px] font-black inline-flex items-center gap-1">
            <span>🪙</span>
            <span>{isFa ? `${toPersianDigits(referralTokens)} توکن موجود` : `${referralTokens} Tokens`}</span>
          </span>

          <span className="px-2.5 py-1 rounded-full bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/25 text-[11px] font-black">
            {isFa ? `${toPersianDigits(count)} دعوت موفق` : `${count} Invited`}
          </span>
        </div>
      </div>

      {/* Main Content: List or Informative Empty State */}
      {!referrals || referrals.length === 0 ? (
        <div className="rounded-2xl p-6 bg-slate-50 dark:bg-white/[0.02] border border-dashed border-slate-300 dark:border-white/10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto text-xl">
            👥
          </div>

          <div className="space-y-1">
            <div className="text-xs font-black text-slate-800 dark:text-slate-200">
              {isFa ? 'هنوز کاربری با کد شما ثبت‌نام نکرده است' : 'No referred members registered yet'}
            </div>
            <p className="text-[11px] text-[var(--label-2)] max-w-sm mx-auto leading-relaxed">
              {isFa
                ? 'با ارسال کد اختصاصی خود به دوستان، نام آن‌ها و وضعیت توکن‌های اهدایی در این بخش نمایش داده می‌شود.'
                : 'Share your referral code. When friends join, their registration and awarded tokens will appear here.'}
            </p>
          </div>

          {/* Active Referral Code Banner in Empty State */}
          {referralCode && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-amber-500/30 text-xs shadow-xs">
              <span className="text-[10.5px] font-bold text-[var(--label-2)]">
                {isFa ? 'کد فعال شما برای اشتراک:' : 'Your active code:'}
              </span>
              <span className="font-mono font-black text-amber-600 dark:text-amber-400 text-sm tracking-wider">
                {referralCode}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2">
          {referrals.map((item, idx) => {
            const usedCode = item.referralCode || referralCode || 'BIOPOD-VIP'
            const initial = (item.name || 'ک')[0]
            const dateStr = item.createdAt ? fmtDate(item.createdAt) : ''

            return (
              <div
                key={item.id || idx}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-amber-500/30 transition-colors"
              >
                {/* User Info & Code Badge */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 flex items-center justify-center font-black text-sm shrink-0">
                    {initial}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-xs text-slate-900 dark:text-slate-100 truncate">
                        {item.name || (isFa ? 'کاربر دعوت‌شده' : 'Invited Member')}
                      </span>

                      {/* Code Used Tag */}
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-[10px] font-mono font-extrabold" dir="ltr">
                        <Icon name="tag" size={10} />
                        <span>{usedCode}</span>
                      </span>
                    </div>

                    <div className="text-[10px] text-[var(--label-2)] mt-0.5 flex items-center gap-2">
                      {dateStr && <span>{dateStr}</span>}
                      <span>•</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                        {isFa ? 'ثبت‌نام موفق' : 'Active Member'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Badges: Tokens & Discount */}
                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 text-[10px] font-black">
                    <Icon name="check" size={12} />
                    <span>{isFa ? '۲۰٪ تخفیف فعال' : '20% OFF applied'}</span>
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10.5px] font-black">
                    <span>🪙</span>
                    <span>{isFa ? '+۱ توکن پاداش' : '+1 Token'}</span>
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
