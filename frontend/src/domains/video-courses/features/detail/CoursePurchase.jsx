import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatPrice } from '../../lib/format.js'

function PurchaseSheet({ course, busy, close, onRequest }) {
  const nav = useNavigate()
  return (
    <div className="space-y-3 text-start" dir="rtl">
      <h3 className="m-0 text-[15px] font-black text-[var(--label)]">خرید دوره</h3>
      <p className="m-0 text-[11px] font-bold leading-relaxed text-[var(--label-2)]">
        «{course.title}» {course.sessionCount ? `با ${toPersianDigits(course.sessionCount)} جلسه` : ''} برای دسترسی کامل به جلسات، یکی از دو راه را انتخاب کن.
      </p>

      <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2.5">
        <span className="text-[10.5px] font-bold text-[var(--label-3)]">قیمت این دوره</span>
        <span className="text-[13px] font-black text-[var(--label)]">{formatPrice(course.price)}</span>
      </div>

      <button
        type="button"
        onClick={() => onRequest(close)}
        disabled={busy}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--green)] text-[12.5px] font-black text-stone-950 active:scale-[0.99] disabled:opacity-60"
      >
        <Icon name="shoppingBag" size={16} />
        <span>{busy ? 'در حال ثبت…' : `ثبت درخواست خرید دوره (${formatPrice(course.price)})`}</span>
      </button>

      <button
        type="button"
        onClick={() => { close(); nav('/subscription/plans') }}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[12px] font-black text-[var(--label)] active:scale-[0.99]"
      >
        <Icon name="crown" size={15} className="text-[var(--purple)]" />
        <span>خرید یا ارتقای اشتراک پریمیوم</span>
      </button>

      <p className="m-0 flex items-start gap-1.5 rounded-xl bg-[var(--surface-2)] px-3 py-2.5 text-[9.5px] font-bold leading-relaxed text-[var(--label-3)]">
        <Icon name="info" size={12} className="mt-0.5 shrink-0" />
        <span>پرداخت در این نسخه آنلاین نیست؛ درخواست خرید برای بررسی به ادمین می‌رسد و پس از تأیید، دوره برای همیشه باز می‌شود. با اشتراک پریمیوم هم به همه دوره‌های پولی دسترسی دارید.</span>
      </p>
    </div>
  )
}

export default function CoursePurchase({ course, onChanged, openSignal = 0 }) {
  const openSheet = useUI(s => s.openSheet)
  const toast = useUI(s => s.toast)
  const [pending, setPending] = useState(course?.purchaseStatus === 'pending')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setPending(course?.purchaseStatus === 'pending')
  }, [course?.purchaseStatus, course?.id])

  useEffect(() => {
    if (openSignal > 0 && course?.access === 'locked' && !pending) openOptions()
    // Only the signal is an instruction; the rest is read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openSignal])

  if (!course || course.access !== 'locked') return null

  const request = async close => {
    setBusy(true)
    try {
      await api('/api/video-courses/purchase', {
        method: 'POST',
        body: JSON.stringify({ courseId: course.id }),
      })
      setPending(true)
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

  return (
    <footer
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-4 pt-5"
      style={{
        paddingBottom: 'calc(14px + var(--sab))',
        backgroundImage:
          'linear-gradient(to top, var(--bg) 55%, color-mix(in srgb, var(--bg) 70%, transparent) 78%, transparent)',
      }}
    >
      <div className="pointer-events-auto mx-auto max-w-md">
        <div className="mb-2 flex items-center justify-between px-1 text-[10.5px] font-bold">
          <span className="text-[var(--label-3)]">
            {pending ? 'درخواست خرید در بررسی ادمین است' : 'دسترسی کامل به همه جلسات'}
          </span>
          <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-black ${
            pending
              ? 'bg-amber-500/12 text-amber-700 dark:text-amber-400'
              : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400'
          }`}>
            {pending ? 'در انتظار تأیید' : formatPrice(course.price)}
          </span>
        </div>

        <button
          type="button"
          onClick={openOptions}
          disabled={pending}
          className={`flex h-13 w-full items-center justify-center gap-2 rounded-full text-[13.5px] font-black shadow-xl transition-transform active:scale-[0.98] ${
            pending
              ? 'cursor-default bg-[var(--surface-3)] text-[var(--label-2)]'
              : 'bg-[var(--green)] text-stone-950'
          }`}
        >
          <Icon name={pending ? 'hourglass' : 'lock'} size={16} />
          <span>{pending ? 'در انتظار تأیید ادمین' : `خرید دوره · ${formatPrice(course.price)}`}</span>
        </button>
      </div>
    </footer>
  )
}
