import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { fmtTomanFa } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { submitSolarRequest } from '../lib/solar-directory.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

// A solar package request is deliberately narrower than the coaching intake: the package is
// picked on the coach's solar page, and the only extra fields are a name, a phone and a note.
export default function SolarRequestModal({ coach, pkg, isFa = true, user = null, profile = null, toast, onClose, onSubmitted }) {
  const [name, setName] = useState(profile?.fullName || user?.name || '')
  const [phone, setPhone] = useState(profile?.phone || user?.phone || '')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!coach || !pkg) return null

  const handleSubmit = async () => {
    if (submitting) return
    if (!name.trim()) {
      toast?.(isFa ? 'نام و نام خانوادگی را وارد کن' : 'Please enter your name')
      return
    }
    if (!phone.trim()) {
      toast?.(isFa ? 'شماره تماس برای هماهنگی مربی لازم است' : 'A phone number is required')
      return
    }
    setSubmitting(true)
    try {
      const res = await submitSolarRequest({ coach, pkg, user, profile, note })
      if (!res?.ok) {
        toast?.(res?.error || (isFa ? 'ثبت درخواست انجام نشد' : 'Request was not submitted'))
        return
      }
      toast?.(
        isFa
          ? `درخواست ${pkg.label} برای «${coach.name}» ثبت شد؛ پس از تایید مربی فعال می‌شود.`
          : `Request for ${pkg.label} sent to ${coach.name}; it activates after approval.`
      )
      onSubmitted?.(res.request || null)
      onClose?.()
    } catch (err) {
      toast?.(err?.message || (isFa ? 'خطا در ثبت درخواست' : 'Failed to submit request'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/65 p-2.5 backdrop-blur-xs sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-[480px] flex-col rounded-2xl border border-black/10 bg-[var(--surface-card)] p-3.5 text-start shadow-2xl dark:border-white/10 sm:rounded-3xl sm:p-5">
        <div className="mb-3 flex shrink-0 items-center justify-between gap-2 border-b border-black/5 pb-2.5 dark:border-white/10 sm:pb-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.16)', color: '#B45309' }}
            >
              <Icon name="sun" size={19} />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[13.5px] font-black text-[var(--label)]">
                {isFa ? `درخواست ${pkg.label}` : `Request ${pkg.label}`}
              </div>
              <div className="mt-0.5 truncate text-[10.5px] font-bold text-[var(--label-3)]">
                {coach.name} · {fmtTomanFa(pkg.priceToman)} {isFa ? 'تومان' : 'Toman'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isFa ? 'بستن' : 'Close'}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)]"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto pe-1">
          <div
            className="rounded-xl border px-3 py-2.5"
            style={{ borderColor: 'color-mix(in srgb, ' + AMBER + ' 35%, var(--sep))', background: 'rgba(245,158,11,0.08)' }}
          >
            <div className="flex items-center justify-between gap-2 text-[11.5px] font-black text-[var(--label)]">
              <span>{pkg.label}</span>
              <span style={{ color: '#B45309' }}>{n(pkg.sessions)} جلسه · {n(pkg.perWeek)} در هفته</span>
            </div>
            <div className="mt-1 text-[10px] font-medium leading-relaxed text-[var(--label-3)]">{pkg.note}</div>
          </div>

          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'نام و نام خانوادگی' : 'Full name'}
            </span>
            <input
              type="text"
              value={name}
              onChange={event => setName(event.target.value)}
              autoComplete="name"
              className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[12.5px] font-bold text-[var(--label)] outline-none focus:border-[var(--amber)]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'شماره تماس' : 'Phone number'}
            </span>
            <input
              type="tel"
              inputMode="tel"
              dir="ltr"
              value={phone}
              onChange={event => setPhone(event.target.value)}
              autoComplete="tel"
              placeholder="09121234567"
              className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-start text-[12.5px] font-black text-[var(--label)] outline-none focus:border-[var(--amber)]"
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'توضیح برای مربی (اختیاری)' : 'Note for the coach (optional)'}
            </span>
            <textarea
              rows={3}
              value={note}
              onChange={event => setNote(event.target.value)}
              placeholder={isFa ? 'مثلاً پوست روشن؛ SPF بالا و جلسات کوتاه‌تر.' : 'For example: fair skin, high SPF and shorter sessions.'}
              className="w-full resize-none rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-medium text-[var(--label)] outline-none focus:border-[var(--amber)]"
            />
          </label>

          <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
            {isFa
              ? 'درخواست در پنل مربی قرار می‌گیرد. بعد از تایید، پکیج سولار و تعداد جلسات در همین صفحه فعال می‌شود.'
              : 'The request lands in the coach panel. Once approved, the solar package and session count activate on this page.'}
          </div>
        </div>

        <div className="mt-3 flex shrink-0 items-center gap-2 border-t border-black/5 pt-3 dark:border-white/10">
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-4 text-[12px] font-black text-white shadow-sm transition-transform active:scale-[0.99] disabled:opacity-50"
            style={{ background: `linear-gradient(135deg, ${AMBER}, #FBBF24)` }}
          >
            <Icon name={submitting ? 'repeat' : 'check'} size={14} className={submitting ? 'animate-spin' : ''} />
            <span>{submitting ? (isFa ? 'در حال ارسال...' : 'Submitting...') : isFa ? 'ثبت درخواست پکیج' : 'Send request'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-xl bg-[var(--surface-2)] px-4 text-[12px] font-bold text-[var(--label-2)]"
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  )
}
