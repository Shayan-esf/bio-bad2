// Atmospheric perimeter glow shown briefly when a rest timer completes (DESIGN.md).
import { useEffect, useState } from 'react'
import { useStore } from '@store/core/useStore.js'

export default function RestGlowOverlay() {
  const restGlow = useStore(s => s.S?.restGlow !== false)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (!restGlow) return undefined
    let timer = 0
    const onPulse = () => {
      setActive(true)
      clearTimeout(timer)
      timer = setTimeout(() => setActive(false), 1800)
    }
    window.addEventListener('biopad:rest-glow', onPulse)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('biopad:rest-glow', onPulse)
    }
  }, [restGlow])

  if (!active || !restGlow) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9998] transition-opacity duration-500"
      style={{
        boxShadow: 'inset 0 0 42px 10px rgba(21, 93, 252, 0.42), inset 0 0 18px 4px rgba(34, 197, 94, 0.35)',
        borderRadius: 'inherit',
      }}
    />
  )
}
