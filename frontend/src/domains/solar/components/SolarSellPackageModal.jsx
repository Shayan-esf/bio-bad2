import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { fmtTomanFa } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SheetShell } from '@domains/coaching/index.js'
import { SOLAR_PACKAGES } from '../lib/solar-model.js'

const n = value => toPersianDigits(value)
const METHODS = [
  { id: 'cash', labelFa: 'نقدی' },
  { id: 'card', labelFa: 'کارت به کارت' },
  { id: 'pos', labelFa: 'کارتخوان' },
  { id: 'online', labelFa: 'آنلاین' },
]

// Selling a package is a business event, not just an assignment: the price the coach actually took
// is what the ledger and the monthly revenue read.
export default function SolarSellPackageModal({ coachId, trainees = [], initialTraineeId = '', onSold, onClose, toast }) {
  const [traineeId, setTraineeId] = useState(initialTraineeId || trainees[0]?.id || '')
  const [packageId, setPackageId] = useState('steady')
  const [price, setPrice] = useState(String(SOLAR_PACKAGES[1]?.priceToman || ''))
  const [discountPct, setDiscountPct] = useState('')
  const [paid, setPaid] = useState(true)
  const [method, setMethod] = useState('cash')
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const selectedPackage = useMemo(() => SOLAR_PACKAGES.find(p => p.id === packageId) || SOLAR_PACKAGES[0], [packageId])
  const selectedTrainee = useMemo(() => trainees.find(t => t.id === traineeId) || null, [trainees, traineeId])

  const pickPackage = pkg => {
    setPackageId(pkg.id)
    setPrice(String(pkg.priceToman))
    setDiscountPct('')
  }

  // Discount and price mirror each other, exactly like the programme sheet: typing a percent derives
  // the price, typing a price keeps the percent as the note of how it was reached.
  const applyDiscount = raw => {
    const digits = raw.replace(/[^\d]/g, '')
    setDiscountPct(digits)
    const pct = Math.max(0, Math.min(90, Number(digits) || 0))
    if (pct > 0) setPrice(String(Math.round(selectedPackage.priceToman * (1 - pct / 100))))
    else setPrice(String(selectedPackage.priceToman))
  }

  const handleSubmit = async e => {
    e?.preventDefault()
    if (!traineeId) {
      setErrorMsg('لطفاً شاگرد را انتخاب کنید.')
      return
    }
    if (!(Number(price) > 0)) {
      setErrorMsg('مبلغ فروش را وارد کنید.')
      return
    }
    setSubmitting(true)
    setErrorMsg('')
    try {
      const res = await api('/api/coach/solar/sell-package', {
        method: 'POST',
        body: JSON.stringify({
          coachId,
          traineeId,
          packageId,
          price: Number(price),
          discountPct: Number(discountPct) || 0,
          paid,
          method,
        }),
      })
      if (res?.ok) {
        toast?.(`فروش ${selectedPackage.label} برای «${selectedTrainee?.name || 'شاگرد'}» ثبت شد.`)
        onSold?.(res.sale)
        onClose?.()
      } else {
        setErrorMsg(res?.error || 'خطا در ثبت فروش پکیج')
      }
    } catch (err) {
      setErrorMsg(err.message || 'خطا در ارتباط با سرور')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <SheetShell
      title="فروش پکیج سولار"
      subtitle="ثبت پرداخت شاگرد و افزودن جلسات به سهمیه"
      icon="calculator"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-right" dir="rtl">
        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-[11.5px] font-bold text-rose-600 dark:text-rose-400">
            <Icon name="alertTriangle" size={16} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
            شاگرد <span className="text-amber-500">*</span>
          </label>
          <select
            value={traineeId}
            onChange={e => setTraineeId(e.target.value)}
            className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-black text-[var(--label)] outline-none"
          >
            <option value="">-- انتخاب از لیست شاگردان --</option>
            {trainees.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">پکیج</label>
          <div className="grid grid-cols-3 gap-1.5">
            {SOLAR_PACKAGES.map(pkg => {
              const active = pkg.id === packageId
              return (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => pickPackage(pkg)}
                  aria-pressed={active}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-1 transition-colors ${
                    active
                      ? 'border-amber-500 bg-amber-500 text-stone-950'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  <span className="text-[12px] font-black">{n(pkg.sessions)} جلسه</span>
                  <span className="mt-0.5 text-[9.5px] font-bold opacity-80">{n(pkg.perWeek)} در هفته</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">مبلغ فروش (تومان)</label>
            <input
              type="text"
              inputMode="numeric"
              value={price}
              onChange={e => setPrice(e.target.value.replace(/[^\d]/g, ''))}
              placeholder={n(selectedPackage.priceToman)}
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-black text-[var(--label)] outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-extrabold text-[var(--label-2)]">تخفیف (٪)</label>
            <input
              type="text"
              inputMode="numeric"
              value={discountPct}
              onChange={e => applyDiscount(e.target.value)}
              placeholder="۰"
              className="w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-black text-[var(--label)] outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5">
          <span className="text-[11.5px] font-black text-[var(--label)]">
            مبلغ نهایی: {fmtTomanFa(Number(price) || 0)} تومان
          </span>
          <button
            type="button"
            onClick={() => setPaid(v => !v)}
            role="switch"
            aria-checked={paid}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10.5px] font-black transition-colors ${
              paid
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                : 'border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-400'
            }`}
          >
            <Icon name={paid ? 'checkCircle' : 'clock'} size={12} />
            {paid ? 'پرداخت شد' : 'پرداخت نشده'}
          </button>
        </div>

        <div>
          <label className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">روش پرداخت</label>
          <div className="flex flex-wrap gap-1.5">
            {METHODS.map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethod(m.id)}
                className={`min-h-9 rounded-xl border px-3 text-[11px] font-black transition-colors ${
                  method === m.id
                    ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-400'
                    : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                }`}
              >
                {m.labelFa}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] py-2.5 text-[12px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-2 flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 py-2.5 text-[12px] font-black text-stone-950 transition-transform active:scale-95 disabled:opacity-50"
          >
            <Icon name={submitting ? 'repeat' : 'check'} size={15} className={submitting ? 'animate-spin' : ''} />
            <span>{submitting ? 'در حال ثبت فروش...' : 'ثبت فروش و افزودن جلسات'}</span>
          </button>
        </div>
      </form>
    </SheetShell>
  )
}
