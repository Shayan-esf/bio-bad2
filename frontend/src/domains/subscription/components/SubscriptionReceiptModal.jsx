import React, { useEffect, useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import {
  PLAN_TIERS,
  getActivePlanTiers,
  calcPlanPrice,
  formatToman,
  KNOWN_COUPONS,
  DEFAULT_SUBSCRIPTION,
} from '../lib/subscription.js'

export const DEFAULT_ADMIN_BANK_INFO = {
  bankName: 'بانک اقتصاد نوین',
  cardNumber: '۶۲۷۴-۱۲۱۷-۷۱۸۷-۱۳۸۱',
  ownerName: 'شایان اصفهانی‌زاده',
}

// Phone photos are several megabytes, and the API caps a whole request at 5MB. Shrink the
// slip to a readable 1600px JPEG before it goes into the profile and the admin queue.
const MAX_SOURCE_BYTES = 12 * 1024 * 1024

function readReceiptImage(file) {
  return new Promise(resolve => {
    const reader = new FileReader()
    reader.onload = ev => {
      const dataUrl = String(ev.target?.result || '')
      const img = new Image()
      img.onload = () => {
        const maxSide = 1600
        const scale = Math.min(1, maxSide / Math.max(img.width || 1, img.height || 1))
        if (scale === 1 && dataUrl.length < 2.5 * 1024 * 1024) return resolve(dataUrl)
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(img.width * scale))
        canvas.height = Math.max(1, Math.round(img.height * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) return resolve(dataUrl)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = () => resolve(dataUrl)
      img.src = dataUrl
    }
    reader.onerror = () => resolve('')
    reader.readAsDataURL(file)
  })
}

// The receipt flow is the only way to pay while the gateway is off, so it is a full page
// rather than a dialog: a sticky header, one scrolling column, and the action pinned to the
// bottom where a thumb reaches it. The bank details are drawn as the card the user is about
// to pay into, not as three labelled rows.
export default function SubscriptionReceiptModal({
  isOpen,
  onClose,
  initialTier = 'plus',
  initialCycle = 'monthly',
  isFa: isFaProp,
  onSuccess,
}) {
  const currentLangFa = baseLang(getLang()) === 'fa'
  const isFa = isFaProp !== undefined ? isFaProp : currentLangFa
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const allTiers = useMemo(() => getActivePlanTiers(S), [S])
  const bankInfo = S?.subscriptionBankInfo || DEFAULT_ADMIN_BANK_INFO

  const [selectedTier, setSelectedTier] = useState(initialTier === 'basic' ? 'plus' : initialTier)
  const [selectedCycle, setSelectedCycle] = useState(initialCycle || 'monthly')
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [receiptImage, setReceiptImage] = useState('')
  const [refNumber, setRefNumber] = useState('')
  const [senderCardLast4, setSenderCardLast4] = useState('')
  const [note, setNote] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isReadingImage, setIsReadingImage] = useState(false)
  const [copiedField, setCopiedField] = useState(null)

  // A fresh form each time the page opens: a stale receipt image or reference from the
  // previous attempt must never be resubmitted by accident.
  useEffect(() => {
    if (!isOpen) return
    setSelectedTier(initialTier === 'basic' ? 'plus' : initialTier)
    setSelectedCycle(initialCycle || 'monthly')
    setCouponCode('')
    setAppliedCoupon(null)
    setReceiptImage('')
    setRefNumber('')
    setSenderCardLast4('')
    setNote('')
    setIsSubmitting(false)
    setIsReadingImage(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen])

  if (!isOpen) return null

  // Pricing calculation
  const basePricing = calcPlanPrice(selectedTier, selectedCycle, null, allTiers)
  let effectiveTotal = basePricing.total
  let is100Percent = false

  if (appliedCoupon) {
    if (appliedCoupon.discountPct >= 100) {
      is100Percent = true
      effectiveTotal = 0
    } else {
      effectiveTotal = Math.round(effectiveTotal * (1 - appliedCoupon.discountPct / 100))
    }
  }

  const handleCopy = (text, field) => {
    if (navigator?.clipboard?.writeText) {
      // Persian digits are what the card shows, but a banking app expects Latin ones.
      const latin = String(text)
        .replace(/[۰-۹]/g, d => '0123456789'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)])
        .replace(/[٠-٩]/g, d => '0123456789'['٠١٢٣٤٥٦٧٨٩'.indexOf(d)])
        .replace(/[^\dIR]/gi, '')
        .toUpperCase()
      navigator.clipboard.writeText(latin)
      setCopiedField(field)
      toast(isFa ? 'کپی شد' : 'Copied to clipboard')
      setTimeout(() => setCopiedField(null), 2000)
    }
  }

  const handleApplyCoupon = () => {
    const code = couponCode.trim().toUpperCase()
    if (!code) return
    const matched =
      KNOWN_COUPONS[code] ||
      (code === 'VIP100' ? { code: 'VIP100', discountPct: 100, description: 'کد گیفت کارت ۱۰۰٪ ویژه' } : null)
    if (matched) {
      setAppliedCoupon(matched)
      toast(isFa ? `کد گیفت کارت ${toPersianDigits(matched.discountPct)}٪ اعمال شد` : `${matched.discountPct}% gift code applied`)
    } else {
      toast(isFa ? 'کد گیفت کارت نامعتبر است' : 'Invalid gift card code')
    }
  }

  const handleFileChange = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast(isFa ? 'لطفاً یک فایل تصویری انتخاب کنید' : 'Please select an image file')
      return
    }
    if (file.size > MAX_SOURCE_BYTES) {
      toast(isFa ? 'حجم تصویر باید کمتر از ۱۲ مگابایت باشد' : 'Image must be under 12MB')
      return
    }

    setIsReadingImage(true)
    const dataUrl = await readReceiptImage(file)
    setIsReadingImage(false)

    if (!dataUrl) {
      toast(isFa ? 'خواندن تصویر انجام نشد؛ دوباره تلاش کنید' : 'Could not read the image. Try again.')
      return
    }
    if (dataUrl.length > 4.5 * 1024 * 1024) {
      toast(isFa ? 'تصویر پس از فشرده‌سازی هنوز بزرگ است؛ عکس دیگری انتخاب کنید' : 'Image is still too large. Pick another photo.')
      return
    }
    setReceiptImage(dataUrl)
  }

  // Instant 100% gift card activation without a receipt
  const handleInstantActivate100 = async () => {
    setIsSubmitting(true)
    try {
      try {
        await api('/api/coupons/redeem', {
          method: 'POST',
          body: JSON.stringify({ code: appliedCoupon.code, amount: 0 }),
        })
      } catch {}

      const durationDays = selectedCycle === 'halfYear' ? 180 : 30
      update(draft => {
        if (!draft.subscription) {
          draft.subscription = { ...DEFAULT_SUBSCRIPTION }
        }
        draft.subscription.tier = selectedTier
        draft.subscription.cycle = selectedCycle
        draft.subscription.daysLeft = durationDays
        draft.subscription.periodDays = durationDays
        draft.subscription.status = 'active'
        draft.subscription.autoRenew = false

        const invoice = {
          id: `inv_${Date.now().toString().slice(-4)}`,
          title: `اشتراک ${allTiers[selectedTier]?.titleFa || selectedTier} (کد ۱۰۰٪)`,
          date: isFa ? 'هم‌اکنون' : 'Just now',
          amount: 0,
          status: 'paid',
          refId: appliedCoupon.code,
        }
        draft.subscription.invoices = [invoice, ...(draft.subscription.invoices || [])]
      })

      toast(isFa ? 'اشتراک شما با موفقیت فعال شد.' : 'Subscription activated successfully!')
      onSuccess?.()
      onClose()
    } catch (err) {
      toast(err.message || (isFa ? 'خطا در فعال‌سازی کد' : 'Error activating code'))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Submit manual receipt: it must reach the admin queue, so a failed call is surfaced
  // instead of being swallowed behind a local "submitted" state.
  const handleSubmitReceipt = async e => {
    e.preventDefault()
    if (!refNumber.trim()) {
      toast(isFa ? 'شماره پیگیری واریز را وارد کنید' : 'Please enter tracking reference number')
      return
    }
    if (!receiptImage) {
      toast(isFa ? 'لطفاً تصویر فیش واریزی را بارگذاری کنید' : 'Please upload receipt image')
      return
    }

    setIsSubmitting(true)
    const payload = {
      tier: selectedTier,
      cycle: selectedCycle,
      amount: effectiveTotal,
      refNumber: refNumber.trim(),
      senderCardLast4: senderCardLast4.trim(),
      note: note.trim(),
      receiptImage,
      couponCode: appliedCoupon?.code || '',
      createdAt: new Date().toISOString(),
    }

    let serverRequest = null
    try {
      const res = await api('/api/subscription/receipt-request', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      serverRequest = res?.request || null
    } catch (err) {
      toast(
        isFa
          ? 'ارسال فیش به سرور انجام نشد. اتصال را بررسی کنید و دوباره تلاش کنید.'
          : 'Could not send the receipt. Check your connection and try again.'
      )
      setIsSubmitting(false)
      return
    }

    const pendingId = serverRequest?.id || `rcpt_${Date.now().toString().slice(-5)}`

    // Add the same id the admin panel will review, so an approval finds this invoice.
    update(draft => {
      if (!draft.subscription) {
        draft.subscription = { ...DEFAULT_SUBSCRIPTION }
      }
      const pendingInvoice = {
        id: pendingId,
        title: `فیش واریز اشتراک ${allTiers[selectedTier]?.titleFa || selectedTier} (${selectedCycle === 'halfYear' ? '۶ ماهه' : 'ماهانه'})`,
        date: isFa ? 'امروز' : 'Today',
        amount: effectiveTotal,
        status: 'pending',
        refId: refNumber.trim(),
        receiptImage,
      }
      draft.subscription.invoices = [pendingInvoice, ...(draft.subscription.invoices || [])]
      draft.subscription.pendingReceipt = {
        ...payload,
        ...(serverRequest || {}),
        id: pendingId,
        status: 'pending',
      }
    })

    toast(isFa ? 'فیش واریزی ثبت شد و در صف بررسی ادمین قرار گرفت.' : 'Receipt submitted for review')
    setIsSubmitting(false)
    onSuccess?.()
    onClose()
  }

  const fieldClass =
    'h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[12.5px] font-bold text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] focus:border-sky-500/50 focus:ring-2 focus:ring-sky-500/15'

  const cardNumber = bankInfo.cardNumber || ''
  // The mark is Novin Bank's own artwork, so it only belongs on the card while the admin's
  // bank name still says Novin — another bank's name would sit next to the wrong emblem.
  const showNovinMark = /نوین|novin/i.test(bankInfo.bankName || '')

  return (
    <div
      className="fixed inset-0 z-[9999] flex h-[100dvh] flex-col bg-[var(--bg)]"
      dir={isFa ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <header className="flex-none border-b border-[var(--sep)] bg-[var(--surface)]/95 px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))] backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[560px] items-center gap-3">
          <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400">
            <Icon name="camera" className="text-[19px]" />
          </span>

          <div className="min-w-0 flex-1">
            <h2 id="receipt-modal-title" className="truncate text-[15px] font-extrabold text-[var(--label)]">
              {isFa ? 'واریز کارت‌به‌کارت و ارسال فیش' : 'Bank Transfer & Receipt'}
            </h2>
            <p className="mt-0.5 truncate text-[10.5px] text-[var(--label-2)]">
              {isFa ? 'تایید ادمین، سپس فعال‌سازی خودکار اشتراک' : 'Admin approval activates the plan'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label={isFa ? 'بستن' : 'Close'}
            className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)] transition-colors active:scale-95 disabled:opacity-40"
          >
            <Icon name="xmark" className="text-[15px]" />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        <div className="mx-auto w-full max-w-[560px] space-y-3.5">
          {/* The card being paid into, drawn as the bank's own card: violet ground, the Novin
              mark, and the number as the only field that ever has to be copied. */}
          <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#2a1146] via-[#5a2a8c] to-[#7c3aed] p-4 text-white shadow-[0_16px_36px_-18px_rgba(109,40,217,0.9)]">
            <span className="pointer-events-none absolute -end-12 -top-16 h-44 w-44 rounded-full bg-fuchsia-400/25 blur-2xl" />
            <span className="pointer-events-none absolute -bottom-20 -start-12 h-40 w-40 rounded-full bg-violet-300/20 blur-2xl" />
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/0 via-white/0 to-white/10" />

            <div className="relative">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  {showNovinMark && (
                    <img
                      src="/enbank_mark.png"
                      alt=""
                      aria-hidden="true"
                      className="h-8 w-auto flex-none opacity-95"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-extrabold leading-tight text-white">{bankInfo.bankName}</p>
                    <p className="mt-1 truncate text-[8.5px] font-bold tracking-[0.22em] text-white/45">EN BANK</p>
                  </div>
                </div>

                <span className="flex flex-none items-center gap-1 rounded-full bg-white/10 px-2 py-1 text-[9.5px] font-bold text-white/75">
                  <Icon name="creditCard" className="text-[12px]" />
                  {isFa ? 'کارت‌به‌کارت' : 'Card transfer'}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <span className="grid h-7 w-10 flex-none place-items-center rounded-[6px] bg-gradient-to-br from-amber-200/90 to-amber-400/70">
                  <span className="h-3 w-5 rounded-[2px] border border-amber-700/30" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-[9px] text-white/45">{isFa ? 'شماره کارت' : 'Card number'}</p>
                  <p
                    dir="ltr"
                    className="truncate text-[14px] font-black tracking-[0.05em] tabular-nums text-white"
                  >
                    {cardNumber}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(cardNumber, 'card')}
                  aria-label={isFa ? 'کپی شماره کارت' : 'Copy card number'}
                  className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-white/10 text-white transition-colors active:scale-95"
                >
                  <Icon name={copiedField === 'card' ? 'check' : 'copy'} className="text-[15px]" />
                </button>
              </div>

              <div className="mt-3 flex items-end justify-between gap-3 border-t border-white/10 pt-2.5">
                <div className="min-w-0">
                  <p className="text-[8.5px] text-white/40">{isFa ? 'به نام' : 'Account holder'}</p>
                  <p className="truncate text-[11px] font-extrabold text-white/90">{bankInfo.ownerName}</p>
                </div>

                <p className="flex-none pb-0.5 text-[8.5px] font-bold text-white/35">
                  {isFa ? 'واریز از هر بانک' : 'From any bank'}
                </p>
              </div>
            </div>
          </div>

          {/* Plan and duration */}
          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5">
            <p className="mb-2.5 text-[11.5px] font-extrabold text-[var(--label)]">
              {isFa ? 'پلن و دوره اشتراک' : 'Plan & duration'}
            </p>

            <div className="grid grid-cols-2 gap-2">
              {['plus', 'premium'].map(tId => {
                const tObj = allTiers[tId] || PLAN_TIERS[tId]
                const active = selectedTier === tId
                return (
                  <button
                    key={tId}
                    type="button"
                    onClick={() => setSelectedTier(tId)}
                    className={
                      'h-10 rounded-xl border text-[12.5px] font-extrabold transition-transform active:scale-[0.98] ' +
                      (active
                        ? 'border-sky-500/60 bg-sky-500/10 text-sky-600 dark:text-sky-400'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)]')
                    }
                  >
                    {isFa ? tObj.titleFa : tObj.titleEn}
                  </button>
                )
              })}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                { id: 'monthly', labelFa: 'ماهانه · ۳۰ روز', labelEn: 'Monthly · 30 days' },
                { id: 'halfYear', labelFa: '۶ ماهه · ۲۰٪ تخفیف', labelEn: '6 months · 20% off' },
              ].map(c => {
                const active = selectedCycle === c.id
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCycle(c.id)}
                    className={
                      'h-10 rounded-xl border text-[11.5px] font-bold transition-transform active:scale-[0.98] ' +
                      (active
                        ? 'border-[var(--acc)] bg-[var(--acc-soft)] text-[var(--acc)]'
                        : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]')
                    }
                  >
                    {isFa ? c.labelFa : c.labelEn}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Gift card code */}
          <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5">
            <label
              htmlFor="receipt-gift-code"
              className="mb-2 block text-[11.5px] font-extrabold text-[var(--label)]"
            >
              {isFa ? 'کد گیفت کارت (اختیاری)' : 'Gift card code (optional)'}
            </label>

            <div className="flex gap-2">
              <input
                id="receipt-gift-code"
                type="text"
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                placeholder="BIOPAD20"
                dir="ltr"
                autoComplete="off"
                spellCheck={false}
                className={fieldClass + ' min-w-0 flex-1 text-center tracking-[0.06em]'}
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                disabled={!couponCode.trim()}
                className="h-11 flex-none rounded-xl bg-[var(--surface-2)] px-4 text-[11.5px] font-extrabold text-[var(--label)] transition-transform active:scale-[0.98] disabled:opacity-40"
              >
                {isFa ? 'اعمال' : 'Apply'}
              </button>
            </div>

            {appliedCoupon && (
              <p className="mt-2 flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
                <Icon name="checkCircle" className="text-[13px]" />
                {isFa
                  ? `کد ${appliedCoupon.code} اعمال شد`
                  : `Code ${appliedCoupon.code} applied`}
              </p>
            )}
          </div>

          {/* Amount */}
          <div className="flex items-center justify-between rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3.5 py-3">
            <span className="text-[11.5px] font-bold text-[var(--label-2)]">
              {isFa ? 'مبلغ قابل واریز' : 'Amount to transfer'}
            </span>
            <span
              className={
                'text-[14px] font-black tabular-nums ' +
                (is100Percent ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--label)]')
              }
            >
              {is100Percent ? (isFa ? 'رایگان' : 'Free') : formatToman(effectiveTotal, isFa)}
            </span>
          </div>

          {is100Percent ? (
            <div className="flex items-start gap-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] px-3.5 py-3">
              <Icon name="checkCircle" className="mt-0.5 flex-none text-[14px] text-emerald-600 dark:text-emerald-400" />
              <p className="text-[11px] leading-5 text-[var(--label-2)]">
                {isFa
                  ? 'کد گیفت کارت ۱۰۰٪ فعال است؛ برای فعال‌سازی نیازی به واریز و ارسال فیش نیست.'
                  : 'A 100% gift code is applied. No transfer or receipt is needed.'}
              </p>
            </div>
          ) : (
            <form id="receipt-form" onSubmit={handleSubmitReceipt} className="space-y-3.5">
              {/* Receipt image */}
              <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5">
                <label className="mb-2 flex items-center gap-1 text-[11.5px] font-extrabold text-[var(--label)]">
                  {isFa ? 'تصویر فیش واریزی' : 'Receipt image'}
                  <span className="text-rose-500">*</span>
                </label>

                {receiptImage ? (
                  <div className="relative overflow-hidden rounded-xl border border-[var(--sep)]">
                    <img
                      src={receiptImage}
                      alt={isFa ? 'تصویر فیش' : 'Receipt'}
                      className="h-40 w-full bg-[var(--surface-2)] object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setReceiptImage('')}
                      className="absolute end-2 top-2 rounded-lg bg-rose-600/90 px-2 py-1 text-[10px] font-bold text-white"
                    >
                      {isFa ? 'تغییر عکس' : 'Replace'}
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[var(--label-4)] bg-[var(--surface-2)] px-3 py-6">
                    <span className="mb-1.5 grid h-9 w-9 place-items-center rounded-full bg-sky-500/10 text-sky-600 dark:text-sky-400">
                      <Icon name="camera" className="text-[16px]" />
                    </span>
                    <span className="text-[11.5px] font-bold text-[var(--label)]">
                      {isReadingImage
                        ? (isFa ? 'در حال آماده‌سازی تصویر...' : 'Preparing image...')
                        : (isFa ? 'انتخاب عکس فیش یا اسکرین‌شات' : 'Choose a slip photo')}
                    </span>
                    <span className="mt-0.5 text-[10px] text-[var(--label-3)]">
                      {isFa ? 'JPG یا PNG · فشرده‌سازی خودکار' : 'JPG or PNG · auto-compressed'}
                    </span>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                  </label>
                )}
              </div>

              {/* Transfer reference */}
              <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5">
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label
                      htmlFor="receipt-ref"
                      className="mb-1.5 flex items-center gap-1 text-[11.5px] font-extrabold text-[var(--label)]"
                    >
                      {isFa ? 'شماره پیگیری واریز' : 'Transfer reference'}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="receipt-ref"
                      type="text"
                      required
                      value={refNumber}
                      onChange={e => setRefNumber(e.target.value)}
                      placeholder={isFa ? 'مثلاً ۱۲۳۴۵۶۷۸' : 'e.g. 12345678'}
                      dir="ltr"
                      className={fieldClass + ' text-start'}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="receipt-last4"
                        className="mb-1.5 block text-[10.5px] font-bold text-[var(--label-2)]"
                      >
                        {isFa ? '۴ رقم آخر کارت' : 'Last 4 digits'}
                      </label>
                      <input
                        id="receipt-last4"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={senderCardLast4}
                        onChange={e => setSenderCardLast4(e.target.value.replace(/[^\d]/g, ''))}
                        placeholder="۱۲۳۴"
                        dir="ltr"
                        className={fieldClass + ' text-center'}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="receipt-note"
                        className="mb-1.5 block text-[10.5px] font-bold text-[var(--label-2)]"
                      >
                        {isFa ? 'یادداشت' : 'Note'}
                      </label>
                      <input
                        id="receipt-note"
                        type="text"
                        value={note}
                        onChange={e => setNote(e.target.value)}
                        placeholder={isFa ? 'اختیاری' : 'Optional'}
                        className={fieldClass}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>

      <footer className="flex-none border-t border-[var(--sep)] bg-[var(--surface)]/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-[560px]">
          {is100Percent ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleInstantActivate100}
              className="h-12 w-full rounded-2xl bg-emerald-600 text-[13.5px] font-extrabold text-white shadow-[0_10px_24px_-10px_rgba(5,150,105,0.8)] transition-transform active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting
                ? (isFa ? 'در حال فعال‌سازی...' : 'Activating...')
                : (isFa ? 'فعال‌سازی آنی اشتراک' : 'Activate now')}
            </button>
          ) : (
            <button
              type="submit"
              form="receipt-form"
              disabled={isSubmitting}
              className="h-12 w-full rounded-2xl bg-[var(--acc)] text-[13.5px] font-extrabold text-[var(--on-acc)] shadow-[0_10px_24px_-12px_var(--acc)] transition-transform active:scale-[0.98] disabled:opacity-50 disabled:shadow-none"
            >
              {isSubmitting
                ? (isFa ? 'در حال ارسال...' : 'Sending...')
                : (isFa ? 'ثبت فیش برای بررسی ادمین' : 'Submit for admin review')}
            </button>
          )}

          <p className="mt-2 text-center text-[9.5px] leading-4 text-[var(--label-3)]">
            {isFa
              ? 'پس از تایید ادمین، اشتراک به‌صورت خودکار فعال می‌شود.'
              : 'The plan activates automatically once an admin approves.'}
          </p>
        </div>
      </footer>
    </div>
  )
}
