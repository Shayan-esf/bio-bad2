import { useEffect, useId } from 'react'
import { createPortal } from 'react-dom'
import Icon from '@shared/ui/Icon.jsx'

export default function Glp1OnboardingIntroSheet({ isOpen, onStart, onClose }) {
  const titleId = useId()

  useEffect(() => {
    if (!isOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previousOverflow }
  }, [isOpen])

  if (!isOpen) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      dir="rtl"
      onClick={event => { if (event.target === event.currentTarget) onClose?.() }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={event => { if (event.key === 'Escape') onClose?.() }}
        className="w-full overflow-hidden rounded-t-3xl bg-(--surface-1) text-(--label) shadow-2xl sm:max-w-md sm:rounded-3xl sm:border sm:border-(--sep)"
      >
        <header className="flex items-center justify-between gap-3 border-b border-(--sep) px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/12 text-blue-700 dark:text-blue-300">
              <Icon name="cross" size={18} />
            </span>
            <h2 id={titleId} className="m-0 text-sm font-black text-(--label)">داروی لاغری</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="flex size-10 items-center justify-center rounded-xl text-blue-700 transition-colors hover:bg-blue-500/10 dark:text-blue-300"
          >
            <Icon name="chevronDown" size={18} />
          </button>
        </header>

        <div className="px-5 pt-5 pb-[max(20px,env(safe-area-inset-bottom))]">
          <p className="m-0 text-sm leading-7 text-(--label)">
            اول اطلاعات داروت رو وارد کن تا همراه درمانت ساخته بشه. بعد می‌تونی مصرف داروت رو ثبت و پیگیری کنی.
          </p>

          <button
            type="button"
            onClick={onStart}
            className="mt-6 min-h-12 w-full rounded-2xl bg-blue-700 px-4 text-sm font-black text-white shadow-sm transition-colors hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            ایجاد همراه درمان
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
