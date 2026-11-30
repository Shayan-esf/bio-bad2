import { useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function HealthConnectWebNoticeModal({ isOpen, onClose, isFa = true }) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKeyDown = event => {
      if (event.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      onClick={event => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="health-connect-web-title"
        dir={isFa ? 'rtl' : 'ltr'}
        className="w-full max-w-sm rounded-3xl border border-[var(--border)] bg-[var(--surface-1)] p-5 text-start text-[var(--label)] shadow-2xl"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Icon name="activity" size={19} />
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[var(--label-2)] transition hover:bg-[var(--surface-2)]"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="x" size={16} />
          </button>
        </div>
        <h2 id="health-connect-web-title" className="m-0 text-base font-black">
          {isFa ? 'اتصال داده‌های سلامتی' : 'Connect health data'}
        </h2>
        <p className="mb-5 mt-2 text-sm leading-6 text-[var(--label-2)]">
          {isFa
            ? 'برای اتصال و دریافت داده‌های سلامتی از Health Connect، باید از نسخهٔ اندروید BioPad (APK) استفاده کنید. نسخهٔ وب به Health Connect دسترسی ندارد.'
            : 'To connect and read health data from Health Connect, use the BioPad Android app (APK). The web app cannot access Health Connect.'}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-2xl bg-[var(--label)] px-4 py-2.5 text-sm font-bold text-[var(--surface-1)] transition active:scale-[0.99]"
        >
          {isFa ? 'متوجه شدم' : 'Got it'}
        </button>
      </section>
    </div>
  )
}
