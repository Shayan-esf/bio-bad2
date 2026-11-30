import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useState } from 'react'

export function BeforeAfterImageCompare({
  beforeUrl,
  afterUrl,
  alt = 'مقایسه تحول شاگرد',
  aspectRatio = 'aspect-[4/3]',
}) {
  const [sliderPos, setSliderPos] = useState(50)
  const [isDragging, setIsDragging] = useState(false)

  const handleMove = (clientX, rect) => {
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width))
    const pct = Math.max(5, Math.min(95, Math.round((x / rect.width) * 100)))
    setSliderPos(pct)
  }

  const handleTouchMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (e.touches?.[0]) handleMove(e.touches[0].clientX, rect)
  }

  const handleMouseMove = (e) => {
    if (!isDragging && e.buttons !== 1) return
    const rect = e.currentTarget.getBoundingClientRect()
    handleMove(e.clientX, rect)
  }

  return (
    <div
      className={`relative select-none overflow-hidden rounded-2xl bg-stone-900 ${aspectRatio} group touch-none cursor-ew-resize`}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      onMouseDown={() => setIsDragging(true)}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
    >
      {/* After image (Base background) */}
      <img
        src={publicMediaUrl(afterUrl)}
        alt={`${alt} - بعد از دوره`}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        loading="lazy"
      />
      <div className="absolute top-2.5 end-2.5 z-10 px-2.5 py-1 rounded-lg bg-emerald-500/90 backdrop-blur-md text-stone-950 font-black text-[10px] shadow-sm">
        بعد از دوره
      </div>

      {/* Before image (Clipped overlay) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
      >
        <img
          src={publicMediaUrl(beforeUrl)}
          alt={`${alt} - قبل از دوره`}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-2.5 start-2.5 z-10 px-2.5 py-1 rounded-lg bg-stone-950/80 backdrop-blur-md text-white font-black text-[10px] shadow-sm border border-white/10">
          قبل از دوره
        </div>
      </div>

      {/* Vertical Slider Handle Line */}
      <div
        className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_10px_rgba(0,0,0,0.6)] pointer-events-none z-20"
        style={{ left: `${sliderPos}%` }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full bg-white text-stone-900 shadow-lg flex items-center justify-center text-[10px] font-black border border-stone-200">
          ↔
        </div>
      </div>
    </div>
  )
}
