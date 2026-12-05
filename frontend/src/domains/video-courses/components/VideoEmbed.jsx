import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { isEmbed, parseVideoSource } from '../lib/video-source.js'

const IFRAME_ALLOW = 'autoplay; fullscreen; picture-in-picture; encrypted-media'

function ExternalCard({ src, title, poster }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-2.5 overflow-hidden bg-[var(--surface-2)] px-4 text-center">
      {poster && <img src={publicMediaUrl(poster)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
      <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-[var(--surface)] text-[var(--label-2)] shadow-sm">
        <Icon name="link" size={20} />
      </span>
      <p className="relative m-0 text-[12px] font-bold leading-relaxed text-[var(--label)]">
        این ویدیو داخل برنامه پخش نمی‌شود.
      </p>
      {src ? (
        <a
          href={publicMediaUrl(src)}
          target="_blank"
          rel="noopener noreferrer"
          className="relative inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-[var(--label)] px-4 py-2 text-[12px] font-black text-[var(--surface)] transition-transform active:scale-95"
        >
          <span>باز کردن در مرورگر</span>
          <Icon name="arrowUpRight" size={14} />
        </a>
      ) : (
        <span className="relative text-[11px] font-bold text-[var(--label-3)]">{title || 'ویدیویی ثبت نشده است'}</span>
      )}
    </div>
  )
}

export default function VideoEmbed({
  url,
  title,
  poster,
  className = '',
  rounded = 'rounded-2xl',
  playbackRate = 1,
  initialTime = 0,
  videoRef: externalVideoRef = null,
  onTimeUpdate,
  onEnded,
  onNativeReady,
}) {
  const source = useMemo(() => parseVideoSource(url), [url])
  const [failedSource, setFailedSource] = useState(null)
  const internalRef = useRef(null)
  const ref = externalVideoRef || internalRef
  const restoredForSrc = useRef('')

  const nativeSrc = /^\/exercise-media\/clip\/\d+\.mp4$/.test(source.src)
    ? source.src.slice(1)
    : publicMediaUrl(source.src)

  const isNative = source.kind === 'native' && failedSource !== source.src

  useEffect(() => {
    onNativeReady?.(isNative)
  }, [isNative, onNativeReady])

  useEffect(() => {
    const el = ref.current
    if (!el || !isNative) return
    try {
      el.playbackRate = playbackRate
    } catch {
      // Ignore if browser rejects rate change before metadata loads
    }
  }, [playbackRate, isNative, source.src, ref])

  const handleLoadedMetadata = event => {
    const el = event.currentTarget
    try {
      el.playbackRate = playbackRate
      if (initialTime > 3 && restoredForSrc.current !== source.src && el.duration && initialTime < el.duration - 4) {
        el.currentTime = initialTime
        restoredForSrc.current = source.src
      }
    } catch {
      // Ignore seek errors on streaming sources
    }
  }

  let body
  if (!source.src || source.kind === 'none') {
    body = (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--surface-2)] text-[var(--label-3)]">
        <Icon name="video" size={24} />
        <span className="text-[11px] font-bold">ویدیویی ثبت نشده است</span>
      </div>
    )
  } else if (isNative) {
    body = (
      <video
        ref={ref}
        key={source.src}
        src={nativeSrc}
        poster={publicMediaUrl(poster || undefined)}
        width={1280}
        height={720}
        controls
        playsInline
        preload="metadata"
        className="h-full w-full bg-black object-contain"
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={event => onTimeUpdate?.(event.currentTarget.currentTime, event.currentTarget.duration)}
        onEnded={() => onEnded?.()}
        onError={() => setFailedSource(source.src)}
      />
    )
  } else if (isEmbed(source.kind)) {
    body = (
      <iframe
        key={source.src}
        src={publicMediaUrl(source.src)}
        title={title || 'ویدیوی دوره'}
        allow={IFRAME_ALLOW}
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        loading="lazy"
        className="h-full w-full border-0 bg-black"
      />
    )
  } else {
    body = <ExternalCard src={publicMediaUrl(source.src)} title={title} poster={poster} />
  }

  return (
    <div className={`relative aspect-video w-full overflow-hidden bg-black ${rounded} ${className}`}>
      {body}
    </div>
  )
}
