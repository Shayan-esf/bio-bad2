import { useEffect, useRef } from 'react'

/* One shell for every bank overlay.
 * `full` is the authoring page: the panel owns the whole viewport, phone and desktop alike.
 * Otherwise it is a bottom sheet on phones and a centred dialog from sm up, so the page stays
 * visible behind it. Rendered in place (not portalled) so the panel stays inside the same
 * React tree the bank is tested and scrolled through; it owns Escape + background scroll. */
export default function BankOverlay({ open, onClose, label, full = false, children }) {
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    if (!open) return

    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement
    document.body.style.overflow = 'hidden'

    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onCloseRef.current?.()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    panelRef.current?.focus()

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus?.()
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className={`bank-veil fixed inset-0 z-[9999] flex flex-col bg-black/60 backdrop-blur-sm ${
        full ? '' : 'sm:items-center sm:justify-center sm:p-6'
      }`}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        dir="rtl"
        onClick={event => event.stopPropagation()}
        className={`flex min-h-0 w-full flex-col overflow-hidden border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] shadow-2xl outline-none ${
          full
            ? 'bank-dialog h-[100dvh] rounded-none'
            : 'bank-sheet mt-auto h-[94dvh] rounded-t-[26px] border sm:mt-0 sm:h-auto sm:max-h-[88dvh] sm:max-w-3xl sm:rounded-[26px]'
        }`}
      >
        {children}
      </div>
    </div>
  )
}
