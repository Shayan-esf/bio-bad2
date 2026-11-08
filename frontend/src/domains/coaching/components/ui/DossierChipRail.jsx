import { useEffect, useRef, useState } from 'react'

export default function DossierChipRail({ children, className = '', ariaLabel, ...rest }) {
  const railRef = useRef(null)
  const [fade, setFade] = useState({ start: false, end: false })

  // Fade only the edge that actually hides chips: fading the reading edge made the first chip
  // look clipped, which on a right-aligned RTL row reads as a broken layout.
  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth
      const pos = Math.abs(rail.scrollLeft)
      setFade({ start: pos > 2, end: max > 2 && pos < max - 2 })
    }
    sync()
    rail.addEventListener('scroll', sync, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync)
    observer?.observe(rail)
    return () => {
      rail.removeEventListener('scroll', sync)
      observer?.disconnect()
    }
  }, [])

  return (
    <div
      ref={railRef}
      role={ariaLabel ? 'group' : undefined}
      aria-label={ariaLabel}
      className={`dossier-rail${fade.start ? ' is-fade-start' : ''}${fade.end ? ' is-fade-end' : ''} ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}