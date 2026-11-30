import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { CoachScheduleGrid } from './CoachScheduleGrid.jsx'

export function CoachScheduleFullscreenModal({
  isOpen,
  onClose,
  coach,
  inPersonClasses,
  onSelectClass,
  onManageClass,
  onAddClassSlot,
  isFa = true,
}) {
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = e => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    const origOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = origOverflow
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[110] bg-slate-100/98 dark:bg-stone-950/98 backdrop-blur-2xl flex flex-col overflow-hidden animate-fadeIn text-slate-800 dark:text-stone-100"
      dir="rtl"
    >
      {/* Sleek Top Navbar */}
      <div className="shrink-0 h-14 sm:h-16 px-4 sm:px-6 border-b border-slate-200 dark:border-stone-800/90 bg-white/95 dark:bg-stone-900/90 flex items-center justify-between gap-3 shadow-xs">
        {/* Right: Coach Identity */}
        <div className="flex items-center gap-2.5 min-w-0">
          {coach?.photoUrl ? (
            <img
              src={publicMediaUrl(coach.photoUrl)}
              alt={coach.name}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border-2 border-amber-500/40 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 dark:bg-stone-800 text-slate-600 dark:text-stone-300 flex items-center justify-center shrink-0">
              <Icon name="personCircle" size={18} />
            </div>
          )}
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate flex items-center gap-1.5">
              <span>{coach?.name || 'مربی'}</span>
              <span className="text-[9.5px] px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                برنامه رسمی
              </span>
            </div>
            <div className="text-[10.5px] text-slate-500 dark:text-stone-400 font-medium truncate">
              جدول کلاس‌های حضوری، نیمه‌خصوصی و سانس‌های آزاد
            </div>
          </div>
        </div>

        {/* Left: Clean Minimal Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-stone-800/90 dark:hover:bg-stone-700 text-slate-600 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer border border-slate-200 dark:border-stone-700/60"
          aria-label="بستن"
          title="بستن (ESC)"
        >
          <Icon name="xmark" size={16} />
        </button>
      </div>

      {/* Content Container */}
      <div className="flex-1 overflow-y-auto p-2 sm:p-5 lg:p-6">
        <div className="max-w-6xl mx-auto">
          <CoachScheduleGrid
            coach={coach}
            inPersonClasses={inPersonClasses}
            onSelectClass={onSelectClass}
            onManageClass={onManageClass}
            onAddClassSlot={onAddClassSlot}
            isFa={isFa}
            isFullscreen={true}
          />
        </div>
      </div>
    </div>
  )
}
