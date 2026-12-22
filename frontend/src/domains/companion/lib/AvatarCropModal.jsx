import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '@shared/ui/Icon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

const CROP_MIN_STAGE = 220
const CROP_MAX_STAGE = 300
const CROP_MAX_ZOOM = 3
const CROP_EXPORT_SIZE = 512

function cropFillScale(img, rotation, stage) {
  if (!img) return 1
  const turned = Math.abs(rotation) % 180 === 90
  const w = turned ? img.naturalHeight : img.naturalWidth
  const h = turned ? img.naturalWidth : img.naturalHeight
  return Math.max(stage / w, stage / h)
}

/**
 * Canvas-based photo crop editor shown after upload.
 * Drag to reposition; pinch, scroll or the slider to zoom; rotate in 90° steps.
 */
export function PhotoCropModal({ src, onConfirm, onCancel, isFa = true }) {
  const canvasRef = useRef(null)
  const imgRef = useRef(null)
  const stageRef = useRef(CROP_MAX_STAGE)
  const viewRef = useRef({ zoom: 1, rotation: 0, x: 0, y: 0 })
  const pointersRef = useRef(new Map())
  const gestureRef = useRef(null)
  const [stage, setStage] = useState(CROP_MAX_STAGE)
  const [zoom, setZoom] = useState(1)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    const img = imgRef.current
    if (!canvas || !img) return
    const size = stageRef.current
    const dpr = canvas.width / size || 1
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const v = viewRef.current
    const scale = cropFillScale(img, v.rotation, size) * v.zoom
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, size, size)
    ctx.save()
    ctx.translate(size / 2 + v.x, size / 2 + v.y)
    ctx.rotate((v.rotation * Math.PI) / 180)
    ctx.scale(scale, scale)
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
    ctx.restore()
    ctx.save()
    ctx.globalCompositeOperation = 'destination-in'
    ctx.beginPath()
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }, [])

  const clampPan = useCallback(() => {
    const img = imgRef.current
    if (!img) return
    const size = stageRef.current
    const v = viewRef.current
    const scale = cropFillScale(img, v.rotation, size) * v.zoom
    const turned = Math.abs(v.rotation) % 180 === 90
    const halfW = ((turned ? img.naturalHeight : img.naturalWidth) * scale) / 2
    const halfH = ((turned ? img.naturalWidth : img.naturalHeight) * scale) / 2
    const maxX = Math.max(0, halfW - size / 2)
    const maxY = Math.max(0, halfH - size / 2)
    v.x = Math.min(maxX, Math.max(-maxX, v.x))
    v.y = Math.min(maxY, Math.max(-maxY, v.y))
  }, [])

  const applyZoom = useCallback((nextZoom) => {
    const v = viewRef.current
    v.zoom = Math.min(CROP_MAX_ZOOM, Math.max(1, nextZoom))
    clampPan()
    setZoom(v.zoom)
    draw()
  }, [clampPan, draw])

  const zoomByRef = useRef(applyZoom)
  zoomByRef.current = applyZoom

  const resetView = () => {
    viewRef.current = { zoom: 1, rotation: 0, x: 0, y: 0 }
    setZoom(1)
    draw()
  }

  const rotate = () => {
    const v = viewRef.current
    v.rotation = (v.rotation + 90) % 360
    clampPan()
    draw()
  }

  useEffect(() => {
    setReady(false)
    setError(null)
    setZoom(1)
    viewRef.current = { zoom: 1, rotation: 0, x: 0, y: 0 }
    imgRef.current = null
    const img = new Image()
    img.onload = () => {
      imgRef.current = img
      setReady(true)
    }
    img.onerror = () => setError(t("Could not read this image. Try another one."))
    img.src = src
    return () => { img.onload = null; img.onerror = null }
  }, [src, isFa])

  useEffect(() => {
    const measure = () => {
      const vw = Math.min(window.innerWidth || CROP_MAX_STAGE, 560)
      const next = Math.max(CROP_MIN_STAGE, Math.min(CROP_MAX_STAGE, vw - 72))
      stageRef.current = next
      setStage(next)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  useLayoutEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const dpr = Math.min(3, window.devicePixelRatio || 1)
    canvas.width = Math.round(stage * dpr)
    canvas.height = Math.round(stage * dpr)
    if (imgRef.current) {
      clampPan()
      draw()
    }
  }, [stage, ready, clampPan, draw])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.preventDefault()
      e.stopPropagation()
      onCancel?.()
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onCancel])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const onWheel = (e) => {
      e.preventDefault()
      zoomByRef.current(viewRef.current.zoom * (e.deltaY < 0 ? 1.08 : 0.93))
    }
    canvas.addEventListener('wheel', onWheel, { passive: false })
    return () => canvas.removeEventListener('wheel', onWheel)
  }, [])

  const pointOf = e => ({ x: e.clientX, y: e.clientY })
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
  const stop = e => e.stopPropagation()

  const onPointerDown = (e) => {
    e.preventDefault()
    e.stopPropagation()
    try { e.currentTarget.setPointerCapture(e.pointerId) } catch {}
    pointersRef.current.set(e.pointerId, pointOf(e))
    const pts = [...pointersRef.current.values()]
    if (pts.length === 1) {
      gestureRef.current = { mode: 'pan', lastX: pts[0].x, lastY: pts[0].y }
    } else if (pts.length === 2) {
      gestureRef.current = { mode: 'pinch', startDist: distance(pts[0], pts[1]) || 1, startZoom: viewRef.current.zoom }
    }
  }

  const onPointerMove = (e) => {
    if (!pointersRef.current.has(e.pointerId)) return
    e.preventDefault()
    e.stopPropagation()
    pointersRef.current.set(e.pointerId, pointOf(e))
    const pts = [...pointersRef.current.values()]
    const gesture = gestureRef.current
    if (pts.length >= 2) {
      const dist = distance(pts[0], pts[1])
      if (gesture?.mode !== 'pinch' || !gesture.startDist) {
        gestureRef.current = { mode: 'pinch', startDist: dist || 1, startZoom: viewRef.current.zoom }
        return
      }
      applyZoom(gesture.startZoom * (dist / gesture.startDist))
      return
    }
    if (gesture?.mode !== 'pan') return
    const v = viewRef.current
    v.x += e.clientX - gesture.lastX
    v.y += e.clientY - gesture.lastY
    gesture.lastX = e.clientX
    gesture.lastY = e.clientY
    clampPan()
    draw()
  }

  const onPointerUp = (e) => {
    e.stopPropagation()
    pointersRef.current.delete(e.pointerId)
    const pts = [...pointersRef.current.values()]
    gestureRef.current = pts.length === 1
      ? { mode: 'pan', lastX: pts[0].x, lastY: pts[0].y }
      : null
  }

  const handleConfirm = () => {
    const img = imgRef.current
    if (!img) return
    const out = document.createElement('canvas')
    out.width = CROP_EXPORT_SIZE
    out.height = CROP_EXPORT_SIZE
    const ctx = out.getContext('2d')
    if (!ctx) return
    const k = CROP_EXPORT_SIZE / stageRef.current
    const v = viewRef.current
    const scale = cropFillScale(img, v.rotation, stageRef.current) * v.zoom
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, CROP_EXPORT_SIZE, CROP_EXPORT_SIZE)
    ctx.save()
    ctx.translate(CROP_EXPORT_SIZE / 2 + v.x * k, CROP_EXPORT_SIZE / 2 + v.y * k)
    ctx.rotate((v.rotation * Math.PI) / 180)
    ctx.scale(scale * k, scale * k)
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
    ctx.restore()
    onConfirm(out.toDataURL('image/jpeg', 0.9))
  }

  const ctlBtn = 'w-9 h-9 shrink-0 rounded-xl bg-(--surface-2) text-(--label-2) flex items-center justify-center hover:bg-(--surface-3) active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:pointer-events-none'

  const modal = (
    <div
      dir="rtl"
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 overscroll-contain"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel?.() }}
      onPointerDown={stop} onPointerMove={stop} onPointerUp={stop}
      onTouchStart={stop} onTouchMove={stop} onTouchEnd={stop}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("Crop profile photo")}
        className="w-full max-w-[360px] max-h-[calc(100dvh-32px)] overflow-y-auto bg-(--surface-card) rounded-[28px] p-4 shadow-2xl flex flex-col items-center gap-3"
        onClick={stop}
      >
        <div className="w-full flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-[15px] font-black text-(--label) leading-tight">
              {t("Crop Profile Photo")}
            </h3>
            <p className="mt-1 text-[10.5px] leading-relaxed text-(--label-3)">
              {t("Drag, zoom and rotate to frame your photo.")}
            </p>
          </div>
          <button type="button" onClick={onCancel} aria-label={t("Close")}
            className="w-8 h-8 shrink-0 rounded-full bg-(--surface-2) text-(--label-2) flex items-center justify-center hover:bg-(--surface-3) active:scale-95 transition-colors cursor-pointer">
            <Icon name="xmark" style={{ fontSize: 13 }} />
          </button>
        </div>

        <div className="relative rounded-full ring-4 ring-[#0284C7]/25 bg-(--surface-2) shadow-lg"
          style={{ width: stage, height: stage }}>
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <canvas
              ref={canvasRef}
              style={{ width: stage, height: stage, touchAction: 'none' }}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              className="block cursor-grab active:cursor-grabbing touch-none"
            />
          </div>
          {!ready && !error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-(--label-3)">
              <span className="w-6 h-6 rounded-full border-2 border-[#0284C7]/25 border-t-[#0284C7] animate-spin" />
              <span className="text-[10.5px]">{t("Preparing…")}</span>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
              <span className="text-[11px] font-bold leading-relaxed text-(--label-2)">{error}</span>
            </div>
          )}
        </div>

        <div className={`w-full flex items-center gap-1.5 ${ready && !error ? '' : 'opacity-40 pointer-events-none'}`}>
          <button type="button" className={ctlBtn} onClick={resetView}
            title={t("Reset")} aria-label={t("Reset")}>
            <Icon name="undo" style={{ fontSize: 15 }} />
          </button>
          <button type="button" className={ctlBtn} onClick={rotate}
            title={t("Rotate 90°")} aria-label={t("Rotate 90°")}>
            <Icon name="rotateCcw" style={{ fontSize: 15 }} />
          </button>
          <input
            type="range" min={1} max={CROP_MAX_ZOOM} step={0.01} value={zoom}
            onChange={e => applyZoom(Number(e.target.value))}
            aria-label={t("Zoom")}
            className="flex-1 h-1.5 accent-[#0284C7] cursor-pointer"
          />
          <span className="w-9 shrink-0 text-center text-[10.5px] font-bold tabular-nums text-(--label-2)" dir="ltr">
            {zoom.toFixed(1)}×
          </span>
        </div>

        <div className="flex gap-2 w-full pt-0.5">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-2xl border border-black/10 dark:border-white/10 text-[13px] font-bold text-(--label-2) hover:bg-(--surface-2) active:scale-[0.98] transition-all cursor-pointer"
          >
            {t("Cancel")}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={!ready || !!error}
            className="flex-1 py-2.5 rounded-2xl bg-[#0284C7] text-white text-[13px] font-black hover:bg-[#0369A1] active:scale-[0.98] transition-all shadow-sm cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
          >
            {t("Confirm")}
          </button>
        </div>
      </div>
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal
}
