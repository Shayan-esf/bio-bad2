import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'

/**
 * Renders profile/medals modals directly into document.body above #tabbar (z-50)
 * and locks background scroll while open.
 */
export function ProfilePortal({ children }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])
  if (typeof document === 'undefined') return null
  return createPortal(children, document.body)
}

/**
 * Double-shell luminescent card harmonized with BioPad's Ever Health Design System:
 * Outer floating card + inner recessed tray with atmospheric glow + bottom title/count/see-all bar.
 */
export function ProfileBox({
  title,
  count = null,
  subtitle = null,
  onMore = null,
  moreLabel = 'مشاهده همه',
  glowColor = 'rgba(2, 132, 199, 0.08)',
  children,
}) {
  return (
    <section className="relative rounded-[28px] p-1.5 bg-[var(--surface-card)] border border-black/[0.05] dark:border-white/[0.08] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)] overflow-hidden">
      <div className="relative rounded-[22px] px-3.5 pt-4 pb-3 overflow-hidden bg-gradient-to-b from-[#F4F6FA] to-[#FFFFFF] dark:from-[#101216] dark:to-[#181B22] border border-black/[0.03] dark:border-white/[0.04]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -end-10 w-44 h-44 rounded-full blur-3xl opacity-80"
          style={{ background: glowColor }}
        />
        <div className="relative">{children}</div>
      </div>

      <div className="flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="m-0 text-[14px] font-extrabold text-[var(--label)] truncate">{title}</h2>
          {count !== null && count !== undefined && (
            <span className="text-[13px] font-extrabold text-[var(--label-3)] tabular-nums shrink-0">
              {count}
            </span>
          )}
          {subtitle && (
            <span className="hidden sm:inline text-[11px] font-semibold text-[var(--label-3)] truncate">
              {subtitle}
            </span>
          )}
        </div>
        {typeof onMore === 'function' && (
          <button
            type="button"
            onClick={onMore}
            className="h-7 px-3 rounded-full bg-[var(--surface-3)] hover:bg-black/[0.08] dark:hover:bg-white/[0.12] active:scale-95 text-[11.5px] font-extrabold text-[var(--label)] transition-all cursor-pointer shrink-0"
          >
            {moreLabel}
          </button>
        )}
      </div>
    </section>
  )
}
