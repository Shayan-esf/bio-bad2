import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const DEFAULT_MAX_BENTO = 6

/**
 * Returns Tailwind grid placement classes tailored for count 1..6 so
 * there are zero awkward holes or lopsided rows.
 */
function getBentoSpan(index, count) {
  if (count === 1) {
    return 'col-span-3 row-span-3 h-52 sm:h-72'
  }
  if (count === 2) {
    return 'col-span-1 h-36 sm:h-48'
  }
  if (count === 3) {
    if (index === 0) return 'col-span-2 row-span-2'
    return 'col-span-1 row-span-1'
  }
  if (count === 4) {
    if (index === 0) return 'col-span-2 row-span-2'
    if (index === 3) return 'col-span-3 row-span-1 h-20 sm:h-24'
    return 'col-span-1 row-span-1'
  }
  if (count === 5) {
    if (index === 0) return 'col-span-2 row-span-2'
    if (index === 1 || index === 2) return 'col-span-1 row-span-1'
    if (index === 3) return 'col-span-1 row-span-1'
    if (index === 4) return 'col-span-2 row-span-1'
    return 'col-span-1 row-span-1'
  }
  // count >= 6: 2x2 hero + 2 stacked + 3 in bottom row
  if (index === 0) return 'col-span-2 row-span-2'
  return 'col-span-1 row-span-1'
}

/**
 * Responsive Bento container grid classes based on photo count
 */
function getContainerGridClass(count) {
  if (count === 1) return 'grid grid-cols-1'
  if (count === 2) return 'grid grid-cols-2 gap-2'
  return 'grid grid-cols-3 auto-rows-[78px] sm:auto-rows-[104px] gap-2 grid-flow-row-dense'
}

export default function BentoGallery({
  images = [],
  maxBento = DEFAULT_MAX_BENTO,
  isFa = true,
  accent = 'amber', // 'amber' | 'blue' | 'teal'
  title = '',
}) {
  const [active, setActive] = useState(null)
  const [broken, setBroken] = useState(() => ({}))
  const closeRef = useRef(null)

  // Normalize image objects { url, caption }
  const normalized = images
    .map(img => (typeof img === 'string' ? { url: img, caption: '' } : img))
    .filter(img => Boolean(img?.url))

  const bentoCount = Math.min(normalized.length, maxBento)
  const bentoImages = normalized.slice(0, bentoCount)
  const queueImages = normalized.slice(bentoCount)
  const hasQueue = queueImages.length > 0

  const accentRing = {
    amber: 'focus-visible:ring-amber-500/70',
    blue: 'focus-visible:ring-blue-500/70',
    teal: 'focus-visible:ring-teal-500/70',
  }[accent] || 'focus-visible:ring-amber-500/70'

  const accentBadge = {
    amber: 'bg-amber-500 text-stone-950',
    blue: 'bg-blue-600 text-white',
    teal: 'bg-teal-600 text-white',
  }[accent] || 'bg-amber-500 text-stone-950'

  const accentBorder = {
    amber: 'border-amber-400',
    blue: 'border-blue-400',
    teal: 'border-teal-400',
  }[accent] || 'border-amber-400'

  useEffect(() => {
    if (active == null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = event => {
      if (event.key === 'Escape') {
        setActive(null)
      } else if (event.key === 'ArrowRight') {
        setActive(i => (i == null ? i : (i + (isFa ? -1 : 1) + normalized.length) % normalized.length))
      } else if (event.key === 'ArrowLeft') {
        setActive(i => (i == null ? i : (i + (isFa ? 1 : -1) + normalized.length) % normalized.length))
      }
    }

    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [active, normalized.length, isFa])

  if (!normalized.length) return null

  const step = direction =>
    setActive(i => (i == null ? i : (i + direction + normalized.length) % normalized.length))

  const current = active == null ? null : normalized[active]

  return (
    <div className="space-y-3">
      {/* 1. Primary Bento Grid Showcase */}
      <div className={getContainerGridClass(bentoImages.length)}>
        {bentoImages.map((image, index) => {
          const isLastBento = index === bentoImages.length - 1
          const showQueueOverlay = isLastBento && hasQueue

          return (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={
                isFa
                  ? `مشاهده تصویر ${toPersianDigits(index + 1)} از گالری`
                  : `Open gallery image ${index + 1}`
              }
              className={`relative group overflow-hidden rounded-2xl bg-[var(--surface-2)] cursor-pointer focus:outline-none focus-visible:ring-2 ${accentRing} ${getBentoSpan(
                index,
                bentoImages.length
              )}`}
            >
              {broken[image.url] ? (
                <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-stone-800 to-stone-900 text-white/50">
                  <Icon name="image" size={24} />
                </span>
              ) : (
                <img
                  src={publicMediaUrl(image.url)}
                  alt={image.caption || (isFa ? 'تصویر گالری' : 'Gallery photo')}
                  loading="lazy"
                  decoding="async"
                  onError={() => setBroken(prev => ({ ...prev, [image.url]: true }))}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}

              {/* Gradient Scrim */}
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

              {/* Caption */}
              {image.caption && !showQueueOverlay && (
                <span className="absolute bottom-2 start-2 end-7 text-[10px] font-bold text-white truncate text-start drop-shadow-sm">
                  {image.caption}
                </span>
              )}

              {/* Expand Hint */}
              {!showQueueOverlay && (
                <span className="absolute bottom-1.5 end-1.5 w-6 h-6 rounded-md bg-black/40 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Icon name="expand" size={12} />
                </span>
              )}

              {/* Overflow Indicator on last tile if queue exists */}
              {showQueueOverlay && (
                <span className="absolute inset-0 bg-black/60 backdrop-blur-[2px] flex flex-col items-center justify-center gap-1 text-white">
                  <span className="text-lg sm:text-xl font-black leading-none tabular-nums">
                    +{toPersianDigits(queueImages.length)}
                  </span>
                  <span className="text-[10px] font-bold">
                    {isFa ? 'عکس دیگر در صف' : 'more in queue'}
                  </span>
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* 2. Photo Queue Reel (Outside of Bento Grid) */}
      {hasQueue && (
        <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-black text-[var(--label)]">
              <Icon name="image" size={14} className="text-[var(--label-2)]" />
              <span>
                {isFa
                  ? `صف سایر تصاویر (${toPersianDigits(queueImages.length)} عکس در صف آلبوم)`
                  : `Photo queue (${queueImages.length} images)`}
              </span>
            </div>
            <span className="text-[10px] text-[var(--label-3)] font-medium">
              {isFa ? 'برای نمایش کامل لمس کنید' : 'Tap to expand'}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 px-0.5">
            {queueImages.map((image, qIdx) => {
              const globalIndex = bentoCount + qIdx
              return (
                <button
                  key={`${image.url}-${globalIndex}`}
                  type="button"
                  onClick={() => setActive(globalIndex)}
                  title={image.caption || `عکس #${globalIndex + 1}`}
                  className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-[var(--sep)] bg-[var(--surface-card)] cursor-pointer group focus:outline-none focus-visible:ring-2 ${accentRing}`}
                >
                  <img
                    src={publicMediaUrl(image.url)}
                    alt={image.caption || ''}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />

                  {/* Index Badge */}
                  <span className="absolute top-1 start-1 px-1.5 py-0.2 rounded-md bg-black/60 backdrop-blur-xs text-[9px] font-black text-white font-mono">
                    #{toPersianDigits(globalIndex + 1)}
                  </span>

                  {/* Caption preview if available */}
                  {image.caption && (
                    <span className="absolute bottom-0 inset-x-0 p-1 bg-black/70 backdrop-blur-xs text-[8.5px] font-bold text-white truncate text-start">
                      {image.caption}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 3. Fullscreen Lightbox Portal */}
      {current &&
        createPortal(
          <div
            className="fixed inset-0 z-[140] flex flex-col bg-black/95 backdrop-blur-md animate-in fade-in duration-200 select-none"
            role="dialog"
            aria-modal="true"
            aria-label={isFa ? 'گالری تصاویر' : 'Photo gallery'}
            onClick={() => setActive(null)}
          >
            {/* Top Bar */}
            <div
              className="flex items-center justify-between gap-3 p-3 sm:p-4 text-white z-10"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-2">
                <span className="text-xs font-black tabular-nums bg-white/10 px-2.5 py-1 rounded-full border border-white/15">
                  {isFa
                    ? `${toPersianDigits(active + 1)} از ${toPersianDigits(normalized.length)}`
                    : `${active + 1} / ${normalized.length}`}
                </span>
                {active >= bentoCount && (
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${accentBadge}`}>
                    {isFa ? 'تصویر در صف' : 'In queue'}
                  </span>
                )}
              </div>

              <button
                ref={closeRef}
                type="button"
                onClick={() => setActive(null)}
                aria-label={isFa ? 'بستن' : 'Close'}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-md text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                ✕
              </button>
            </div>

            {/* Main Stage */}
            <div
              className="relative flex-1 min-h-0 flex items-center justify-center px-4"
              onClick={e => e.stopPropagation()}
            >
              {normalized.length > 1 && (
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={isFa ? 'تصویر قبلی' : 'Previous'}
                  className="absolute start-3 z-10 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 backdrop-blur-md text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
                >
                  <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} size={20} />
                </button>
              )}

              <img
                src={publicMediaUrl(current.url)}
                alt={current.caption || ''}
                className="max-w-full max-h-[75vh] object-contain rounded-2xl shadow-2xl"
              />

              {normalized.length > 1 && (
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={isFa ? 'تصویر بعدی' : 'Next'}
                  className="absolute end-3 z-10 w-11 h-11 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 backdrop-blur-md text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
                >
                  <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={20} />
                </button>
              )}
            </div>

            {/* Caption */}
            {current.caption && (
              <div
                className="px-4 py-2 text-center text-xs font-bold text-white/90 drop-shadow-sm"
                onClick={e => e.stopPropagation()}
              >
                {current.caption}
              </div>
            )}

            {/* Bottom Thumbnail Strip */}
            {normalized.length > 1 && (
              <div
                className="p-3 bg-black/60 border-t border-white/10 overflow-x-auto no-scrollbar scroll-smooth flex items-center justify-center gap-2"
                onClick={e => e.stopPropagation()}
              >
                {normalized.map((img, idx) => {
                  const isCur = idx === active
                  return (
                    <button
                      key={`strip-${img.url}-${idx}`}
                      type="button"
                      onClick={() => setActive(idx)}
                      className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                        isCur
                          ? `${accentBorder} scale-105 shadow-md`
                          : 'border-white/20 opacity-60 hover:opacity-90'
                      }`}
                    >
                      <img src={publicMediaUrl(img.url)} alt="" className="w-full h-full object-cover" />
                    </button>
                  )
                })}
              </div>
            )}
          </div>,
          document.body
        )}
    </div>
  )
}
