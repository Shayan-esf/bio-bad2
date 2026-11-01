import { useState, useRef, useEffect } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { gifSrc, imgSrc, isVideoSrc } from '@domains/exercises/lib/exercises.js'
import Icon from '@shared/ui/Icon.jsx'

/** Animated GIF/Video exercise thumbnail with live movement indicator and fallback */
export default function ExerciseGifPreview({ def, figure, name, index, isFa }) {
  const [hasError, setHasError] = useState(false)
  const videoRef = useRef(null)

  const mediaUrl = def ? gifSrc(def, figure) : null
  const posterUrl = def ? imgSrc(def, figure) : null
  const isVideo = isVideoSrc(mediaUrl)

  useEffect(() => {
    const el = videoRef.current
    if (!el || !isVideo) return
    el.muted = true
    el.defaultMuted = true
    el.setAttribute('muted', '')
    el.setAttribute('playsinline', '')
    el.setAttribute('webkit-playsinline', 'true')
    const p = el.play?.()
    if (p && typeof p.catch === 'function') {
      p.catch(() => {})
    }
  }, [isVideo, mediaUrl])

  return (
    <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-[var(--surface-3)] shrink-0 flex items-center justify-center border border-black/5 dark:border-white/8 shadow-2xs group-hover:shadow-md transition-all">
      {/* Index Number Badge */}
      <span className="absolute top-1 start-1 z-10 px-1 py-0.5 rounded bg-black/70 backdrop-blur-xs text-[9px] font-black text-white tabular-nums border border-white/10 leading-none">
        {isFa ? toPersianDigits(index + 1) : `#${index + 1}`}
      </span>

      {/* Media: Looping Video, GIF, or Image Fallback */}
      {!hasError && mediaUrl ? (
        isVideo ? (
          <video
            ref={videoRef}
            src={mediaUrl}
            poster={posterUrl}
            autoPlay
            muted
            loop
            playsInline
            disablePictureInPicture
            onError={() => setHasError(true)}
            className="w-full h-full object-cover select-none pointer-events-none"
            aria-label={name}
          />
        ) : (
          <img
            src={mediaUrl}
            alt={name}
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={() => setHasError(true)}
            className="w-full h-full object-cover select-none pointer-events-none"
          />
        )
      ) : posterUrl && !hasError ? (
        <img
          src={posterUrl}
          alt={name}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-[var(--label-3)]">
          <Icon name="dumbbell" style={{ fontSize: 24 }} />
        </div>
      )}
    </div>
  )
}
