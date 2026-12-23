import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

import { loadArtFallback } from '../lib/art-loader.js'
export { loadArtFallback, resetArtFallbackCache } from '../lib/art-loader.js'

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches)
}

export default function ExerciseArtFallback({ exerciseId, label }) {
  const [art, setArt] = useState(null)
  const frames = art?.id === exerciseId ? art?.frames : null
  const [frameIdx, setFrameIdx] = useState(0)

  useEffect(() => {
    setFrameIdx(0)
    if (!exerciseId) return
    let active = true
    let timer
    let retries = 0
    let version = 0
    const load = async (online = false) => {
      clearTimeout(timer)
      const current = ++version
      const result = await loadArtFallback({ exerciseId, online })
      if (!active || current !== version) return
      if (result.ok) {
        const values = result.map[exerciseId]
        setArt({ id: exerciseId, frames: Array.isArray(values) ? values : null })
        window.removeEventListener('online', reconnect)
      } else if (retries++ < 3) {
        timer = setTimeout(load, result.delay)
      }
    }
    const reconnect = () => { retries = 0; load(true) }
    window.addEventListener('online', reconnect)
    load()
    return () => {
      active = false
      clearTimeout(timer)
      window.removeEventListener('online', reconnect)
    }
  }, [exerciseId])

  useEffect(() => {
    if (!frames || frames.length <= 1 || prefersReducedMotion()) return
    let timer = null
    const start = () => {
      if (timer || (typeof document !== 'undefined' && document.hidden)) return
      timer = setInterval(() => {
        setFrameIdx(i => (i + 1) % frames.length)
      }, 650)
    }
    const stop = () => {
      if (timer) {
        clearInterval(timer)
        timer = null
      }
    }
    const onVisibility = () => {
      if (typeof document !== 'undefined' && document.hidden) stop()
      else start()
    }
    start()
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', onVisibility)
    }
    return () => {
      stop()
      if (typeof document !== 'undefined' && typeof document.removeEventListener === 'function') {
        document.removeEventListener('visibilitychange', onVisibility)
      }
    }
  }, [frames])

  if (!frames?.length) {
    return <div className="exmedia-x"><Icon name="dumbbell" /></div>
  }

  return (
    <svg
      viewBox="0 0 1000 1000"
      className="size-full max-h-full max-w-full p-2 text-slate-200"
      role="img"
      aria-label={label || exerciseId}
    >
      <path d={frames[frameIdx % frames.length]} fill="currentColor" opacity="0.88" />
    </svg>
  )
}
