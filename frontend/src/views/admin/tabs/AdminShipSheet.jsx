import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { updateAdminOrderStatus } from '@domains/shop/lib/shop-api.js'

export default function AdminShipSheet({ order, onDone, close }) {
  const toast = useUI(s => s.toast)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault()
    if (!code.trim()) return
    setBusy(true)
    try {
      await updateAdminOrderStatus({
        orderId: order.id,
        status: 'shipped',
        trackingCode: code.trim()
      })
      toast('کد رهگیری ثبت و سفارش ارسال‌شده علامت خورد')
      close?.()
      onDone?.()
    } catch (err) {
      toast(err?.message || 'ثبت ارسال ناموفق بود')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-start" dir="rtl">
      <div className="flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Icon name="package" size={17} />
        </div>
        <div>
          <h3 className="text-[13px] font-black text-[var(--label)]">ثبت ارسال سفارش</h3>
          <p className="text-[10px] font-medium text-[var(--label-3)]">شماره سفارش #{order.number}</p>
        </div>
      </div>

      <div>
        <label className="block text-[10.5px] font-bold text-[var(--label-2)]">کد رهگیری مرسوله</label>
        <input
          value={code}
          onChange={e => setCode(e.target.value)}
          dir="ltr"
          placeholder="کد پست یا پیک"
          className="mt-1 h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
        />
      </div>

      <button
        type="submit"
        disabled={busy || !code.trim()}
        className="flex h-10 w-full items-center justify-center rounded-xl bg-emerald-600 text-[12px] font-black text-white disabled:opacity-50"
      >
        {busy ? 'در حال ثبت…' : 'ثبت ارسال'}
      </button>
    </form>
  )
}
