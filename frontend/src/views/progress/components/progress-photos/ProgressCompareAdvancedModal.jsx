import React, { useState, useRef } from 'react'
import { useMediaUrl } from '../../../../components/media/CustomMedia.jsx'
import Icon from '../../../../components/ui/Icon.jsx'
import { fmtDate } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { daysBetween } from '../../lib/progress-photos-meta.js'

export default function ProgressCompareAdvancedModal({ a, b, close, metaA, metaB, isFa = true }) {
  const before = useMediaUrl(a.m)
  const after = useMediaUrl(b.m)
  const [pct, setPct] = useState(50)
  const [showGrid, setShowGrid] = useState(false)
  const stageRef = useRef(null)
  const dragging = useRef(false)

  const setFromClientX = x => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    if (!rect.width) return
    setPct(Math.max(0, Math.min(100, ((x - rect.left) / rect.width) * 100)))
  }

  const onPointerDown = e => {
    dragging.current = true
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setFromClientX(e.clientX)
  }
  const onPointerMove = e => {
    if (dragging.current) setFromClientX(e.clientX)
  }
  const endDrag = () => {
    dragging.current = false
  }

  const days = daysBetween(a.d, b.d)

  // Weight delta
  const weightA = metaA?.weightKg
  const weightB = metaB?.weightKg
  let weightDeltaText = null
  let isLoss = false
  if (weightA && weightB) {
    const diff = Math.round((weightB - weightA) * 10) / 10
    const sign = diff > 0 ? '+' : ''
    weightDeltaText = `${sign}${diff} kg`
    isLoss = diff < 0
  }

  return (
    <div className="mviewer" role="dialog" aria-modal="true" aria-label="Compare photos">
      {/* Top Header Bar */}
      <div className="mviewer-bar">
        <button
          type="button"
          className="iconbtn"
          aria-label="Close"
          onClick={close}
        >
          <Icon name="xmark" />
        </button>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="mviewer-count">
            {days > 0
              ? (isFa ? `${toPersianDigits(days)} روز فاصله زمانی` : `${days} days apart`)
              : (isFa ? 'همان روز' : 'Same day')}
          </span>

          {weightDeltaText && (
            <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black border ${
              isLoss
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'bg-orange-500/20 text-orange-300 border-orange-500/30'
            }`}>
              {isFa ? `تغییر وزن: ${toPersianDigits(weightDeltaText)}` : `Weight: ${weightDeltaText}`}
            </span>
          )}
        </div>

        {/* Toggle symmetry alignment grid */}
        <button
          type="button"
          onClick={() => setShowGrid(!showGrid)}
          className={`iconbtn transition-colors ${showGrid ? 'text-emerald-400 bg-white/10' : 'text-white/70 hover:text-white'}`}
          title={isFa ? 'خطوط تراز تقارن' : 'Symmetry Grid'}
        >
          <Icon name="grid" />
        </button>
      </div>

      {/* Comparison Stage (Must stay dir="ltr" and have .pp-compare for tests) */}
      <div
        className="pp-compare"
        dir="ltr"
        ref={stageRef}
        data-swipe-ignore
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {after.url && <img className="pp-img" src={after.url} alt="" draggable={false} />}
        {before.url && (
          <img
            className="pp-img"
            src={before.url}
            alt=""
            draggable={false}
            style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
          />
        )}

        {/* Optional Symmetry Grid Overlay */}
        {showGrid && (
          <div className="absolute inset-0 pointer-events-none z-10 opacity-35 flex flex-col justify-between">
            <div className="w-full h-px bg-white/60 border-t border-dashed border-white/80 mt-[22%]" />
            <div className="w-full h-px bg-white/60 border-t border-dashed border-white/80" />
            <div className="w-full h-px bg-white/60 border-t border-dashed border-white/80 mb-[22%]" />
            <div className="absolute inset-y-0 start-1/2 w-px bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
          </div>
        )}

        <div className="pp-handle" style={{ insetInlineStart: pct + '%' }}>
          <div className="pp-grip flex items-center justify-center text-zinc-800 shadow-xl border border-white/60">
            <Icon name="chevronsUpDown" size={17} className="rotate-90" />
          </div>
        </div>

        <div className="pp-label pp-label-before backdrop-blur-md">
          <span className="font-black text-emerald-400 me-1.5">{isFa ? 'قبل:' : 'Before:'}</span>
          <span>{fmtDate(a.d, true)}</span>
          {weightA && <span className="ms-1.5 opacity-90 text-[10.5px]">({isFa ? `${toPersianDigits(weightA)}kg` : `${weightA}kg`})</span>}
        </div>

        <div className="pp-label pp-label-after backdrop-blur-md">
          <span className="font-black text-blue-400 me-1.5">{isFa ? 'بعد:' : 'After:'}</span>
          <span>{fmtDate(b.d, true)}</span>
          {weightB && <span className="ms-1.5 opacity-90 text-[10.5px]">({isFa ? `${toPersianDigits(weightB)}kg` : `${weightB}kg`})</span>}
        </div>
      </div>
    </div>
  )
}
