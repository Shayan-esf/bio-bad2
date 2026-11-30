import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { isEmbed, parseVideoSource } from '../lib/video-source.js'

const IFRAME_ALLOW = 'autoplay; fullscreen; picture-in-picture; encrypted-media'

function ExternalCard({ src, title, poster }) {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-2 overflow-hidden bg-[var(--surface-2)] px-4 text-center">
      {poster && <img src={publicMediaUrl(poster)} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
      <span className="relative grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface)] text-[var(--label-2)] shadow-xs">
        <Icon name="link" size={20} />
      </span>
      <p className="relative m-0 text-[11px] font-bold leading-relaxed text-[var(--label-2)]">
        این ویدیو داخل برنامه پخش نمی‌شود.
      </p>
      {src ? (
        <a
          href={publicMediaUrl(src)}
          target="_blank"
          rel="noopener noreferrer"
          className="relative inline-flex items-center gap-1 rounded-xl bg-[var(--label)] px-3 py-1.5 text-[11px] font-black text-[var(--surface)]"
        >
          <span>باز کردن لینک</span>
          <Icon name="arrowUpRight" size={12} />
        </a>
      ) : (
        <span className="relative text-[10px] font-bold text-[var(--label-3)]">{title || 'ویدیویی ثبت نشده است'}</span>
      )}
    </div>
  )
}

export default function VideoEmbed({ url, title, poster, className = '', rounded = 'rounded-2xl' }) {
  const source = useMemo(() => parseVideoSource(url), [url])
  const [failedSource, setFailedSource] = useState(null)
  const nativeSrc = /^\/exercise-media\/clip\/\d+\.mp4$/.test(source.src)
    ? source.src.slice(1)
    : publicMediaUrl(source.src)

  let body
  if (!source.src || source.kind === 'none') {
    body = (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--surface-2)] text-[var(--label-3)]">
        <Icon name="video" size={22} />
        <span className="text-[10.5px] font-bold">ویدیویی ثبت نشده است</span>
      </div>
    )
  } else if (source.kind === 'native' && failedSource !== source.src) {
    body = (
      <video
        key={source.src}
        src={nativeSrc}
        poster={publicMediaUrl(poster || undefined)}
        controls
        playsInline
        preload="metadata"
        className="h-full w-full bg-black object-contain"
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
