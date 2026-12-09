import React, { useRef, useState, useEffect, useCallback, useId } from 'react'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { vibrate } from '@app/lib/sound.js'
import Icon from '../Icon.jsx'

const TICK_GAP = 10 // px per 1 cm on the vertical ruler
const VISIBLE_RADIUS = 13 // ±13 cm visible around currentHeight

/**
 * Creative Anthropometric Height Stadiometer & Vertical Tactile Ruler
 * Ever Health / BioPad vertical ruler with direct keyboard numeric input dialog.
 */
export default function HeightStadiometerRuler({
  value = 175,
  onChange,
  gender = 'male',
  unit = 'metric',
  onUnitChange,
  min = 120,
  max = 225,
  showHeader = true,
  showEvaluation = true,
  accentColor = '#0284C7',
}) {
  const currentHeight = Math.max(min, Math.min(max, Math.round(Number(value) || 175)))
  const rulerRef = useRef(null)
  const dialogRef = useRef(null)
  const inputRef = useRef(null)
  const isDragging = useRef(false)
  const startY = useRef(0)
  const startVal = useRef(currentHeight)
  const titleId = useId()

  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const [draftHeight, setDraftHeight] = useState(String(currentHeight))

  // Gender-based normal population ranges (cm)
  const isMale = gender !== 'female'
  const normalMin = isMale ? 168 : 156
  const normalMax = isMale ? 186 : 173

  // Height anthropometric evaluation
  let heightTag = 'متوسط و متناسب'
  let tagColor = 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
  if (currentHeight < normalMin) {
    heightTag = 'قد کوتاه'
    tagColor = 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30'
  } else if (currentHeight > normalMax + 10) {
    heightTag = 'بسیار بلند و ورزشی'
    tagColor = 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/30'
  } else if (currentHeight > normalMax) {
    heightTag = 'بلند و کشیده'
    tagColor = 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30'
  }

  const setHeightClamped = useCallback(
    next => {
      const clamped = Math.max(min, Math.min(max, Math.round(next)))
      if (clamped !== currentHeight) {
        vibrate(8)
        onChange?.(clamped)
      }
    },
    [currentHeight, min, max, onChange]
  )

  // Vertical pointer drag handlers
  const handlePointerDown = e => {
    isDragging.current = true
    startY.current = e.clientY ?? e.touches?.[0]?.clientY ?? 0
    startVal.current = currentHeight
    try {
      e.currentTarget.setPointerCapture?.(e.pointerId)
    } catch {}
  }

  const handlePointerMove = e => {
    if (!isDragging.current) return
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0
    const deltaY = clientY - startY.current
    // Dragging down pulls higher numbers into the center; dragging up lowers height
    const stepDelta = Math.round(deltaY / TICK_GAP)
    setHeightClamped(startVal.current + stepDelta)
  }

  const handlePointerUp = e => {
    isDragging.current = false
    try {
      e?.currentTarget?.releasePointerCapture?.(e.pointerId)
    } catch {}
  }

  const handleWheel = e => {
    e.preventDefault()
    const dir = e.deltaY < 0 ? 1 : -1
    setHeightClamped(currentHeight + dir)
  }

  const handleRulerKeyDown = e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault()
      setHeightClamped(currentHeight + 1)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault()
      setHeightClamped(currentHeight - 1)
    } else if (e.key === 'PageUp') {
      e.preventDefault()
      setHeightClamped(currentHeight + 5)
    } else if (e.key === 'PageDown') {
      e.preventDefault()
      setHeightClamped(currentHeight - 5)
    }
  }

  // Open/close native <dialog> for direct keyboard input
  const openKeyboardDialog = () => {
    setDraftHeight(String(currentHeight))
    setKeyboardOpen(true)
  }

  const closeKeyboardDialog = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close()
    }
    setKeyboardOpen(false)
  }

  const commitDraftHeight = e => {
    e?.preventDefault()
    const parsed = Number(String(draftHeight).replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))
    if (!Number.isNaN(parsed) && parsed > 0) {
      setHeightClamped(parsed)
    }
    closeKeyboardDialog()
  }

  useEffect(() => {
    const dlg = dialogRef.current
    if (!dlg) return
    if (keyboardOpen && !dlg.open) {
      if (typeof dlg.showModal === 'function') {
        dlg.showModal()
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      })
    } else if (!keyboardOpen && dlg.open) {
      dlg.close()
    }
  }, [keyboardOpen])

  // Feet & inches representation
  const totalInches = Math.round(currentHeight / 2.54)
  const feet = Math.floor(totalInches / 12)
  const inches = totalInches % 12

  // Visible ticks window around currentHeight
  const visibleTicks = []
  for (let i = currentHeight - VISIBLE_RADIUS; i <= currentHeight + VISIBLE_RADIUS; i++) {
    if (i >= min && i <= max) {
      visibleTicks.push(i)
    }
  }

  return (
    <div className="space-y-3 max-w-sm mx-auto select-none">
      {/* Unit Switcher (optional) */}
      {onUnitChange && (
        <div className="flex justify-center">
          <div className="flex bg-[var(--surface-2)] p-1 rounded-2xl text-[11px] font-black border border-black/5 dark:border-white/5">
            <button
              type="button"
              onClick={() => onUnitChange('metric')}
              className={`px-3 py-1 rounded-xl cursor-pointer transition-all ${
                unit === 'metric'
                  ? 'bg-[var(--surface-card)] text-[#0284C7] shadow-xs'
                  : 'text-[var(--label-3)]'
              }`}
            >
              متریک (cm)
            </button>
            <button
              type="button"
              onClick={() => onUnitChange('imperial')}
              className={`px-3 py-1 rounded-xl cursor-pointer transition-all ${
                unit === 'imperial'
                  ? 'bg-[var(--surface-card)] text-[#0284C7] shadow-xs'
                  : 'text-[var(--label-3)]'
              }`}
            >
              امپریال (ft/in)
            </button>
          </div>
        </div>
      )}

      {/* Main Interactive Vertical Stadiometer Card */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 shadow-sm relative overflow-hidden">
        {/* Subtle Atmospheric Corner Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full blur-2xl opacity-50 dark:opacity-20"
          style={{ background: 'radial-gradient(circle, #E0F2FE 0%, transparent 70%)' }}
        />

        {/* Header Row */}
        <div className="relative z-10 flex items-center justify-between gap-2 mb-3">
          {showHeader ? (
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11.5px] font-bold text-[var(--label-3)] truncate">
                استادیومتر قد بدنی
              </span>
              {showEvaluation && (
                <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full border shrink-0 ${tagColor}`}>
                  {heightTag}
                </span>
              )}
            </div>
          ) : (
            <span className="text-[11.5px] font-bold text-[var(--label-3)]">قد (سانتی‌متر)</span>
          )}

          {/* Direct Keyboard Input Button */}
          <button
            type="button"
            onClick={openKeyboardDialog}
            aria-label="وارد کردن عددی قد"
            title="وارد کردن مستقیم عدد"
            className="w-9 h-9 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center shadow-xs cursor-pointer transition-all active:scale-95 shrink-0"
          >
            <Icon name="keyboard" style={{ fontSize: 18 }} />
          </button>
        </div>

        {/* Main Vertical Stage: Hero Readout + Vertical Ruler */}
        <div className="relative z-10 flex items-center justify-between gap-3 min-h-[256px]">
          {/* Center/Start: Hero Value & Denominator Anchor */}
          <div className="flex-1 flex flex-col items-center justify-center text-center py-2">
            <button
              type="button"
              onClick={openKeyboardDialog}
              title="برای تایپ عدد لمس کنید"
              className="group flex items-baseline gap-1.5 cursor-pointer rounded-2xl px-3 py-1.5 hover:bg-black/[0.03] dark:hover:bg-white/[0.04] transition-colors"
            >
              <span
                className="text-[54px] sm:text-[62px] font-black text-[var(--label)] tabular-nums leading-none tracking-tight"
              >
                {toPersianDigits(currentHeight)}
              </span>
              <span className="text-[15px] font-medium text-[var(--label-3)]">
                {unit === 'metric' ? 'cm' : 'سانتی‌متر'}
              </span>
            </button>

            {unit === 'imperial' && (
              <div className="text-[12px] font-mono font-bold text-[var(--label-3)] mt-1">
                ≈ {feet}&apos; {inches}&quot;
              </div>
            )}

            {showEvaluation && (
              <div className="text-[10.5px] text-[var(--label-3)] font-bold mt-2">
                میانگین جامعه: {toPersianDigits(normalMin)} تا {toPersianDigits(normalMax)} سانتی‌متر
              </div>
            )}

            {/* Subtle Quick Step Controls */}
            <div className="flex items-center justify-center gap-1.5 mt-4">
              <button
                type="button"
                onClick={() => setHeightClamped(currentHeight - 5)}
                aria-label="کاهش ۵ سانتی‌متر"
                className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 text-[11px] font-black text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-all active:scale-95"
              >
                -۵
              </button>
              <button
                type="button"
                onClick={() => setHeightClamped(currentHeight - 1)}
                aria-label="کاهش ۱ سانتی‌متر"
                className="w-8 h-8 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 text-[15px] font-black text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-all active:scale-95 flex items-center justify-center"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => setHeightClamped(currentHeight + 1)}
                aria-label="افزایش ۱ سانتی‌متر"
                className="w-8 h-8 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 text-[15px] font-black text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-all active:scale-95 flex items-center justify-center"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => setHeightClamped(currentHeight + 5)}
                aria-label="افزایش ۵ سانتی‌متر"
                className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 text-[11px] font-black text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-all active:scale-95"
              >
                +۵
              </button>
            </div>
          </div>

          {/* Vertical Tactile Ruler Strip */}
          <div
            ref={rulerRef}
            role="slider"
            tabIndex={0}
            aria-label="خط‌کش عمودی انتخاب قد"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={currentHeight}
            dir="ltr"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            onKeyDown={handleRulerKeyDown}
            className="relative w-24 sm:w-28 h-[256px] rounded-2xl bg-[var(--surface-card)]/70 dark:bg-black/20 border border-black/5 dark:border-white/10 shadow-inner cursor-ns-resize touch-none overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
            style={{
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 16%, black 84%, transparent 100%)',
            }}
          >
            {/* Fixed Center Indicator Bar */}
            <div
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-2 w-10 h-[3px] rounded-full z-20 shadow-sm"
              style={{ backgroundColor: accentColor }}
            />

            {/* Vertical Ruler Ticks */}
            {visibleTicks.map(t => {
              const offsetPx = (currentHeight - t) * TICK_GAP
              const isTen = t % 10 === 0
              const isFive = t % 5 === 0
              const isSelected = t === currentHeight
              const dist = Math.abs(t - currentHeight)
              const opacity = Math.max(0.2, 1 - dist * 0.055)

              return (
                <button
                  key={t}
                  type="button"
                  tabIndex={-1}
                  onClick={() => setHeightClamped(t)}
                  style={{
                    top: `calc(50% + ${offsetPx}px)`,
                    opacity,
                  }}
                  className="absolute left-0 right-2 -translate-y-1/2 flex items-center justify-end gap-2 cursor-pointer py-1 bg-transparent border-0"
                >
                  {isTen && (
                    <span
                      className={`text-[11px] font-mono tabular-nums transition-colors ${
                        isSelected
                          ? 'font-black text-[#0284C7] dark:text-sky-400'
                          : 'font-bold text-[var(--label-3)]'
                      }`}
                    >
                      {toPersianDigits(t)}
                    </span>
                  )}
                  <span
                    className={`rounded-full transition-all ${
                      isTen
                        ? 'w-7 h-[2px] bg-[var(--label-2)]/70'
                        : isFive
                        ? 'w-5 h-[1.5px] bg-[var(--label-3)]/60'
                        : 'w-3 h-[1px] bg-[var(--label-3)]/35'
                    }`}
                  />
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Direct Numeric Keyboard Input Dialog */}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        closedby="any"
        onClose={() => setKeyboardOpen(false)}
        onClick={e => {
          if (e.target === dialogRef.current) closeKeyboardDialog()
        }}
        className="m-auto p-0 rounded-3xl bg-[var(--surface-card)] text-[var(--label)] border border-black/10 dark:border-white/10 shadow-2xl w-[min(90vw,310px)] backdrop:bg-black/50 backdrop:backdrop-blur-xs"
      >
        <form onSubmit={commitDraftHeight} className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 id={titleId} className="text-[15px] font-black text-[var(--label)]">
              قد (سانتی‌متر)
            </h3>
            <span className="text-[11px] font-bold text-[var(--label-3)]">
              {toPersianDigits(min)} تا {toPersianDigits(max)}
            </span>
          </div>

          <div className="rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 px-4 py-3 flex items-baseline justify-center gap-1.5">
            <input
              ref={inputRef}
              type="number"
              inputMode="numeric"
              min={min}
              max={max}
              dir="ltr"
              value={draftHeight}
              onChange={e => setDraftHeight(e.target.value)}
              className="w-28 text-center text-[34px] font-black font-mono tabular-nums text-[var(--label)] bg-transparent border-0 focus:outline-none"
            />
            <span className="text-[13px] font-bold text-[var(--label-3)]">cm</span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={closeKeyboardDialog}
              className="px-4 py-2 rounded-xl text-[13px] font-bold text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer transition-colors"
            >
              لغو
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-[13px] font-black text-white shadow-xs cursor-pointer transition-all active:scale-95"
              style={{ backgroundColor: accentColor }}
            >
              تنظیم
            </button>
          </div>
        </form>
      </dialog>
    </div>
  )
}

/**
 * Clickable Height Field + Vertical Ruler Bottom-Sheet Modal
 * For inline forms (onboarding questionnaire, coach request, calorie settings, etc.).
 */
export function HeightPickerField({
  value,
  onChange,
  gender = 'male',
  min = 100,
  max = 250,
  placeholder = 178,
  label = 'قد (سانتی‌متر)',
  className = '',
}) {
  const modalRef = useRef(null)
  const headingId = useId()
  const [open, setOpen] = useState(false)
  const numericVal = Number(value)
  const initial = numericVal >= min && numericVal <= max ? Math.round(numericVal) : placeholder
  const [draft, setDraft] = useState(initial)

  const openModal = () => {
    const cur = Number(value)
    setDraft(cur >= min && cur <= max ? Math.round(cur) : placeholder)
    setOpen(true)
  }

  const closeModal = () => {
    if (modalRef.current?.open) {
      modalRef.current.close()
    }
    setOpen(false)
  }

  const handleConfirm = () => {
    onChange?.(draft)
    closeModal()
  }

  useEffect(() => {
    const dlg = modalRef.current
    if (!dlg) return
    if (open && !dlg.open) {
      if (typeof dlg.showModal === 'function') {
        dlg.showModal()
      }
    } else if (!open && dlg.open) {
      dlg.close()
    }
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className={
          className ||
          'w-full text-start p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 hover:border-[#0284C7]/40 transition-colors cursor-pointer'
        }
      >
        {label && (
          <span className="block text-[11px] font-extrabold text-[var(--label-3)] mb-1">
            {label}
          </span>
        )}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-1">
            <span className="text-[15px] font-black font-mono text-[var(--label)] tabular-nums">
              {toPersianDigits(numericVal > 0 ? numericVal : placeholder)}
            </span>
            <span className="text-[11px] text-[var(--label-3)] font-bold">cm</span>
          </div>
          <Icon name="chevronsUpDown" style={{ fontSize: 14 }} className="text-[var(--label-3)] shrink-0" />
        </div>
      </button>

      <dialog
        ref={modalRef}
        aria-labelledby={headingId}
        closedby="any"
        onClose={() => setOpen(false)}
        onClick={e => {
          if (e.target === modalRef.current) closeModal()
        }}
        className="mt-auto mb-0 sm:my-auto mx-auto p-0 w-full max-w-md rounded-t-[28px] sm:rounded-[28px] bg-[var(--surface-card)] text-[var(--label)] border border-black/10 dark:border-white/10 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-xs"
      >
        <div className="p-4 sm:p-5 space-y-4">
          {/* Drag Handle */}
          <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto" />

          {/* Modal Header */}
          <div className="flex items-center justify-between">
            <h3 id={headingId} className="text-[16px] font-black text-[var(--label)]">
              انتخاب قد
            </h3>
            <button
              type="button"
              onClick={closeModal}
              aria-label="بستن"
              className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
            >
              <Icon name="xmark" style={{ fontSize: 14 }} />
            </button>
          </div>

          <HeightStadiometerRuler
            value={draft}
            onChange={setDraft}
            gender={gender}
            min={min}
            max={max}
            showHeader={false}
            showEvaluation={false}
          />

          <button
            type="button"
            onClick={handleConfirm}
            className="w-full py-3.5 rounded-full bg-[#0A090A] dark:bg-white text-white dark:text-[#0A090A] font-black text-[15px] shadow-md cursor-pointer transition-all active:scale-98"
          >
            تنظیم
          </button>
        </div>
      </dialog>
    </>
  )
}
