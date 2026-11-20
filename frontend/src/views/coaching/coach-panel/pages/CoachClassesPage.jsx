import React, { useEffect, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import GymClassesSection from '@domains/coaching/features/gym-classes/GymClassesSection.jsx'
import {
  CoachScheduleGrid,
  CoachScheduleFullscreenModal,
  CoachWeeklyScheduleSheet,
  AddClassSheet,
  ClassDetailsSheet,
  AttendanceSheet,
} from '@domains/coaching/index.js'

export default function CoachClassesPage({ ct, intent, onIntentConsumed }) {
  const {
    activeCoach,
    gymClasses,
    traineesList,
    handleAddGymClass,
    handleUpdateGymClass,
    handleDeleteGymClass,
    handleClassSessionComplete,
    handleSaveClassAttendance,
  } = ct

  const [viewMode, setViewMode] = useState(intent?.view === 'schedule' ? 'schedule' : 'list')
  const [isFullscreen, setIsFullscreen] = useState(false)
  const handledIntent = useRef(0)
  const openSheet = useUI(s => s.openSheet)
  const toast = useUI(s => s.toast)

  const openAddClass = () => {
    openSheet(
      close => (
        <AddClassSheet
          onCreate={newCls => {
            handleAddGymClass(newCls)
            close()
          }}
          onClose={close}
        />
      ),
      { kind: 'sheet' }
    )
  }

  const openAttendance = cls => {
    openSheet(
      close => (
        <AttendanceSheet
          attendanceClass={cls}
          onSubmit={(classId, records) => {
            handleSaveClassAttendance(classId, records)
            handleClassSessionComplete(classId)
            close()
          }}
          onClose={close}
        />
      ),
      { kind: 'sheet' }
    )
  }

  const openClassDetails = cls => {
    const target = gymClasses.find(c => c.id === cls.id) || {
      id: cls.id,
      title: cls.title,
      coachName: activeCoach?.name || 'مربی ارشد',
      schedule: `${cls.time || ''} • ${cls.days || ''}`,
      location: cls.branchName || 'سالن شماره ۱',
      capacity: cls.capacity || 12,
      booked: cls.booked || 0,
      totalPlannedSessions: 12,
      completedSessions: 0,
      status: 'available',
      enrolledTrainees: [],
      ...cls,
    }

    openSheet(
      close => (
        <ClassDetailsSheet
          classDetails={target}
          traineesList={traineesList}
          toast={toast}
          onUpdateClass={handleUpdateGymClass}
          onDeleteClass={handleDeleteGymClass}
          onOpenAttendance={openAttendance}
          onCompleteSession={handleClassSessionComplete}
          onClose={close}
        />
      ),
      { kind: 'sheet' }
    )
  }

  const openWeeklySchedule = (initialTab = 'schedule') => {
    const coachId = activeCoach?.id || activeCoach?.name || 'default'
    const settingsKey = `coach_schedule_settings_${coachId}`
    const customSlotsKey = `coach_custom_slots_${coachId}`
    let currentSettings = {
      startHour: '06:00',
      endHour: '21:00',
      shiftPreset: 'all',
      activeDayGroupIds: ['even', 'odd', 'thu'],
      hideEmptySlots: false,
    }
    let currentCustomSlots = []
    try {
      const s = localStorage.getItem(settingsKey)
      if (s) currentSettings = { ...currentSettings, ...JSON.parse(s) }
      const c = localStorage.getItem(customSlotsKey)
      if (c) currentCustomSlots = JSON.parse(c)
    } catch {}

    openSheet(
      close => (
        <CoachWeeklyScheduleSheet
          coach={activeCoach}
          settings={currentSettings}
          customSlots={currentCustomSlots}
          initialTab={initialTab}
          onSaveSettings={newSettings => {
            try {
              localStorage.setItem(settingsKey, JSON.stringify(newSettings))
              window.dispatchEvent(new Event('coach_schedule_updated'))
            } catch {}
          }}
          onAddCustomSlot={newSlot => {
            try {
              const updated = [newSlot, ...currentCustomSlots]
              localStorage.setItem(customSlotsKey, JSON.stringify(updated))
              window.dispatchEvent(new Event('coach_schedule_updated'))
            } catch {}
          }}
          onDeleteCustomSlot={slotId => {
            try {
              const updated = currentCustomSlots.filter(x => x.id !== slotId)
              localStorage.setItem(customSlotsKey, JSON.stringify(updated))
              window.dispatchEvent(new Event('coach_schedule_updated'))
            } catch {}
          }}
          onClose={close}
          toast={toast}
        />
      ),
      { kind: 'sheet' }
    )
  }

  useEffect(() => {
    if (!intent || handledIntent.current === intent.token) return
    handledIntent.current = intent.token
    if (intent.view === 'schedule') setViewMode('schedule')
    if (intent.add) {
      openAddClass()
    } else if (intent.classId) {
      const target = gymClasses.find(c => c.id === intent.classId)
      if (target) openClassDetails(target)
    }
    onIntentConsumed?.()
  }, [intent?.token])

  return (
    <div className="space-y-4">
      {/* Top View Mode Switcher & Actions Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        {/* Toggle between List & Schedule */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'list'
                ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="today" size={14} />
            <span>مدیریت کلاس‌ها</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('schedule')}
            className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
              viewMode === 'schedule'
                ? 'bg-amber-500 text-stone-950 font-black shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="calendar" size={14} />
            <span>جدول زمان‌بندی هفتگی</span>
          </button>
        </div>

        {/* Action Buttons: Settings, Add Class & Fullscreen */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openWeeklySchedule('schedule')}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] text-xs font-bold transition-all cursor-pointer border border-[var(--sep)] shadow-xs"
            title="مدیریت ساعات کاری و شیفت‌های هفتگی"
          >
            <Icon name="clock" size={14} className="text-amber-500" />
            <span className="hidden md:inline">ساعات کاری و برنامه</span>
          </button>

          <button
            type="button"
            onClick={openAddClass}
            className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-stone-950 text-xs font-black transition-all cursor-pointer shadow-xs"
          >
            <Icon name="plus" size={14} />
            <span>تعریف سانس جدید</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 dark:bg-stone-800 hover:bg-stone-800 text-stone-200 text-xs font-bold transition-all cursor-pointer border border-stone-700/60 shadow-xs"
            title="مشاهده تمام‌صفحه جدول"
          >
            <Icon name="expand" size={14} />
            <span className="hidden sm:inline">تمام‌صفحه</span>
          </button>
        </div>
      </div>

      {viewMode === 'schedule' ? (
        <div className="animate-fadeIn">
          <CoachScheduleGrid
            coach={activeCoach}
            inPersonClasses={gymClasses}
            onManageClass={openClassDetails}
            onAddClassSlot={openAddClass}
            isFa={true}
            isFullscreen={false}
          />
        </div>
      ) : (
        <GymClassesSection
          gymClasses={gymClasses}
          traineesList={traineesList}
          onAddClass={handleAddGymClass}
          onUpdateClass={handleUpdateGymClass}
          onDeleteClass={handleDeleteGymClass}
          onClassSessionComplete={handleClassSessionComplete}
          onSaveAttendance={handleSaveClassAttendance}
        />
      )}

      {/* Fullscreen Modal View with Coach Management */}
      <CoachScheduleFullscreenModal
        isOpen={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        coach={activeCoach}
        inPersonClasses={gymClasses}
        onSelectClass={openClassDetails}
        isFa={true}
      />
    </div>
  )
}
