import { useState, useEffect, useRef } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { gifSrc, imgSrc, isVideoSrc } from '../../../exercises/lib/exercises.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * Animated GIF/Video thumbnail with live playback, poster fallback and catalog tags
 */
export function ExerciseGifPreview({ def, figure, name, index, isFa, size = 'sm' }) {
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

  const isLg = size === 'lg'
  const boxClasses = isLg
    ? 'w-full max-w-[280px] h-[190px] sm:h-[210px] rounded-3xl'
    : 'w-15 h-15 sm:w-16 sm:h-16 rounded-2xl'

  return (
    <div
      className={`relative ${boxClasses} overflow-hidden bg-[var(--surface-3)] shrink-0 flex items-center justify-center border border-black/8 dark:border-white/10 shadow-2xs select-none`}
    >
      {/* Index Badge */}
      {index != null && !isLg && (
        <span className="absolute top-1 start-1 z-10 px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-xs text-[9px] font-black text-white tabular-nums border border-white/15 leading-none">
          {isFa ? toPersianDigits(index + 1) : `#${index + 1}`}
        </span>
      )}

      {/* Media Playback */}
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
            alt={name || ''}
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
          alt={name || ''}
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setHasError(true)}
          className="w-full h-full object-cover select-none pointer-events-none"
        />
      ) : (
        <div className="flex flex-col items-center justify-center text-[var(--label-3)]">
          <Icon name="dumbbell" style={{ fontSize: isLg ? 36 : 22 }} />
        </div>
      )}

      {/* GIF Pulse Indicator */}
      <div className="absolute bottom-1 end-1 z-10 px-1 py-0.5 rounded-sm bg-black/70 backdrop-blur-xs text-[8px] font-black text-white/95 flex items-center gap-1 pointer-events-none border border-white/10">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="tracking-tighter">GIF</span>
      </div>
    </div>
  )
}