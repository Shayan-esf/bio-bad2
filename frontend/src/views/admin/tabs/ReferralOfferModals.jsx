import { useState } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function OfferFormSheet({ close, onSaved }) {
  const toast = useUI(s => s.toast)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    titleFa: '',
    titleEn: '',
    descriptionFa: '',
    tokensCost: 1,
    rewardType: 'subscription_days',
    tier: 'plus',
    days: 7,
    active: true,
  })

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.titleFa.trim()) return toast('عنوان فارسی الزامی است')
    try {
      setSubmitting(true)
      await api('/api/admin/referrals/offers', {
        method: 'POST',
        body: JSON.stringify({
          offer: {
            ...form,
            tokensCost: Math.max(1, Number(form.tokensCost) || 1),
            days: Math.max(1, Number(form.days) || 1),
          },
        }),
      })
      toast('آفر پاداش با موفقیت ثبت شد')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ایجاد آفر جدید')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-md p-6 rounded-3xl bg-[var(--surface)] text-right" dir="rtl">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--separator)]/50">
        <h3 className="font-black text-sm text-[var(--label)] flex items-center gap-2">
          <Icon name="gift" className="text-amber-500" style={{ fontSize: 16 }} />
          <span>تعریف آفر پاداش توکنی جدید</span>
        </h3>
        <button
          type="button"
          onClick={close}
          className="text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
        >
          <Icon name="x" style={{ fontSize: 16 }} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5 mt-4 text-xs font-medium">
        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">عنوان فارسی آفر:</label>
          <input
            type="text"
            required
            placeholder="مثال: ۱۵ روز اشتراک طلایی"
            value={form.titleFa}
            onChange={e => setForm({ ...form, titleFa: e.target.value })}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
          />
        </div>

        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">عنوان انگلیسی (اختیاری):</label>
          <input
            type="text"
            placeholder="e.g. 15 Days Gold Plan"
            value={form.titleEn}
            onChange={e => setForm({ ...form, titleEn: e.target.value })}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
            dir="ltr"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[var(--label-2)] mb-1 font-bold">هزینه توکن:</label>
            <input
              type="number"
              min="1"
              required
              value={form.tokensCost}
              onChange={e => setForm({ ...form, tokensCost: e.target.value })}
              className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)] font-mono font-bold"
            />
          </div>
          <div>
            <label className="block text-[var(--label-2)] mb-1 font-bold">تعداد روز اشتراک:</label>
            <input
              type="number"
              min="1"
              required
              value={form.days}
              onChange={e => setForm({ ...form, days: e.target.value })}
              className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)] font-mono font-bold"
            />
          </div>
        </div>

        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">سطح پلن اعطایی:</label>
          <select
            value={form.tier}
            onChange={e => setForm({ ...form, tier: e.target.value })}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
          >
            <option value="plus">پلاس (Plus)</option>
            <option value="pro">حرفه‌ای (Pro)</option>
          </select>
        </div>

        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">توضیحات فارسی:</label>
          <textarea
            rows="2"
            placeholder="دسترسی به تمامی امکانات پایش سلامت و آنالیز..."
            value={form.descriptionFa}
            onChange={e => setForm({ ...form, descriptionFa: e.target.value })}
            className="w-full py-2 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--separator)]/50">
          <Button type="button" variant="secondary" onClick={close}>
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={submitting} className="bg-amber-500 hover:bg-amber-600 border-none">
            {submitting ? 'در حال ثبت...' : 'ثبت و انتشار آفر'}
          </Button>
        </div>
      </form>
    </div>
  )
}

export function AdjustTokensSheet({ targetUser, close, onSaved }) {
  const toast = useUI(s => s.toast)
  const [delta, setDelta] = useState(1)
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    try {
      setSubmitting(true)
      await api('/api/admin/referrals/adjust-tokens', {
        method: 'POST',
        body: JSON.stringify({
          userId: targetUser.userId || targetUser.id,
          deltaTokens: Number(delta) || 0,
          reason,
        }),
      })
      toast('موجودی توکن کاربر با موفقیت تغییر کرد')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در تغییر موجودی توکن')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-sm p-6 rounded-3xl bg-[var(--surface)] text-right" dir="rtl">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--separator)]/50">
        <h3 className="font-black text-sm text-[var(--label)] flex items-center gap-2">
          <Icon name="star" className="text-amber-500" style={{ fontSize: 16 }} />
          <span>تنظیم دستی توکن پاداش</span>
        </h3>
        <button
          type="button"
          onClick={close}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[var(--label-3)] hover:text-[var(--label)] hover:bg-black/5 dark:hover:bg-white/5"
        >
          <Icon name="xmark" style={{ fontSize: 14 }} />
        </button>
      </div>

      <div className="mt-3 p-3 rounded-2xl bg-[var(--surface-sunken)] border border-[var(--separator)]/40 text-xs space-y-1">
        <div className="font-bold text-[var(--label)]">{targetUser.name || 'کاربر بیوپاد'}</div>
        <div className="text-[var(--label-2)] text-[11px]">
          موجودی فعلی: <span className="font-bold text-amber-500">{toPersianDigits(targetUser.referralTokens || targetUser.tokensBalance || 0)} توکن</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">میزان تغییر (مثبت یا منفی):</label>
          <input
            type="number"
            required
            value={delta}
            onChange={e => setDelta(e.target.value)}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)] font-mono font-bold"
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-[var(--label-2)] mb-1 font-bold">علت تغییر (اختیاری):</label>
          <input
            type="text"
            placeholder="مثال: پاداش جشنواره، تصحیح خطا..."
            value={reason}
            onChange={e => setReason(e.target.value)}
            className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--separator)] text-xs text-[var(--label)]"
          />
        </div>

        <div className="pt-2 flex items-center justify-end gap-2">
          <Button type="button" variant="secondary" onClick={close}>
            انصراف
          </Button>
          <Button type="submit" variant="primary" disabled={submitting} className="bg-amber-500 hover:bg-amber-600 border-none">
            {submitting ? 'در حال ثبت...' : 'اعمال تغییرات'}
          </Button>
        </div>
      </form>
    </div>
  )
}
