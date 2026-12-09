import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'

let artCache = null
let artPromise = null

function loadArtFallback() {
  if (artCache) return Promise.resolve(artCache)
  if (artPromise) return artPromise
  if (typeof fetch !== 'function') {
    artCache = {}
    return Promise.resolve(artCache)
  }
  artPromise = fetch('models/exercise-art-fallback.json')
    .then(res => (res.ok ? res.json() : null))
    .then(data => {
      artCache = data?.art && typeof data.art === 'object' ? data.art : {}
      return artCache
    })
    .catch(() => {
      artCache = {}
      return artCache
    })
  return artPromise
}

export default function ExerciseArtFallback({ exerciseId, label }) {
  const [frames, setFrames] = useState(() => (artCache?.[exerciseId] || null))
  const [frameIdx, setFrameIdx] = useState(0)

  useEffect(() => {
    if (!exerciseId) return
    let alive = true
    loadArtFallback().then(map => {
      if (alive) setFrames(map?.[exerciseId] || null)
    })
    return () => { alive = false }
  }, [exerciseId])

  useEffect(() => {
    if (!frames || frames.length <= 1) return
    const timer = setInterval(() => {
      setFrameIdx(i => (i + 1) % frames.length)
    }, 650)
    return () => clearInterval(timer)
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
