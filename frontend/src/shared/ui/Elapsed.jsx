import { useEffect, useState } from 'react'

// A session's running time, "12:34" since `start`. Its own little component so the only thing
// that re-renders every second is this text: the workout header and the tab bar's Resume button
// both show it.
export default function Elapsed({ start, end, showHours = false, warningAfterSeconds }) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const startedAt = start == null || start === '' ? NaN : Number(start)
    const tick = () => {
      setSeconds(Number.isFinite(startedAt) ? Math.max(0, Math.floor(((end ?? Date.now()) - startedAt) / 1000)) : 0)
    }
    tick()
    if (end != null) return
    let interval = null
    const startTimer = () => {
      if (interval || document.hidden) return
      interval = setInterval(tick, 1000)
    }
    const stopTimer = () => {
      if (!interval) return
      clearInterval(interval)
      interval = null
    }
    const onVisibility = () => {
      if (document.hidden) {
        stopTimer()
      } else {
        tick()
        startTimer()
      }
    }
    startTimer()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      stopTimer()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [start, end])
  const minutes = Math.floor(seconds / 60)
  const suffix = String(seconds % 60).padStart(2, '0')
  const time = showHours && minutes >= 60
    ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${suffix}`
    : `${minutes}:${suffix}`
  return <span dir="ltr" data-duration-warning={seconds >= warningAfterSeconds || undefined}>{time}</span>
}
