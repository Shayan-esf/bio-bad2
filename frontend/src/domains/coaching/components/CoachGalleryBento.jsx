import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const MAX_TILES = 6

function spanClass(index, count) {
  if (index === 0) return count === 1 ? 'col-span-2 sm:col-span-3 row-span-2' : 'col-span-2 row-span-2'
  if (count === 2) return 'col-span-2 sm:col-span-1 row-span-2'
  if (count === 4 && index === 3) return 'col-span-2 sm:col-span-3'
  if (count === 5 && index === 4) return 'col-span-2 sm:col-span-2'
  return 'col-span-1 row-span-1'
}

export default function CoachGalleryBento({ images = [], isFa = true }) {
  const [active, setActive] = useState(null)
  const [broken, setBroken] = useState(() => ({}))
  const closeRef = useRef(null)

  const visible = images.slice(0, MAX_TILES)
  const hidden = Math.max(0, images.length - MAX_TILES)

  useEffect(() => {
    if (active == null) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = event => {
      if (event.key === 'Escape') setActive(null)
      else if (event.key === 'ArrowRight') {
        setActive(index => (index == null ? index : (index + (isFa ? -1 : 1) + images.length) % images.length))
      } else if (event.key === 'ArrowLeft') {
        setActive(index => (index == null ? index : (index + (isFa ? 1 : -1) + images.length) % images.length))
      }
    }
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [active, images.length, isFa])

  if (!images.length) return null

  const step = direction =>
    setActive(index => (index == null ? index : (index + direction + images.length) % images.length))

  const current = active == null ? null : images[active]

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 auto-rows-[78px] sm:auto-rows-[108px] gap-2 grid-flow-row-dense">
        {visible.map((image, index) => {
          const isLast = index === visible.length - 1
          return (
            <button
              key={`${image.url}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={
                isFa
                  ? `مشاهده تصویر ${toPersianDigits(index + 1)} از گالری مربی`
                  : `Open coach gallery image ${index + 1}`
              }
              className={`relative group overflow-hidden rounded-2xl bg-[var(--surface-2)] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/70 ${spanClass(index, visible.length)}`}
            >
              {broken[image.url] ? (
                <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-amber-600/40 via-orange-700/30 to-stone-900/50 text-white/70">
                  <Icon name="image" size={22} />
                </span>
              ) : (
                <img
                  src={image.url}
                  alt={image.caption || (isFa ? 'تصویر مربی' : 'Coach photo')}
                  loading="lazy"
                  decoding="async"
                  onError={() => setBroken(prev => ({ ...prev, [image.url]: true }))}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-transparent" />
              {image.caption && (
                <span className="absolute bottom-2 start-2 end-7 text-[9.5px] font-bold text-white truncate text-start drop-shadow-sm">
                  {image.caption}
                </span>
              )}
              <span className="absolute bottom-1.5 end-1.5 w-5 h-5 rounded-md bg-black/45 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Icon name="expand" size={11} />
              </span>
              {isLast && hidden > 0 && (
                <span className="absolute inset-0 bg-black/55 backdrop-blur-[2px] flex flex-col items-center justify-center gap-0.5 text-white">
                  <span className="text-base font-black leading-none">+{toPersianDigits(hidden)}</span>
                  <span className="text-[9px] font-bold">{isFa ? 'عکس دیگر' : 'more'}</span>
                </span>
              )}
            </button>
          )
        })}
      </div>

      {current &&
        createPortal(
          <div
            className="fixed inset-0 z-[120] flex flex-col bg-black/90 backdrop-blur-sm animate-in fade-in duration-200"
            role="dialog"
            aria-modal="true"
            aria-label={isFa ? 'گالری تصاویر مربی' : 'Coach photo gallery'}
            onClick={() => setActive(null)}
          >
            <div
              className="flex items-center justify-between gap-3 p-3 sm:p-4 text-white"
              onClick={event => event.stopPropagation()}
            >
              <span className="text-[11px] font-black tabular-nums text-white/80">
                {isFa
                  ? `${toPersianDigits(active + 1)} از ${toPersianDigits(images.length)}`
                  : `${active + 1} / ${images.length}`}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setActive(null)}
                aria-label={isFa ? 'بستن گالری' : 'Close gallery'}
                className="w-9 h-9 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 backdrop-blur-md text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                <Icon name="xmark" size={17} />
              </button>
            </div>

            <div
              className="relative flex-1 min-h-0 flex items-center justify-center px-3 pb-3"
              onClick={event => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label={isFa ? 'تصویر قبلی' : 'Previous image'}
                className="absolute start-2 z-10 w-10 h-10 rounded-full bg-black/45 hover:bg-black/65 border border-white/15 backdrop-blur-md text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} size={19} />
              </button>

              <img
                src={current.url}
                alt={current.caption || (isFa ? 'تصویر مربی' : 'Coach photo')}
                className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
              />

              <button
                type="button"
                onClick={() => step(1)}
                aria-label={isFa ? 'تصویر بعدی' : 'Next image'}
                className="absolute end-2 z-10 w-10 h-10 rounded-full bg-black/45 hover:bg-black/65 border border-white/15 backdrop-blur-md text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={19} />
              </button>
            </div>

            {current.caption && (
              <div
                className="px-4 pb-6 text-center text-[11.5px] font-bold text-white/85"
                onClick={event => event.stopPropagation()}
              >
                {current.caption}
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  )
}
