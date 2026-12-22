import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { orderStatusMeta, paymentMeta, canCancelOrder } from '../lib/order-status.js'

export function StatCard({ label, value, tint = 'text-[var(--label)]' }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-center shadow-2xs">
      <div className={`text-[14px] font-black leading-6 ${tint}`}>{value}</div>
      <div className="mt-0.5 text-[9px] font-bold text-[var(--label-3)]">{label}</div>
    </div>
  )
}

export function StatusChip({ status }) {
  const meta = orderStatusMeta(status)
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-0.5 text-[10px] font-black ${meta.chip}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  )
}

export function PaymentChip({ order }) {
  const meta = paymentMeta(order.payment?.status)
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 py-0.5 text-[9.5px] font-black ${meta.chip}`}>
      <Icon name="creditCard" size={10} />
      {order.payment?.status === 'paid' ? 'پرداخت شده' : order.payment?.status === 'refunded' ? 'بازپرداخت شده' : 'پرداخت نشده'}
    </span>
  )
}

export function OrderActions({ order, onConfirm, onVerifyReceipt, onRejectReceipt, onShip, onDeliver, onCancel, compact = false }) {
  const btn = compact
    ? 'rounded-xl px-3 py-1.5 text-[10.5px] font-black'
    : 'rounded-xl px-3.5 py-2 text-[11px] font-black'
  if (order.status === 'pending') {
    return (
      <>
        <button type="button" onClick={() => onConfirm(order)} className={`${btn} bg-emerald-600 text-white shadow-xs`}>
          تأیید و درخواست پرداخت
        </button>
        <button type="button" onClick={() => onCancel(order)} className={`${btn} border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]`}>
          لغو
        </button>
      </>
    )
  }
  if (order.status === 'awaiting_payment') {
    return (
      <>
        <span className="text-[10px] font-bold text-purple-600 dark:text-purple-400 py-1">در انتظار پرداخت خریدار</span>
        <button type="button" onClick={() => onCancel(order)} className={`${btn} border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]`}>
          لغو
        </button>
      </>
    )
  }
  if (order.status === 'receipt_submitted') {
    return (
      <>
        <button type="button" onClick={() => onVerifyReceipt(order)} className={`${btn} bg-emerald-600 text-white shadow-xs`}>
          تأیید فیش و شروع پردازش
        </button>
        <button type="button" onClick={() => onRejectReceipt(order)} className={`${btn} border border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400`}>
          رد فیش
        </button>
        <button type="button" onClick={() => onCancel(order)} className={`${btn} border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]`}>
          لغو
        </button>
      </>
    )
  }
  if (order.status === 'processing' || order.status === 'confirmed') {
    return (
      <>
        <button type="button" onClick={() => onShip(order)} className={`${btn} bg-emerald-600 text-white shadow-xs`}>
          ثبت ارسال و کد رهگیری
        </button>
        {canCancelOrder(order.status) && (
          <button type="button" onClick={() => onCancel(order)} className={`${btn} border border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]`}>
            لغو
          </button>
        )}
      </>
    )
  }
  if (order.status === 'shipped') {
    return (
      <button type="button" onClick={() => onDeliver(order)} className={`${btn} bg-emerald-600 text-white shadow-xs`}>
        تحویل داده شد
      </button>
    )
  }
  return null
}

export function ShipModal({ order, busy, onClose, onSubmit }) {
  const [code, setCode] = useState(order?.trackingCode || '')
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
      <form
        onSubmit={e => { e.preventDefault(); if (code.trim()) onSubmit(code.trim()) }}
        className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 text-start shadow-xl"
        dir="rtl"
      >
        <h3 className="text-[13px] font-black text-[var(--label)]">ثبت ارسال سفارش</h3>
        <p className="mt-1 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
          سفارش <span dir="ltr" className="font-black text-[var(--label-2)]">#{order?.number}</span> — کد رهگیری مرسوله را وارد کنید؛ برای خریدار نمایش داده می‌شود.
        </p>
        <input
          value={code}
          onChange={e => setCode(e.target.value)}
          dir="ltr"
          autoFocus
          placeholder="کد رهگیری پست یا پیک"
          className="mt-2.5 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
        />
        <div className="mt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 text-[11px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={busy || !code.trim()}
            className="rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-black text-white disabled:opacity-50"
          >
            {busy ? 'در حال ثبت…' : 'ثبت ارسال'}
          </button>
        </div>
      </form>
    </div>
  )
}


export function OnboardingCard({ onAdd }) {
  const steps = [
    { icon: 'plus', title: 'کالای خود را ثبت کنید', text: 'نام، قیمت، موجودی و هزینه ارسال را وارد کنید؛ کالا بلافاصله در فروشگاه دیده می‌شود.' },
    { icon: 'bell', title: 'سفارش‌ها را مدیریت کنید', text: 'هر سفارش را تأیید، با کد رهگیری ارسال و تحویل‌شده علامت بزنید.' },
    { icon: 'creditCard', title: 'تسویه و پیگیری', text: 'پرداخت آفلاین است؛ هنگام تحویل، پرداخت را ثبت کنید و فروش خود را در آمار ببینید.' }
  ]
  return (
    <div className="overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/8 via-[var(--surface)] to-[var(--surface)] p-4 shadow-xs">
      <div className="flex items-center gap-2.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
          <Icon name="shoppingBag" size={20} />
        </div>
        <div>
          <h3 className="text-[13.5px] font-black text-[var(--label)]">فروشگاه خود را راه‌اندازی کنید</h3>
          <p className="mt-0.5 text-[10.5px] font-medium text-[var(--label-3)]">
            هنوز کالایی ثبت نکرده‌اید؛ در سه قدم فروش خود را شروع کنید.
          </p>
        </div>
      </div>
      <div className="mt-3 space-y-2">
        {steps.map((s, idx) => (
          <div key={s.title} className="flex items-start gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-[11px] font-black text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(idx + 1)}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
                <Icon name={s.icon} size={12} className="text-emerald-600 dark:text-emerald-400" />
                {s.title}
              </div>
              <p className="mt-0.5 text-[9.5px] font-medium leading-relaxed text-[var(--label-3)]">{s.text}</p>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="mt-3 flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 text-[12px] font-black text-white shadow-md shadow-emerald-600/25 transition-transform active:scale-[0.98]"
      >
        <Icon name="plus" size={15} />
        ثبت اولین کالا
      </button>
    </div>
  )
}
