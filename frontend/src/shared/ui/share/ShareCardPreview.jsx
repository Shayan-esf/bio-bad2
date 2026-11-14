import { useEffect, useRef, useState } from 'react'
import { FORMAT_BY_ID } from './share-card-model.js'
import { paintShareCard } from './share-card-canvas.js'

/**
 * The live canvas. It is painted by the exact same layout and drawers as the export, at a
 * smaller pixel width, so every toggle, theme and keystroke is visible before anything is saved.
 */
export default function ShareCardPreview({ card, formatId = 'story', themeId, width = 540, className = '', onLayout }) {
  const canvasRef = useRef(null)
  const tokenRef = useRef(0)
  const layoutCb = useRef(onLayout)
  layoutCb.current = onLayout
  const [ready, setReady] = useState(false)
  const format = FORMAT_BY_ID[formatId] || FORMAT_BY_ID.story

  useEffect(() => {
    const token = ++tokenRef.current
    setReady(false)
    const timer = setTimeout(async () => {
      const canvas = canvasRef.current
      if (!canvas) return
      let painted = null
      try {
        painted = await paintShareCard(canvas, card, { formatId, themeId, width })
      } catch {
        /* a missing canvas API leaves the frame empty rather than throwing into the sheet */
      }
      if (tokenRef.current !== token) return
      setReady(true)
      layoutCb.current?.(painted?.layout || null)
    }, 110)
    return () => clearTimeout(timer)
  }, [card, formatId, themeId, width])

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[26px] border border-white/10 bg-slate-950 shadow-2xl ${className}`}
      style={{ aspectRatio: `${format.width} / ${format.height}` }}
    >
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        role="img"
        aria-label={card?.isFa === false ? 'Share card preview' : 'پیش‌نمایش کارت اشتراک‌گذاری'}
      />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-950/40 backdrop-blur-[2px]">
          <span className="h-7 w-7 animate-spin rounded-full border-2 border-white/25 border-t-white/80" />
        </div>
      )}
    </div>
  )
}
