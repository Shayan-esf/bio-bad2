import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'

export default function ReferralOffersCatalog({
  offers = [],
  userTokens = 0,
  onRedeemSuccess,
  toast,
  isFa = true,
}) {
  const [redeemingId, setRedeemingId] = useState(null)

  const handleRedeem = (offer) => {
    const cost = Number(offer.tokensCost) || 1
    if (userTokens < cost) {
      toast(isFa ? `برای این آفر به ${toPersianDigits(cost)} توکن نیاز دارید` : `You need ${cost} tokens for this offer`)
      return
    }

    confirmSheet({
      title: isFa ? `دریافت ${offer.titleFa}` : `Redeem ${offer.titleEn}`,
      message: isFa
        ? `آیا از خرج ${toPersianDigits(cost)} توکن پاداش خود برای دریافت این اشتراک اطمینان دارید؟ این جایزه بلافاصله به روزهای اشتراک شما افزوده می‌شود.`
        : `Are you sure you want to spend ${cost} tokens to redeem this subscription reward?`,
      confirmText: isFa ? 'تایید و دریافت پاداش' : 'Confirm & Redeem',
      onConfirm: async () => {
        try {
          setRedeemingId(offer.id)
          const res = await api('/api/referrals/redeem-offer', {
            method: 'POST',
            body: JSON.stringify({ offerId: offer.id })
          })
          if (res?.ok) {
            toast(res.message || (isFa ? 'پاداش با موفقیت فعال شد!' : 'Reward activated!'))
            onRedeemSuccess?.(res)
          }
        } catch (err) {
          toast(err.message || (isFa ? 'خطا در فعال‌سازی پاداش' : 'Redemption failed'))
        } finally {
          setRedeemingId(null)
        }
      }
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Icon name="star" size={17} className="text-amber-500" />
            <span>{isFa ? 'استخر جوایز و خرج توکن‌ها' : 'Rewards Pool & Spend Tokens'}</span>
          </h3>
          <p className="text-xs text-[var(--label-2)] mt-0.5">
            {isFa ? 'توکن‌های به‌دست‌آمده از دعوت را برای پلن‌های اشتراک خرج کنید' : 'Redeem earned tokens for subscription plans'}
          </p>
        </div>
        <div className="px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-xs font-bold tabular-nums">
          {isFa ? `موجودی: ${toPersianDigits(userTokens)} توکن` : `Balance: ${userTokens} Tokens`}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {offers.map(offer => {
          const cost = Number(offer.tokensCost) || 1
          const canAfford = userTokens >= cost
          const isBusy = redeemingId === offer.id

          return (
            <div
              key={offer.id}
              className={`rounded-2xl p-4 border flex flex-col justify-between transition-all duration-300 relative overflow-hidden ${
                canAfford
                  ? 'bg-gradient-to-br from-white to-amber-500/5 dark:from-[var(--surface-card)] dark:to-amber-500/10 border-amber-500/30 shadow-sm hover:shadow-md'
                  : 'bg-white/60 dark:bg-[var(--surface-card)]/60 border-slate-200/60 dark:border-white/5 opacity-80'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-500 text-slate-950 shrink-0">
                    {isFa ? `${toPersianDigits(cost)} توکن` : `${cost} Tokens`}
                  </span>
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {isFa ? `${toPersianDigits(offer.days || 7)} روزه` : `${offer.days || 7} Days`}
                  </span>
                </div>

                <h4 className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                  {isFa ? offer.titleFa : offer.titleEn}
                </h4>
                <p className="text-[11px] text-[var(--label-2)] mt-1.5 leading-relaxed">
                  {isFa ? offer.descriptionFa : offer.descriptionEn}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/50 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => handleRedeem(offer)}
                  disabled={!canAfford || isBusy}
                  className={`w-full py-2 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                    canAfford
                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-sm'
                      : 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <Icon name={canAfford ? 'sparkles' : 'lock'} size={14} />
                  <span>
                    {isBusy
                      ? (isFa ? 'در حال فعال‌سازی…' : 'Redeeming…')
                      : canAfford
                        ? (isFa ? 'خرج توکن و دریافت' : 'Redeem Now')
                        : (isFa
                            ? `نیاز به ${toPersianDigits(cost - userTokens)} توکن دیگر`
                            : `Need ${cost - userTokens} more`)}
                  </span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
