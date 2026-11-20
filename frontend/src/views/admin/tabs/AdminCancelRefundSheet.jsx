import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { fmtToman } from '@domains/shop/lib/format.js'
import { updateAdminOrderStatus } from '@domains/shop/lib/shop-api.js'

export default function AdminCancelRefundSheet({ order, onDone, close }) {
  const toast = useUI(s => s.toast)
  const [reason, setReason] = useState('درخواست مشتری')
  const [amount, setAmount] = useState(String(order?.total || ''))
  const [iban, setIban] = useState('')
  const [refNumber, setRefNumber] = useState('')
  const [isRefund, setIsRefund] = useState(order?.payment?.status === 'paid')
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    try {
      await updateAdminOrderStatus({
        orderId: order.id,
        status: 'cancelled',
        paymentStatus: isRefund ? 'refunded' : (order?.payment?.status || 'unpaid'),
        note: reason.trim(),
        refundDetails: isRefund ? {
          reason: reason.trim(),
          amount: Number(amount) || order.total,
          iban: iban.trim(),
          refNumber: refNumber.trim()
        } : undefined
      })
      toast('سفارش لغو شد و موجودی انبار بازگردانده شد')
      close?.()
      onDone?.()
    } catch (err) {
      toast(err?.message || 'لغو سفارش ناموفق بود')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-start" dir="rtl">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
          <Icon name="xmark" size={17} />
        </div>
        <div>
          <h3 className="text-[13px] font-black text-[var(--label)]">لغو سفارش و استرداد وجه</h3>
          <p className="text-[10px] font-medium text-[var(--label-3)]">شماره سفارش #{order.number} • مبلغ کل: {fmtToman(order.total)}</p>
        </div>
      </div>

      <div>
        <label className="block text-[10.5px] font-bold text-[var(--label-2)]">علت لغو سفارش</label>
        <select
          value={reason}
          onChange={e => setReason(e.target.value)}
          className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-rose-500"
        >
          <option value="درخواست مشتری">درخواست مشتری</option>
          <option value="عدم موجودی در انبار">عدم موجودی در انبار</option>
          <option value="عدم پرداخت و عدم هماهنگی">عدم پرداخت و عدم هماهنگی</option>
          <option value="نشانی یا مشخصات نامعتبر">نشانی یا مشخصات نامعتبر</option>
          <option value="انصراف قبل از ارسال">انصراف قبل از ارسال</option>
          <option value="مرجوعی کالا">مرجوعی کالا</option>
          <option value="سایر دلایل">سایر دلایل</option>
        </select>
      </div>

      <div className="flex items-center gap-2 rounded-xl bg-[var(--surface-2)] p-2">
        <input
          type="checkbox"
          id="isRefundCheck"
          checked={isRefund}
          onChange={e => setIsRefund(e.target.checked)}
          className="h-4 w-4 rounded accent-rose-600"
        />
        <label htmlFor="isRefundCheck" className="text-[11px] font-bold text-[var(--label)] cursor-pointer">
          ثبت استرداد وجه پرداختی (Refund)
        </label>
      </div>

      {isRefund && (
        <div className="space-y-2.5 rounded-2xl border border-rose-500/20 bg-rose-500/5 p-3">
          <div>
            <label className="block text-[10px] font-bold text-[var(--label-2)]">مبلغ استردادی (تومان)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="mt-1 h-8 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[var(--label-2)]">شماره شبا یا کارت خریدار</label>
            <input
              type="text"
              value={iban}
              onChange={e => setIban(e.target.value)}
              placeholder="IR... یا شماره ۱۶ رقمی کارت"
              dir="ltr"
              className="mt-1 h-8 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-mono font-bold text-[var(--label)] outline-hidden focus:border-rose-500"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold text-[var(--label-2)]">شماره پیگیری / مرجع بانکی استرداد</label>
            <input
              type="text"
              value={refNumber}
              onChange={e => setRefNumber(e.target.value)}
              placeholder="کد پیگیری تراکنش بانکی"
              dir="ltr"
              className="mt-1 h-8 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-mono font-bold text-[var(--label)] outline-hidden focus:border-rose-500"
            />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="flex h-10 w-full items-center justify-center rounded-xl bg-rose-600 text-[11.5px] font-black text-white transition hover:bg-rose-700 disabled:opacity-50"
      >
        {busy ? 'در حال ثبت…' : 'تأیید لغو سفارش'}
      </button>
    </form>
  )
}
