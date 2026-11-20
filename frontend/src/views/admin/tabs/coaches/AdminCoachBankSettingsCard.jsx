import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'

export default function AdminCoachBankSettingsCard({ bankInfo = {}, toast, onSaved }) {
  const [form, setForm] = useState({
    bankName: bankInfo?.bankName || '',
    cardNumber: bankInfo?.cardNumber || '',
    cardHolder: bankInfo?.cardHolder || '',
    shabaNumber: bankInfo?.shabaNumber || '',
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (bankInfo) {
      setForm({
        bankName: bankInfo.bankName || '',
        cardNumber: bankInfo.cardNumber || '',
        cardHolder: bankInfo.cardHolder || '',
        shabaNumber: bankInfo.shabaNumber || '',
      })
    }
  }, [bankInfo])

  const handleSave = async e => {
    e?.preventDefault()
    setSaving(true)
    try {
      const res = await api('/api/admin/coach-packages/bank-info', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      if (res?.ok) {
        toast?.('اطلاعات حساب بانکی با موفقیت ذخیره شد ✅')
        onSaved?.(res.bankInfo)
      } else {
        toast?.(res?.error || 'خطا در ذخیره اطلاعات بانکی')
      }
    } catch {
      toast?.('خطا در برقراری ارتباط با سرور')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div dir="rtl" className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
        <div className="flex items-center gap-2.5">
          <span
            className="grid h-8 w-8 place-items-center rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}
          >
            <Icon name="creditCard" size={16} />
          </span>
          <div>
            <h3 className="text-[13px] font-black text-[var(--label)]">تنظیمات حساب بانکی واریز کارت‌به‌کارت PRO</h3>
            <p className="text-[10.5px] font-bold text-[var(--label-3)]">
              این اطلاعات در مودال واریز مربیان جهت کارت‌به‌کارت نمایش داده می‌شود.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-xl bg-emerald-600 px-3.5 py-1.5 text-[11px] font-black text-white hover:bg-emerald-700 transition-colors disabled:opacity-50"
        >
          {saving ? 'در حال ذخیره...' : 'ذخیره مشخصات حساب'}
        </button>
      </div>

      <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-[11px] font-black text-[var(--label-2)]">نام بانک:</label>
          <input
            type="text"
            value={form.bankName}
            onChange={e => setForm(f => ({ ...f, bankName: e.target.value }))}
            placeholder="مثال: بانک سامان / ملت"
            className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-black text-[var(--label-2)]">نام و نام خانوادگی صاحب حساب:</label>
          <input
            type="text"
            value={form.cardHolder}
            onChange={e => setForm(f => ({ ...f, cardHolder: e.target.value }))}
            placeholder="مثال: شرکت بیوپاد سلامت"
            className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-black text-[var(--label-2)]">شماره کارت (۱۶ رقمی):</label>
          <input
            type="text"
            dir="ltr"
            maxLength={19}
            value={form.cardNumber}
            onChange={e => setForm(f => ({ ...f, cardNumber: e.target.value }))}
            placeholder="6219-8610-1234-5678"
            className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-mono font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-black text-[var(--label-2)]">شماره شبا (اختیاری):</label>
          <input
            type="text"
            dir="ltr"
            maxLength={26}
            value={form.shabaNumber}
            onChange={e => setForm(f => ({ ...f, shabaNumber: e.target.value }))}
            placeholder="IR120560..."
            className="mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[12px] font-mono font-bold text-[var(--label)] outline-hidden focus:border-emerald-500"
          />
        </div>
      </div>
    </div>
  )
}
