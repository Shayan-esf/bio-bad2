import React, { useState, useRef, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'

/**
 * الگوهای ست پیشنهادی برگرفته از استاندارد مربیان در سیستم تمرینی
 * دقیقاً منطبق با لیست درخواستی:
 * ۴ * ۱۰
 * ۳ * ۸
 * ۴ * ۱۵
 * ۱۲ | ۱۰ | ۸
 * ۱۲ | ۱۰ | ۸ | ۶
 * ۶ | ۸ | ۱۰ | ۱۲
 * ۳ * ۹ | ۱۱
 * ۳ * ۸ | ماکسیمم توان
 * ۳ * ۱۲ | ماکسیمم توان
 * ۸ | ۱۰ | ۱۲ | ماکسیمم توان
 * ۲۰ | ۲ * ۸ | ۲ * ۱۲
 * ۲۰ | ۳ * ۱۰
 * ۲ * ۸ | ۲ * ۱۲
 * ۲ * ۱۲ | ۲ * ۱۰
 */
export const SUGGESTED_SET_SCHEMES = [
  {
    id: '4x10',
    display: '۴ * ۱۰',
    sets: 4,
    reps: '10',
    desc: '۴ ست ۱۰ تکرار استاندارد هایپرتروفی',
  },
  {
    id: '3x8',
    display: '۳ * ۸',
    sets: 3,
    reps: '8',
    desc: '۳ ست ۸ تکرار قدرتی',
  },
  {
    id: '4x15',
    display: '۴ * ۱۵',
    sets: 4,
    reps: '15',
    desc: '۴ ست ۱۵ تکرار استقامت و پمپ',
  },
  {
    id: '12_10_8',
    display: '۱۲ | ۱۰ | ۸',
    sets: 3,
    reps: '۱۲ | ۱۰ | ۸',
    desc: 'هرمی ۳ ست کاهشی',
  },
  {
    id: '12_10_8_6',
    display: '۱۲ | ۱۰ | ۸ | ۶',
    sets: 4,
    reps: '۱۲ | ۱۰ | ۸ | ۶',
    desc: 'هرمی ۴ ست کاهشی تا اوج بار',
  },
  {
    id: '6_8_10_12',
    display: '۶ | ۸ | ۱۰ | ۱۲',
    sets: 4,
    reps: '۶ | ۸ | ۱۰ | ۱۲',
    desc: 'هرمی معکوس ۴ ست افزایشی',
  },
  {
    id: '3x9_11',
    display: '۳ * ۹ | ۱۱',
    sets: 4,
    reps: '۳ * ۹ | ۱۱',
    desc: '۳ ست ۹ تکرار + ۱ ست ۱۱ تکرار',
  },
  {
    id: '3x8_max',
    display: '۳ * ۸ | ماکسیمم توان',
    sets: 4,
    reps: '۳ * ۸ | ماکسیمم توان',
    desc: '۳ ست ۸ تکرار + ۱ ست ماکسیمم توان',
  },
  {
    id: '3x12_max',
    display: '۳ * ۱۲ | ماکسیمم توان',
    sets: 4,
    reps: '۳ * ۱۲ | ماکسیمم توان',
    desc: '۳ ست ۱۲ تکرار + ۱ ست ماکسیمم توان',
  },
  {
    id: '8_10_12_max',
    display: '۸ | ۱۰ | ۱۲ | ماکسیمم توان',
    sets: 4,
    reps: '۸ | ۱۰ | ۱۲ | ماکسیمم توان',
    desc: 'هرمی ۳ ست + ست نهایی ماکسیمم توان',
  },
  {
    id: '20_2x8_2x12',
    display: '۲۰ | ۲ * ۸ | ۲ * ۱۲',
    sets: 5,
    reps: '۲۰ | ۲ * ۸ | ۲ * ۱۲',
    desc: '۱ ست گرم ۲۰ + ۲ ست ۸ + ۲ ست ۱۲',
  },
  {
    id: '20_3x10',
    display: '۲۰ | ۳ * ۱۰',
    sets: 4,
    reps: '۲۰ | ۳ * ۱۰',
    desc: '۱ ست فعال‌سازی ۲۰ + ۳ ست ۱۰',
  },
  {
    id: '2x8_2x12',
    display: '۲ * ۸ | ۲ * ۱۲',
    sets: 4,
    reps: '۲ * ۸ | ۲ * ۱۲',
    desc: '۲ ست ۸ تکرار + ۲ ست ۱۲ تکرار',
  },
  {
    id: '2x12_2x10',
    display: '۲ * ۱۲ | ۲ * ۱۰',
    sets: 4,
    reps: '۲ * ۱۲ | ۲ * ۱۰',
    desc: '۲ ست ۱۲ تکرار + ۲ ست ۱۰ تکرار',
  },
]

export default function WorkoutSetSchemePicker({
  value,
  onChange,
  onSelect,
  placeholder = 'انتخاب ست پیشنهادی...',
  compact = false,
  mode = 'button', // 'button' | 'input' | 'compact'
  type = 'text',
  inputWidth = 'w-16',
  inputStyle = {},
  className = '',
  style = {},
  dropUp = false,
  ...inputProps
}) {
  const [open, setOpen] = useState(false)
  const [hoveredIdx, setHoveredIdx] = useState(2) // Default hovered style on 4 * 15 like in screenshot
  const [calculatedDropUp, setCalculatedDropUp] = useState(dropUp)
  const [alignLeft, setAlignLeft] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (open && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      if (spaceBelow < 280 && rect.top > 240) {
        setCalculatedDropUp(true)
      } else {
        setCalculatedDropUp(dropUp)
      }

      if (rect.right < 220) {
        setAlignLeft(true)
      } else {
        setAlignLeft(false)
      }
    }
  }, [open, dropUp])

  useEffect(() => {
    const handleOutsideClick = e => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    const handleKeyDown = e => {
      if (e.key === 'Escape') setOpen(false)
    }

    if (open) {
      document.addEventListener('mousedown', handleOutsideClick)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handlePick = item => {
    if (onSelect) {
      onSelect({
        sets: item.sets,
        reps: item.reps,
        display: item.display,
        scheme: item,
      })
    }
    if (onChange) {
      onChange(item.display)
    }
    setOpen(false)
  }

  const isInputMode = mode === 'input'
  const isCompactMode = compact || mode === 'compact'

  // Matching UI from screenshot: Clean container with green border when active/open
  return (
    <div
      ref={containerRef}
      className={`relative inline-block text-start select-none ${className}`}
      style={{ minWidth: isCompactMode ? 36 : isInputMode ? 'auto' : 140, ...style }}
      dir="rtl"
    >
      {isInputMode ? (
        <div
          className={`flex items-center rounded-lg transition-all bg-[var(--surface,#ffffff)] ${
            open
              ? 'border-2 border-emerald-500 ring-1 ring-emerald-500/30'
              : 'border border-[var(--sep)] hover:border-emerald-500/60'
          }`}
          style={{
            borderColor: open ? '#22c55e' : undefined,
            boxShadow: open ? '0 0 0 1px rgba(34, 197, 94, 0.25)' : undefined,
          }}
        >
          <input
            type={type}
            dir="ltr"
            value={value ?? ''}
            onChange={e => onChange?.(e.target.value)}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            placeholder={placeholder}
            className={`${inputWidth} text-center py-1 px-1 font-bold text-xs text-[var(--label)] bg-transparent focus:outline-none`}
            style={{ ...inputStyle }}
            {...inputProps}
          />
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              setOpen(prev => !prev)
            }}
            className="p-1 px-1.5 text-[var(--label-3)] hover:text-emerald-600 cursor-pointer flex items-center justify-center transition-colors"
            title="انتخاب از ست‌های پیشنهادی"
          >
            <Icon name={open ? 'chevronUp' : 'chevronDown'} size={11} />
          </button>
        </div>
      ) : isCompactMode ? (
        <button
          type="button"
          onClick={() => setOpen(prev => !prev)}
          title="انتخاب ست پیشنهادی مربی"
          className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
            open
              ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-2 ring-emerald-500/20'
              : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:border-emerald-500 hover:text-emerald-600'
          }`}
        >
          <Icon name="sparkles" size={13} className="text-emerald-500" />
          <span className="font-mono" dir="ltr">{value || 'ست پیشنهادی'}</span>
          <Icon name={open ? 'chevronUp' : 'chevronDown'} size={11} />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(prev => !prev)}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer bg-[var(--surface,#ffffff)] ${
            open
              ? 'border-2 border-emerald-500 ring-1 ring-emerald-500/30'
              : 'border border-[var(--sep)] hover:border-emerald-500/60'
          }`}
          style={{
            borderColor: open ? '#22c55e' : undefined,
            boxShadow: open ? '0 0 0 1px rgba(34, 197, 94, 0.25)' : undefined,
          }}
        >
          <span
            dir="ltr"
            className={`font-mono text-xs ${
              value ? 'text-[var(--label)] font-bold' : 'text-[var(--label-3)]'
            }`}
          >
            {value || placeholder}
          </span>
          <div className="flex items-center text-[var(--label-3)] ps-2">
            <Icon name={open ? 'chevronUp' : 'chevronDown'} size={13} />
          </div>
        </button>
      )}

      {/* Dropdown Menu Popup - Identical to screenshot */}
      {open && (
        <div
          className={`absolute ${alignLeft ? 'left-0' : 'right-0'} bg-[var(--surface,#ffffff)] border border-[var(--sep,#e5e7eb)] shadow-xl overflow-y-auto max-h-[300px] transition-all ${
            calculatedDropUp
              ? 'bottom-full mb-1.5 rounded-2xl'
              : 'top-full mt-1.5 rounded-2xl'
          }`}
          style={{
            width: 210,
            maxWidth: 'calc(100vw - 24px)',
            borderRadius: 14,
            boxShadow: '0 12px 36px rgba(0, 0, 0, 0.16), 0 4px 12px rgba(0, 0, 0, 0.08)',
            borderColor: 'var(--sep, #e5e7eb)',
            zIndex: 9999,
          }}
        >
          <div className="py-1">
            {SUGGESTED_SET_SCHEMES.map((item, idx) => {
              const isSelected = value === item.display
              const isHovered = hoveredIdx === idx
              return (
                <div
                  key={item.id}
                  onClick={() => handlePick(item)}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  className={`px-3.5 py-2.5 text-xs transition-colors cursor-pointer flex items-center justify-between text-start ${
                    isSelected
                      ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-extrabold'
                      : isHovered
                      ? 'bg-[var(--surface-3,#f3f4f6)] text-[var(--label)] font-bold'
                      : 'text-[var(--label)] hover:bg-[var(--surface-3,#f3f4f6)]'
                  }`}
                  style={{
                    backgroundColor: isSelected
                      ? 'rgba(34, 197, 94, 0.12)'
                      : isHovered
                      ? 'var(--surface-3, #f3f4f6)'
                      : 'transparent',
                  }}
                >
                  <span
                    dir="ltr"
                    className="font-mono text-sm tracking-wide font-bold inline-block"
                  >
                    {item.display}
                  </span>
                  {isSelected && (
                    <Icon name="check" size={13} className="text-emerald-500 shrink-0" />
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

