import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

// Gift card redemption. The form owns only the draft code and the busy flag; the
// redemption itself (API call, invoice, store update) stays in the view.
export default function SubscriptionGiftCardModal({ open, isFa, onClose, onApply }) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setCode('')
      setBusy(false)
    }
  }, [open])

  if (!open) return null

  const submit = async e => {
    e.preventDefault()
    if (!code.trim() || busy) return
    setBusy(true)
    try {
      const applied = await onApply(code)
      if (applied) onClose()
    } catch {
      // the view surfaces the failure as a toast; the dialog stays open for another try
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/55 p-4 backdrop-blur-[3px]"
      onClick={onClose}
      role="presentation"
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-card-title"
        onClick={e => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-[380px] rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)]"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
              <Icon name="gift" className="text-[19px]" />
            </span>
            <div className="min-w-0">
              <h3 id="gift-card-title" className="text-[15px] font-extrabold text-[var(--label)]">
                {isFa ? 'کد گیفت کارت' : 'Gift card code'}
              </h3>
              <p className="mt-0.5 text-[10.5px] leading-4 text-[var(--label-2)]">
                {isFa ? 'فعال‌سازی اشتراک بدون پرداخت' : 'Activate without paying'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isFa ? 'بستن' : 'Close'}
            className="-me-1 -mt-1 grid h-8 w-8 flex-none place-items-center rounded-full text-[var(--label-3)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" className="text-[15px]" />
          </button>
        </div>

        <label htmlFor="gift-card-code" className="mb-1.5 block text-[11px] font-bold text-[var(--label-2)]">
          {isFa ? 'کد گیفت کارت' : 'Gift card code'}
        </label>

        <input
          id="gift-card-code"
          type="text"
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="BIO-PLUS-30"
          dir="ltr"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="h-12 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-center text-[15px] font-extrabold tracking-[0.08em] text-[var(--label)] outline-none transition-colors placeholder:font-bold placeholder:tracking-normal placeholder:text-[var(--label-3)] focus:border-sky-500/50 focus:ring-2 focus:ring-sky-500/15"
        />

        <p className="mb-4 mt-1.5 text-[10.5px] leading-5 text-[var(--label-3)]">
          {isFa
            ? 'کد را همان‌طور که دریافت کرده‌اید وارد کنید؛ حروف بزرگ و کوچک تفاوتی ندارد.'
            : 'Enter the code exactly as received; case does not matter.'}
        </p>

        <button
          type="submit"
          disabled={busy || !code.trim()}
          className="h-12 w-full rounded-2xl bg-[var(--acc)] text-[13.5px] font-extrabold text-[var(--on-acc)] shadow-[0_6px_18px_-6px_var(--acc)] transition-transform active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
        >
          {busy
            ? (isFa ? 'در حال بررسی...' : 'Checking...')
            : (isFa ? 'فعال‌سازی اشتراک' : 'Activate subscription')}
        </button>
      </form>
    </div>
  )
}
