import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Tracks briefly-active confirmation feedback for loggable buttons/rows.
 * Supports rapid repeated taps on the same item by resetting the timer cleanly.
 *
 * @param {number} durationMs - How long the visual reaction stays active (default 1100ms).
 */
export function useLogFeedback(durationMs = 1100) {
  const [activeKey, setActiveKey] = useState(null)
  const [pulseCount, setPulseCount] = useState(0)
  const timerRef = useRef(null)

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
    setActiveKey(null)
  }, [])

  const trigger = useCallback((key) => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(12) } catch { /* ignore unsupported devices */ }
    }
    if (timerRef.current) clearTimeout(timerRef.current)
    setActiveKey(key)
    setPulseCount(c => c + 1)
    timerRef.current = setTimeout(() => {
      setActiveKey(null)
      timerRef.current = null
    }, durationMs)
  }, [durationMs])

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current)
  }, [])

  const isActive = useCallback((key) => activeKey === key, [activeKey])

  return { activeKey, pulseCount, trigger, isActive, clear }
}
