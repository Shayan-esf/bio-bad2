import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'

function formatToman(n) {
  if (!n && n !== 0) return '–'
  return toPersianDigits(Number(n).toLocaleString('fa-IR')) + ' تومان'
}

function formatCardNumber(card) {
  if (!card) return '–'
  const digits = String(card).replace(/\D/g, '')
  if (digits.length === 16) {
    return `${digits.slice(0, 4)}   ${digits.slice(4, 8)}   ${digits.slice(8, 12)}   ${digits.slice(12, 16)}`
  }
  return digits.replace(/(\d{4})(?=\d)/g, '$1   ')
}

export function openCoachProPaymentSheet({ config, defaultCycle = 'monthly', onSuccess }) {
  useUI.getState().openSheet(close => (
    <CoachProPaymentSheet
      config={config}
      defaultCycle={defaultCycle}
      close={close}
      onSuccess={onSuccess}
    />
  ))
}

export default function CoachProPaymentSheet({ config, defaultCycle = 'monthly', close, onSuccess }) {
  const toast = useUI(s => s.toast)
  const [cycle, setCycle] = useState(defaultCycle)
  const [refNumber, setRefNumber] = useState('')
  const [note, setNote] = useState('')
  const [receiptImage, setReceiptImage] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const pricing = config?.pricing || {}
  const festivalActive = Boolean(config?.festival?.active)
  const bankInfo = config?.bankInfo || {
    bankName: 'بانک سامان',
    cardNumber: '۶۲۱۹۸۶۱۰۱۲۳۴۵۶۷۸',
    cardHolder: 'شرکت بیوپاد سلامت',
    shabaNumber: '',
  }

  const price = cycle === 'halfYear'
    ? (festivalActive ? (pricing.proHalfYear?.totalFestival || 1200000) : (pricing.proHalfYear?.totalBase || 1450000))
    : (festivalActive ? (pricing.proMonthly?.festival || 232000) : (pricing.proMonthly?.base || 290000))

  const handleCopy = async text => {
    try {
      await navigator.clipboard.writeText(text.replace(/\s+/g, ''))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast?.('امکان کپی در این مرورگر وجود ندارد')
    }
  }

  const handleFileChange = e => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('حجم فایل نباید بیشتر از ۵ مگابایت باشد')
      return
    }
    setError('')
    const reader = new FileReader()
    reader.onload = ev => {
      setReceiptImage(ev.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!receiptImage) {
      setError('لطفاً تصویر فیش واریزی را بارگذاری کنید')
      return
    }
    if (!refNumber.trim()) {
      setError('لطفاً شماره پیگیری یا ارجاع واریز را وارد کنید')
      return
    }

    setBusy(true)
    setError('')
    try {
      const res = await api('/api/coach/subscription/request-pro', {
        method: 'POST',
        body: JSON.stringify({
          cycle,
          amount: price,
          receiptImage,
          refNumber: refNumber.trim(),
          note: note.trim(),
        }),
      })

      if (res?.ok) {
        toast?.('فیش واریزی ارسال شد و در صف بررسی ادمین قرار گرفت 🚀')
        onSuccess?.(res.request)
        close?.()
      } else {
        setError(res?.error || 'خطا در ثبت درخواست')
      }
    } catch (err) {
      setError(err?.message || 'خطا در برقراری ارتباط با سرور')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div dir="rtl" className="flex flex-col gap-4 p-4 text-[var(--label)] sm:p-5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
        <div className="flex items-center gap-2">
          <span
            className="grid h-9 w-9 place-items-center rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg, var(--brand-blue), #3b82f6)' }}
          >
            <Icon name="sparkles" size={16} />
          </span>
          <div>
            <h3 className="text-[14px] font-black">ارتقا به اشتراک PRO (کارت‌به‌کارت)</h3>
            <p className="text-[10.5px] font-bold text-[var(--label-3)]">
              درگاه موقتاً غیرفعال است؛ لطفاً مبلغ را کارت‌به‌کارت و فیش را ارسال نمایید.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={close}
          className="grid h-8 w-8 place-items-center rounded-lg text-[var(--label-3)] hover:bg-[var(--surface-2)]"
        >
          <Icon name="close" size={16} />
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-rose-500/10 px-3 py-2 text-[11px] font-bold text-rose-600 dark:text-rose-400">
          <Icon name="alertCircle" size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Cycle selection */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[11px] font-black text-[var(--label-2)]">انتخاب دوره اشتراک:</label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setCycle('monthly')}
            className={`flex flex-col items-center justify-center rounded-2xl border p-3 transition-colors ${
              cycle === 'monthly'
                ? 'border-[var(--brand-blue)] bg-[var(--surface-2)] text-[var(--brand-blue)] font-black'
                : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-bold'
            }`}
          >
            <span className="text-[12px]">اشتراک ۱ ماهه</span>
            <span className="mt-1 text-[11px] font-mono text-[var(--label-2)]">
              {formatToman(festivalActive ? (pricing.proMonthly?.festival || 232000) : (pricing.proMonthly?.base || 290000))}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setCycle('halfYear')}
            className={`relative flex flex-col items-center justify-center rounded-2xl border p-3 transition-colors ${
              cycle === 'halfYear'
                ? 'border-[var(--brand-blue)] bg-[var(--surface-2)] text-[var(--brand-blue)] font-black'
                : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-bold'
            }`}
          >
            <span className="absolute -top-2 end-2 rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-black text-white">
              به‌صرفه
            </span>
            <span className="text-[12px]">اشتراک ۶ ماهه</span>
            <span className="mt-1 text-[11px] font-mono text-[var(--label-2)]">
              {formatToman(festivalActive ? (pricing.proHalfYear?.totalFestival || 1200000) : (pricing.proHalfYear?.totalBase || 1450000))}
            </span>
          </button>
        </div>
      </div>

      {/* Premium Realistic Bank Card */}
      <div
        className="relative overflow-hidden rounded-3xl p-5 text-white shadow-xl transition-all select-none border border-white/10"
        style={{
          background: 'linear-gradient(135deg, #0b1329 0%, #172554 48%, #1e3a8a 100%)',
          boxShadow: '0 12px 32px -4px rgba(15, 23, 42, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
        }}
      >
        {/* Glow & mesh blur elements */}
        <span
          className="pointer-events-none absolute -end-12 -top-12 h-36 w-36 rounded-full blur-2xl opacity-40"
          style={{ background: 'radial-gradient(circle, #38bdf8 0%, transparent 70%)' }}
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -start-10 -bottom-10 h-36 w-36 rounded-full blur-2xl opacity-30"
          style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        {/* Top bar: Bank Name, Shetab badge */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 ring-1 ring-white/15 backdrop-blur-md">
              <Icon name="creditCard" size={15} className="text-sky-300" />
            </span>
            <div className="flex flex-col">
              <span className="text-[12.5px] font-black tracking-tight text-white drop-shadow-sm">
                {bankInfo.bankName || 'بانک مقصد'}
              </span>
              <span className="text-[8.5px] font-bold text-white/60 tracking-wider">
                عضو شبکه شتاب
              </span>
            </div>
          </div>

          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[9.5px] font-black tracking-wide text-sky-200 ring-1 ring-white/15 backdrop-blur-md">
            کارت واریز پلتفرم
          </span>
        </div>

        {/* Chip & contactless wave + Copy button */}
        <div className="relative z-10 my-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* EMV Chip */}
            <div className="relative h-7 w-10 rounded-md overflow-hidden bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 p-0.5 shadow-md border border-amber-300/40">
              <div className="h-full w-full rounded-xs border border-amber-700/30 relative">
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[1px] bg-amber-800/40" />
                <div className="absolute inset-y-0 start-1/3 w-[1px] bg-amber-800/40" />
                <div className="absolute inset-y-0 end-1/3 w-[1px] bg-amber-800/40" />
              </div>
            </div>

            {/* Contactless wave icon */}
            <svg className="h-5 w-5 text-white/50 -rotate-90" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M8.5 16.5a5 5 0 0 1 0-9" />
              <path d="M12 19a8.5 8.5 0 0 1 0-14" />
              <path d="M15.5 21.5a12 12 0 0 1 0-19" />
            </svg>
          </div>

          {/* Quick Copy Pill Button */}
          <button
            type="button"
            onClick={() => handleCopy(bankInfo.cardNumber)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-black transition-all active:scale-95 cursor-pointer backdrop-blur-md ${
              copied
                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30 ring-1 ring-emerald-300'
                : 'bg-white/15 text-white hover:bg-white/25 ring-1 ring-white/25'
            }`}
          >
            <Icon name={copied ? 'check' : 'copy'} size={12} />
            <span>{copied ? 'شماره کارت کپی شد' : 'کپی شماره کارت'}</span>
          </button>
        </div>

        {/* 16-Digit Card Number Display */}
        <div className="relative z-10 my-1.5">
          <div
            dir="ltr"
            onClick={() => handleCopy(bankInfo.cardNumber)}
            className="cursor-pointer font-mono text-[17px] sm:text-[20px] font-black tracking-[0.16em] sm:tracking-[0.22em] text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] text-center py-1 transition-opacity hover:opacity-90"
            title="کلیک برای کپی شماره کارت"
          >
            {formatCardNumber(bankInfo.cardNumber)}
          </div>
        </div>

        {/* Cardholder name & amount payable */}
        <div className="relative z-10 mt-3 flex items-end justify-between border-t border-white/10 pt-2.5">
          <div className="flex flex-col">
            <span className="text-[9px] font-bold text-white/60">نام صاحب حساب:</span>
            <span className="text-[12.5px] font-black text-white drop-shadow-xs">
              {bankInfo.cardHolder || 'شرکت بیوپاد سلامت'}
            </span>
          </div>

          <div className="flex flex-col items-end">
            <span className="text-[9px] font-bold text-white/60">مبلغ قابل واریز:</span>
            <span className="text-[12.5px] font-mono font-black text-amber-300 drop-shadow-xs">
              {formatToman(price)}
            </span>
          </div>
        </div>

        {/* Shaba strip if present */}
        {bankInfo.shabaNumber && (
          <div className="relative z-10 mt-2.5 flex items-center justify-between rounded-xl bg-black/25 px-2.5 py-1.5 text-[10px] backdrop-blur-xs ring-1 ring-white/10">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-white/60 shrink-0">شماره شبا:</span>
              <span dir="ltr" className="font-mono text-white/90 truncate">{bankInfo.shabaNumber}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy(bankInfo.shabaNumber)}
              className="shrink-0 text-sky-300 hover:text-white ms-2 font-black cursor-pointer"
            >
              کپی شبا
            </button>
          </div>
        )}
      </div>

      {/* Slip Upload & Reference Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="mb-1 block text-[11px] font-black text-[var(--label-2)]">
            تصویر فیش واریزی یا اسکرین‌شات رسید: <span className="text-rose-500">*</span>
          </label>
          {receiptImage ? (
            <div className="relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2">
              <img src={receiptImage} alt="فیش واریزی" className="max-h-48 w-full rounded-lg object-contain" />
              <button
                type="button"
                onClick={() => setReceiptImage('')}
                className="absolute end-3 top-3 rounded-lg bg-black/60 p-1.5 text-white hover:bg-black/80"
                title="حذف و بارگذاری مجدد"
              >
                <Icon name="close" size={14} />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border)] bg-[var(--surface)] p-4 text-center transition-colors hover:border-[var(--brand-blue)]">
              <Icon name="camera" size={22} className="text-[var(--brand-blue)] mb-1" />
              <span className="text-[11.5px] font-black text-[var(--label)]">انتخاب تصویر فیش واریزی</span>
              <span className="mt-0.5 text-[9.5px] text-[var(--label-3)]">فرمت JPG یا PNG حداکثر ۵ مگابایت</span>
              <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            </label>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div>
            <label className="block text-[10.5px] font-black text-[var(--label-2)]">
              شماره پیگیری / ارجاع واریز: <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              dir="ltr"
              value={refNumber}
              onChange={e => setRefNumber(e.target.value)}
              placeholder="مثال: ۱۲۳۴۵۶۷۸"
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-mono font-bold text-[var(--label)] outline-hidden focus:border-[var(--brand-blue)]"
            />
          </div>
          <div>
            <label className="block text-[10.5px] font-black text-[var(--label-2)]">یادداشت برای ادمین (اختیاری):</label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="مثال: واریز از همراه بانک..."
              className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-[var(--brand-blue)]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={busy || !receiptImage || !refNumber.trim()}
          className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[12.5px] font-black text-white transition-transform active:scale-[0.98] disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, var(--brand-blue), #3b82f6)' }}
        >
          {busy ? (
            <span>در حال ارسال درخواست...</span>
          ) : (
            <>
              <Icon name="check" size={15} />
              <span>ثبت و ارسال فیش جهت بررسی ادمین</span>
            </>
          )}
        </button>
      </form>
    </div>
  )
}
