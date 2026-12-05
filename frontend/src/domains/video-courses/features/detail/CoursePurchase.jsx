import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatPrice } from '../../lib/format.js'

function PurchaseSheet({ course, busy, close, onRequest }) {
  const nav = useNavigate()
  const [note, setNote] = useState('')

  return (
    <div className="space-y-3.5 text-start" dir="rtl">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px] bg-[#dcfce7] text-[#15803d]">
          <Icon name="shoppingBag" size={18} />
        </span>
        <div>
          <h3 className="m-0 text-[16px] font-black text-[var(--label)]">خرید دوره</h3>
          <p className="m-0 mt-0.5 text-[11.5px] font-medium text-[var(--label-3)]">دسترسی دائمی به تمام جلسات و فایل‌ها</p>
        </div>
      </div>

      <p className="m-0 text-[12.5px] font-medium leading-6 text-[var(--label-2)]">
        «{course.title}» {course.sessionCount ? `با ${toPersianDigits(course.sessionCount)} جلسه` : ''} — برای دسترسی کامل، یکی از دو راه زیر را انتخاب کن.
      </p>

      <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-3">
        <span className="text-[12px] font-bold text-[var(--label-2)]">قیمت این دوره</span>
        <span className="text-[16px] font-black text-[var(--label)]">{formatPrice(course.price)}</span>
      </div>

      <label className="block">
        <span className="mb-1.5 block text-[11px] font-extrabold text-[var(--label-2)]">
          توضیح یا کد پیگیری (اختیاری)
        </span>
        <input
          type="text"
          value={note}
          onChange={event => setNote(event.target.value)}
          maxLength={300}
          placeholder="مثلاً: پیام برای ادمین یا شماره پیگیری…"
          className="h-11 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-[12px] font-bold text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--brand-blue)]"
        />
      </label>

      <button
        type="button"
        onClick={() => onRequest(close, note)}
        disabled={busy}
        className="flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0a090a] text-[13.5px] font-black text-white transition-transform active:scale-[0.99] disabled:opacity-60 dark:bg-white dark:text-[#0a090a]"
      >
        <Icon name="shoppingBag" size={16} />
        <span>{busy ? 'در حال ثبت…' : `ثبت درخواست خرید دوره (${formatPrice(course.price)})`}</span>
      </button>

      <button
        type="button"
        onClick={() => { close(); nav('/subscription/plans') }}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[12.5px] font-black text-[var(--label)] transition-transform active:scale-[0.99]"
      >
        <Icon name="crown" size={16} className="text-[var(--brand-blue)]" />
        <span>خرید یا ارتقای اشتراک پریمیوم</span>
      </button>

      <p className="m-0 flex items-start gap-2 rounded-2xl bg-[var(--surface-2)] px-3.5 py-3 text-[11px] font-medium leading-6 text-[var(--label-2)]">
        <Icon name="info" size={14} className="mt-1 shrink-0 text-[var(--label-3)]" />
        <span>پرداخت در این نسخه آنلاین نیست؛ درخواست خرید برای بررسی به ادمین می‌رسد و پس از تأیید، دوره برای همیشه باز می‌شود. با اشتراک پریمیوم هم به همه دوره‌های پولی دسترسی دارید.</span>
      </p>
    </div>
  )
}

/* Headless purchase controller: owns the option sheet, the purchase request and the
   open-on-locked-tap signal. The visible CTA lives in StartBar, so this renders nothing and the
   pending flag is lifted to the parent to keep a single source of truth. */
export default function CoursePurchase({ course, onChanged, openSignal = 0, pending = false, onPendingChange }) {
  const openSheet = useUI(s => s.openSheet)
  const toast = useUI(s => s.toast)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    onPendingChange?.(course?.purchaseStatus === 'pending')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.purchaseStatus, course?.id])

  useEffect(() => {
    if (openSignal > 0 && course?.access === 'locked' && !pending) openOptions()
    // Only the signal is an instruction; the rest is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal])

  if (!course || course.access !== 'locked') return null

  const request = async (close, noteText = '') => {
    setBusy(true)
    try {
      const trimmedNote = String(noteText || '').trim()
      const payload = trimmedNote ? { courseId: course.id, note: trimmedNote } : { courseId: course.id }
      await api('/api/video-courses/purchase', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      onPendingChange?.(true)
      close?.()
      toast('درخواست خرید ثبت شد؛ بعد از تأیید ادمین دسترسی فعال می‌شود.')
      onChanged?.()
    } catch (err) {
      if (err?.status === 401) {
        close?.()
        toast('برای خرید دوره ابتدا وارد حساب کاربری شوید.')
      } else {
        toast(err?.message || 'ثبت درخواست خرید انجام نشد')
      }
    } finally {
      setBusy(false)
    }
  }

  const openOptions = () => openSheet(close => (
    <PurchaseSheet course={course} busy={busy} close={close} onRequest={request} />
  ))

  return null
}
