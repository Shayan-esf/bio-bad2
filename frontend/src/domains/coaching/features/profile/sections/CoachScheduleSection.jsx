import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { CoachScheduleFullscreenModal } from '../components/CoachScheduleFullscreenModal.jsx'

export function CoachScheduleSection({
  coach = {},
  inPersonClasses = [],
  onSelectPackage,
  isFa = true,
}) {
  const [isFullscreen, setIsFullscreen] = useState(false)

  const handleSelectClass = classItem => {
    if (onSelectPackage) {
      onSelectPackage({
        id: classItem.id,
        title: classItem.title,
        price: classItem.price,
        period: isFa ? 'ماهانه' : 'Monthly',
        category: 'in_person',
        tier: classItem.typeLabel,
        desc: `${classItem.discipline} • ${classItem.time} • ${classItem.branchName}`,
      })
    }
  }

  return (
    <section className="rounded-2xl sm:rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden transition-all">
      {/* Clickable Card Header - Directly opens Fullscreen */}
      <div
        onClick={() => setIsFullscreen(true)}
        className="p-3.5 sm:p-4.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--surface-2)]/60 transition-colors select-none group"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 rounded-2xl bg-amber-500/12 text-amber-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Icon name="calendar" size={19} />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0 truncate">
              {isFa ? 'جدول زمان‌بندی کلاس‌ها' : 'Class Timetable'}
            </h3>
            <p className="text-xs text-[var(--label-3)] font-medium mt-0.5 m-0 truncate">
              {isFa
                ? `برنامه هفتگی سانس‌های عمومی، نیمه‌خصوصی و خصوصی ${coach?.name || ''}`
                : 'Weekly in-person, public and semi-private sessions'}
            </p>
          </div>
        </div>

        {/* Clean Fullscreen Trigger Button */}
        <button
          type="button"
          onClick={e => {
            e.stopPropagation()
            setIsFullscreen(true)
          }}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-stone-950 text-xs font-black transition-all cursor-pointer shadow-xs shrink-0"
        >
          <span>{isFa ? 'مشاهده جدول زمان‌بندی' : 'View Timetable'}</span>
          <Icon name="expand" size={14} />
        </button>
      </div>

      {/* Fullscreen Timetable Modal */}
      <CoachScheduleFullscreenModal
        isOpen={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        coach={coach}
        inPersonClasses={inPersonClasses}
        onSelectClass={handleSelectClass}
        isFa={isFa}
      />
    </section>
  )
}
