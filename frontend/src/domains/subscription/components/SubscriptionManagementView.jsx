import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  PLAN_TIERS,
  getActivePlanTiers,
  KNOWN_COUPONS,
  DEFAULT_SUBSCRIPTION,
  effectiveSubscription,
} from '../lib/subscription.js'
import SubscriptionActivePlanCard from './SubscriptionActivePlanCard.jsx'
import SubscriptionBillingSection from './SubscriptionBillingSection.jsx'
import SubscriptionInvoiceHistory from './SubscriptionInvoiceHistory.jsx'
import SubscriptionAutoRenewModal from './SubscriptionAutoRenewModal.jsx'
import SubscriptionGiftCardModal from './SubscriptionGiftCardModal.jsx'
import SubscriptionReceiptModal from './SubscriptionReceiptModal.jsx'

export default function SubscriptionManagementView() {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const sub = effectiveSubscription(S?.subscription)
  const allTiers = getActivePlanTiers(S)
  const tier = allTiers[sub.tier] || allTiers.basic || PLAN_TIERS.basic
  const isBasic = sub.tier === 'basic'

  const [giftModalOpen, setGiftModalOpen] = useState(false)
  const [receiptModalOpen, setReceiptModalOpen] = useState(false)
  const [autoRenewModalOpen, setAutoRenewModalOpen] = useState(false)

  const pendingReceipt = !!(sub.pendingReceipt || (sub.invoices || []).find(inv => inv.status === 'pending'))

  // Remaining days percentage progress
  const daysTotal = Math.max(1, sub.periodDays || (sub.cycle === 'halfYear' ? 180 : 30))
  const daysLeft = Math.max(0, sub.daysLeft ?? (isBasic ? 0 : 30))
  const daysPassed = Math.max(0, daysTotal - daysLeft)
  const progressPct = Math.min(100, Math.round((daysPassed / daysTotal) * 100))

  const handleToggleAutoRenew = val => {
    if (!val) {
      // Prompt safety confirmation
      setAutoRenewModalOpen(true)
    } else {
      update(draft => {
        if (!draft.subscription) draft.subscription = { ...DEFAULT_SUBSCRIPTION }
        draft.subscription.autoRenew = true
      })
      toast(isFa ? 'تمدید خودکار اشتراک فعال شد' : 'Auto-renew turned on')
    }
  }

  const confirmTurnOffAutoRenew = () => {
    update(draft => {
      if (!draft.subscription) draft.subscription = { ...DEFAULT_SUBSCRIPTION }
      draft.subscription.autoRenew = false
    })
    setAutoRenewModalOpen(false)
    toast(
      isFa
        ? 'تمدید خودکار غیرفعال شد؛ اشتراک تا پایان دوره فعال است.'
        : 'Auto-renew disabled. Membership stays active until period end.'
    )
  }

  // Returns true when the code was accepted, so the gift card dialog can close itself.
  const applyGiftCard = async rawCode => {
    const code = rawCode.trim().toUpperCase()
    if (!code) return false

    // 1. Try redeeming as backend subscription activation code
    try {
      const res = await api('/api/subscription/redeem', {
        method: 'POST',
        body: JSON.stringify({ code }),
      })
      update(draft => {
        if (!draft.subscription) draft.subscription = { ...DEFAULT_SUBSCRIPTION }
        const next = draft.subscription
        next.tier = res.tier
        next.cycle = res.cycle || 'monthly'
        next.daysLeft = (next.daysLeft || 0) + res.durationDays
        next.periodDays = Math.max(next.periodDays || 0, res.durationDays)
        next.isTrial = false
        next.autoRenew = true
        const invoice = {
          id: `inv_${Date.now().toString().slice(-4)}`,
          title: `فعال‌سازی کد اشتراک ${res.code} (${toPersianDigits(res.durationDays)} روزه)`,
          date: isFa ? 'هم‌اکنون' : 'Just now',
          amount: 0,
          status: 'paid',
          refId: 'CODE-' + res.code,
        }
        next.invoices = [invoice, ...(next.invoices || [])]
      })
      toast(
        isFa
          ? `کد اشتراک فعال شد. ${toPersianDigits(res.durationDays)} روز اشتراک ${res.tier === 'premium' ? 'پریمیوم' : 'پلاس'} به حسابتان افزوده شد.`
          : res.message
      )
      return true
    } catch (err) {
      if (err.message && !err.message.includes('نامعتبر') && !err.message.includes('not found')) {
        toast(err.message)
        return false
      }
    }

    // 2. Fallback to promo gift codes
    const match =
      KNOWN_COUPONS[code] ||
      (code === 'VIP100' ? { code: 'VIP100', discountPct: 100, description: 'کد گیفت کارت ۱۰۰٪ ویژه' } : null)

    if (!match) {
      toast(isFa ? 'کد گیفت کارت نامعتبر است.' : 'Invalid gift card code.')
      return false
    }

    if (match.discountPct >= 100) {
      update(draft => {
        if (!draft.subscription) draft.subscription = { ...DEFAULT_SUBSCRIPTION }
        const next = draft.subscription
        next.tier = 'plus'
        next.cycle = 'monthly'
        next.daysLeft = (next.daysLeft || 0) + 30
        next.periodDays = Math.max(next.periodDays || 0, 30)
        next.isTrial = false
        next.status = 'active'
        const invoice = {
          id: `inv_${Date.now().toString().slice(-4)}`,
          title: `فعال‌سازی با کد گیفت کارت (${match.code})`,
          date: isFa ? 'هم‌اکنون' : 'Just now',
          amount: 0,
          status: 'paid',
          refId: match.code,
        }
        next.invoices = [invoice, ...(next.invoices || [])]
      })
      toast(isFa ? 'کد گیفت کارت اعمال شد و اشتراک فعال شد.' : 'Gift card code applied. Subscription activated.')
      return true
    }

    toast(
      isFa
        ? `کد گیفت کارت ${toPersianDigits(match.discountPct)}٪ ثبت شد. می‌توانید آن را در بخش ارسال فیش واریزی روی مبلغ اعمال کنید.`
        : `Gift code ${match.discountPct}% registered. Apply it on the bank transfer.`
    )
    setReceiptModalOpen(true)
    return true
  }

  return (
    <div
      className="subscription-management-view"
      style={{ direction: isFa ? 'rtl' : 'ltr', paddingBottom: 40 }}
    >
      <SubscriptionActivePlanCard
        isFa={isFa}
        tier={tier}
        sub={sub}
        isBasic={isBasic}
        daysLeft={daysLeft}
        progressPct={progressPct}
        onOpenPlans={() => nav('/subscription/plans')}
      />

      <SubscriptionBillingSection
        isFa={isFa}
        pendingReceipt={pendingReceipt}
        reminderOn={!!sub.autoRenew}
        onOpenReceipt={() => setReceiptModalOpen(true)}
        onOpenGiftCard={() => setGiftModalOpen(true)}
        onToggleReminder={handleToggleAutoRenew}
      />

      <SubscriptionInvoiceHistory isFa={isFa} invoices={sub.invoices || []} />

      <SubscriptionAutoRenewModal
        open={autoRenewModalOpen}
        isFa={isFa}
        onCancel={() => setAutoRenewModalOpen(false)}
        onConfirm={confirmTurnOffAutoRenew}
      />

      <SubscriptionGiftCardModal
        open={giftModalOpen}
        isFa={isFa}
        onClose={() => setGiftModalOpen(false)}
        onApply={applyGiftCard}
      />

      <SubscriptionReceiptModal
        isOpen={receiptModalOpen}
        onClose={() => setReceiptModalOpen(false)}
        isFa={isFa}
        initialTier={sub.tier !== 'basic' ? sub.tier : 'plus'}
        initialCycle={sub.cycle || 'monthly'}
      />
    </div>
  )
}
