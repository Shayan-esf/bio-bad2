import { t } from '@shared/lib/i18n/i18n.js'
import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useMemo, useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@domains/coaching/lib/format.js'
import { useUI } from '@store/ui/useUI.js'
import {
  buildCoachWeeklySchedule,
  DEFAULT_COACH_VENUES,
  DAY_GROUPS,
  TIME_SLOTS,
  DEFAULT_SCHEDULE_SETTINGS,
} from '../lib/coach-schedule-data.js'
import { CoachClassDetailModal } from './CoachClassDetailModal.jsx'
import { CoachScheduleSettingsModal } from './CoachScheduleSettingsModal.jsx'
import { CoachAddCustomSlotModal } from './CoachAddCustomSlotModal.jsx'
import CoachWeeklyScheduleSheet from './CoachWeeklyScheduleSheet.jsx'

export function CoachScheduleGrid({
  coach = {},
  inPersonClasses = [],
  onSelectClass,
  onManageClass,
  onAddClassSlot,
  isFa = true,
  isFullscreen = false,
  onOpenFullscreen,
}) {
  const coachId = coach?.id || coach?.name || 'default'
  const settingsStorageKey = `coach_schedule_settings_${coachId}`
  const customSlotsStorageKey = `coach_custom_slots_${coachId}`

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem(settingsStorageKey)
      return saved ? { ...DEFAULT_SCHEDULE_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SCHEDULE_SETTINGS
    } catch {
      return DEFAULT_SCHEDULE_SETTINGS
    }
  })

  const [customSlots, setCustomSlots] = useState(() => {
    try {
      const saved = localStorage.getItem(customSlotsStorageKey)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [activeVenueId, setActiveVenueId] = useState('main_hall')
  const [activeDayGroupId, setActiveDayGroupId] = useState('even')
  const [filterType, setFilterType] = useState('all') // 'all' | 'public' | 'semi_private' | 'adhoc'
  const [selectedClass, setSelectedClass] = useState(null)
  const [showSettingsModal, setShowSettingsModal] = useState(false)
  const [showAddCustomModal, setShowAddCustomModal] = useState(false)
  const [adhocInitialData, setAdhocInitialData] = useState({})

  const openSheet = useUI(s => s.openSheet)
  const toast = useUI(s => s.toast)

  useEffect(() => {
    const handleUpdate = () => {
      try {
        const s = localStorage.getItem(settingsStorageKey)
        if (s) setSettings({ ...DEFAULT_SCHEDULE_SETTINGS, ...JSON.parse(s) })
        const c = localStorage.getItem(customSlotsStorageKey)
        if (c) setCustomSlots(JSON.parse(c))
      } catch {}
    }
    window.addEventListener('coach_schedule_updated', handleUpdate)
    return () => window.removeEventListener('coach_schedule_updated', handleUpdate)
  }, [settingsStorageKey, customSlotsStorageKey])

  const openScheduleSheet = (initialTab = 'schedule') => {
    if (openSheet) {
      openSheet(
        close => (
          <CoachWeeklyScheduleSheet
            coach={coach}
            settings={settings}
            customSlots={customSlots}
            initialTab={initialTab}
            onSaveSettings={handleSaveSettings}
            onAddCustomSlot={handleAddCustomSlot}
            onDeleteCustomSlot={handleDeleteCustomSlot}
            onClose={close}
            toast={toast}
          />
        ),
        { kind: 'sheet' }
      )
    } else {
      if (initialTab === 'adhoc') {
        setAdhocInitialData({
          dayGroupId: currentActiveDayGroupId,
          venueId: activeVenue.id,
        })
        setShowAddCustomModal(true)
      } else {
        setShowSettingsModal(true)
      }
    }
  }

  const handleSaveSettings = newSettings => {
    setSettings(newSettings)
    try {
      localStorage.setItem(settingsStorageKey, JSON.stringify(newSettings))
      window.dispatchEvent(new Event('coach_schedule_updated'))
    } catch (e) {
      console.warn('Could not save schedule settings', e)
    }
  }

  const handleAddCustomSlot = newSlot => {
    setCustomSlots(prev => {
      const updated = [newSlot, ...prev]
      try {
        localStorage.setItem(customSlotsStorageKey, JSON.stringify(updated))
        window.dispatchEvent(new Event('coach_schedule_updated'))
      } catch (e) {
        console.warn('Could not save custom slots', e)
      }
      return updated
    })
  }

  const handleDeleteCustomSlot = slotId => {
    setCustomSlots(prev => {
      const updated = prev.filter(s => s.id !== slotId)
      try {
        localStorage.setItem(customSlotsStorageKey, JSON.stringify(updated))
        window.dispatchEvent(new Event('coach_schedule_updated'))
      } catch (e) {
        console.warn('Could not save custom slots', e)
      }
      return updated
    })
    setSelectedClass(null)
  }

  const handleCardClick = card => {
    if (onManageClass) {
      onManageClass(card)
    } else {
      setSelectedClass(card)
    }
  }

  const scheduleData = useMemo(() => {
    return buildCoachWeeklySchedule(coach, inPersonClasses, customSlots, settings)
  }, [coach, inPersonClasses, customSlots, settings])

  const venues = scheduleData.branches || DEFAULT_COACH_VENUES
  const activeVenue = venues.find(b => b.id === activeVenueId) || venues[0]
  const coachName = coach?.name || (t("Coach"))
  const dayGroups = scheduleData.dayGroups || DAY_GROUPS
  const timeSlots = scheduleData.timeSlots || TIME_SLOTS

  // Ensure active day group exists in available day groups
  const currentActiveDayGroupId = dayGroups.some(d => d.id === activeDayGroupId)
    ? activeDayGroupId
    : dayGroups[0]?.id || 'even'

  // Get active sessions for the selected day in mobile view
  const mobileDaySessions = useMemo(() => {
    const list = []
    timeSlots.forEach(slot => {
      const cellKey = `${activeVenue.id}_${currentActiveDayGroupId}_${slot.id}`
      const cards = scheduleData.scheduleByCell[cellKey] || []
      cards.forEach(card => {
        if (filterType === 'all') {
          list.push({ ...card, slot })
        } else if (filterType === 'adhoc') {
          if (card.isAdhoc) list.push({ ...card, slot })
        } else if (card.type === filterType) {
          list.push({ ...card, slot })
        }
      })
    })
    return list
  }, [activeVenue.id, currentActiveDayGroupId, scheduleData, filterType, timeSlots])

  // Desktop grid columns calculation based on number of active day groups
  const gridColsClass =
    dayGroups.length === 2
      ? 'grid-cols-[120px_1fr_1fr]'
      : dayGroups.length === 4
      ? 'grid-cols-[120px_1fr_1fr_1fr_1fr]'
      : 'grid-cols-[120px_1fr_1fr_1fr]'

  return (
    <div
      className="w-full bg-white dark:bg-[#0c0d12] text-slate-800 dark:text-stone-100 rounded-2xl sm:rounded-3xl p-3 sm:p-6 lg:p-7 select-none border border-slate-200/90 dark:border-stone-800/80 shadow-lg dark:shadow-2xl relative"
      dir="rtl"
    >
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-200 dark:border-stone-800/80">
        <div className="flex items-center gap-2.5">
          {coach?.photoUrl ? (
            <img
              src={publicMediaUrl(coach.photoUrl)}
              alt={coachName}
              className="w-10 h-10 rounded-full object-cover border-2 border-amber-500/40 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-stone-800 text-slate-600 dark:text-stone-300 flex items-center justify-center shrink-0">
              <Icon name="personCircle" size={22} />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white m-0">
                {isFa ? `برنامه هفتگی ${coachName}` : `${coachName}'s Schedule`}
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                رسمی
              </span>
              {customSlots.length > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">
                  {toPersianDigits(customSlots.length)} سانس سفارشی
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-stone-400 font-medium m-0 mt-0.5">
              {isFa
                ? 'کلاس‌های عمومی، نیمه‌خصوصی، تمرینات حضوری و سانس‌های آزاد'
                : 'In-person and semi-private sessions'}
            </p>
          </div>
        </div>

        {/* Action buttons: Add Ad-hoc Slot, Schedule Settings, Fullscreen */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Add Out-of-schedule slot */}
          <button
            type="button"
            onClick={() => openScheduleSheet('adhoc')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-bold transition-all border border-violet-500/30 cursor-pointer shadow-2xs"
            title="افزودن سانس فوق‌العاده یا زمان خارج از برنامه"
          >
            <Icon name="plus" size={13} />
            <span>تایم خارج از برنامه</span>
          </button>

          {/* Schedule settings */}
          <button
            type="button"
            onClick={() => openScheduleSheet('schedule')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-stone-900 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white text-xs font-bold transition-all border border-slate-200 dark:border-stone-800 cursor-pointer"
            title="تنظیم ساعات کاری مربی و شیفت‌ها"
          >
            <Icon name="clock" size={13} className="text-amber-500" />
            <span>ساعت کاری</span>
          </button>

          {/* Fullscreen Button */}
          {onOpenFullscreen && !isFullscreen && (
            <button
              type="button"
              onClick={onOpenFullscreen}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-stone-900 dark:hover:bg-stone-800 text-slate-700 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white text-xs font-bold transition-all border border-slate-200 dark:border-stone-800 cursor-pointer"
              title="نمایش جدول در اندازه تمام‌صفحه"
            >
              <Icon name="arrowsPointingOut" size={13} />
              <span className="hidden sm:inline">تمام‌صفحه</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Venue Switchers */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 mb-4">
        {/* Venue Switcher */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
          {venues.map(v => {
            const isActive = v.id === activeVenue.id
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setActiveVenueId(v.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer border ${
                  isActive
                    ? 'bg-amber-500 text-stone-950 border-amber-600 shadow-xs font-black'
                    : 'bg-slate-100 hover:bg-slate-200/80 dark:bg-stone-900 dark:hover:bg-stone-800 text-slate-600 dark:text-stone-300 hover:text-slate-900 dark:hover:text-white border-slate-200 dark:border-stone-800'
                }`}
              >
                <Icon name={v.icon || 'dumbbell'} size={15} />
                <span>{v.name}</span>
              </button>
            )
          })}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 self-start lg:self-auto overflow-x-auto">
          {[
            { id: 'all', label: 'همه سانس‌ها' },
            { id: 'public', label: 'عمومی' },
            { id: 'semi_private', label: 'نیمه‌خصوصی' },
            { id: 'adhoc', label: 'خارج از برنامه' },
          ].map(f => {
            const isActive = filterType === f.id
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilterType(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-slate-900 dark:bg-stone-100 text-white dark:text-stone-900 border-slate-900 dark:border-stone-100 shadow-xs font-black'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-stone-900/60 dark:hover:bg-stone-800 text-slate-600 dark:text-stone-400 border-slate-200 dark:border-stone-800/80'
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected Venue Subtitle */}
      <div className="hidden sm:flex items-center gap-2 mb-3 text-xs text-slate-500 dark:text-stone-400 font-medium">
        <Icon name="sparkles" size={13} className="text-amber-500 shrink-0" />
        <span>{activeVenue.subtitle}</span>
      </div>

      {/* ----------------- MOBILE VIEW (< md) : Day Tabs + Clean Session Cards ----------------- */}
      <div className="mt-2 md:hidden">
        {/* Day Selector Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-stone-900/90 border border-slate-200 dark:border-stone-800 mb-3 overflow-x-auto">
          {dayGroups.map(dg => {
            const isActive = dg.id === currentActiveDayGroupId
            return (
              <button
                key={dg.id}
                type="button"
                onClick={() => setActiveDayGroupId(dg.id)}
                className={`flex-1 min-w-[90px] py-2 px-2 rounded-xl text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isActive
                    ? 'bg-white dark:bg-stone-800 text-slate-900 dark:text-white font-black shadow-xs border border-slate-200 dark:border-stone-700/80'
                    : 'text-slate-500 dark:text-stone-400 hover:text-slate-800 dark:hover:text-stone-200'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${dg.dotClass || 'bg-amber-400'}`} />
                  <span className="text-xs font-black">{dg.shortLabel}</span>
                </div>
                <span className="text-[9.5px] text-slate-400 dark:text-stone-400 font-medium truncate max-w-[85px]">
                  {dg.badge || dg.daysDesc.split('،')[0]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Mobile Sessions List */}
        <div className="space-y-2.5">
          {mobileDaySessions.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-slate-50 dark:bg-stone-900/40 border border-dashed border-slate-300 dark:border-stone-800 text-slate-500 dark:text-stone-400 text-xs space-y-2.5">
              <div>سانسی با فیلتر انتخاب‌شده در این روز ثبت نشده است.</div>
              <button
                type="button"
                onClick={() => {
                  setAdhocInitialData({
                    dayGroupId: currentActiveDayGroupId,
                    venueId: activeVenue.id,
                  })
                  setShowAddCustomModal(true)
                }}
                className="px-3.5 py-1.5 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 text-violet-700 dark:text-violet-300 text-xs font-bold border border-violet-500/30 transition-all cursor-pointer inline-flex items-center gap-1.5"
              >
                <Icon name="plus" size={12} />
                <span>افزودن تایم خارج از برنامه</span>
              </button>
            </div>
          ) : (
            mobileDaySessions.map(item => {
              const isFull = item.isFull || item.freeSeats <= 0
              const isAdhoc = item.isAdhoc
              return (
                <div
                  key={item.id}
                  onClick={() => handleCardClick(item)}
                  className={`rounded-2xl border p-3 transition-all cursor-pointer flex flex-col gap-2.5 shadow-xs ${
                    isAdhoc
                      ? 'bg-violet-50/70 hover:bg-violet-100/70 dark:bg-violet-950/25 dark:hover:bg-violet-950/40 border-violet-300 dark:border-violet-700/60'
                      : 'bg-slate-50 hover:bg-slate-100 dark:bg-[#141518] border-slate-200 dark:border-stone-800/90 hover:border-amber-500/50'
                  }`}
                >
                  {/* Top Bar: Time & Box Tag */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-stone-800 border border-slate-200 dark:border-stone-700 text-amber-700 dark:text-amber-400 font-black text-xs tabular-nums shadow-2xs">
                      <Icon name="clock" size={13} />
                      <span>{toPersianDigits(item.time)}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      {isAdhoc && (
                        <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">
                          خارج از برنامه
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                          item.type === 'semi_private'
                            ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300'
                            : item.type === 'vip'
                            ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {item.typeLabel}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-white dark:bg-stone-800 text-slate-700 dark:text-stone-300 border border-slate-200 dark:border-stone-700/60">
                        {item.box}
                      </span>
                    </div>
                  </div>

                  {/* Title & Details */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-black text-slate-900 dark:text-stone-100 m-0 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-stone-400 font-medium m-0 mt-0.5">
                        {item.discipline} · {item.branchName}
                      </p>
                    </div>
                  </div>

                  {/* Notes if Ad-hoc */}
                  {item.notes && (
                    <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900/40 text-[11px] text-violet-900 dark:text-violet-200">
                      <span className="font-bold">یادداشت: </span>
                      <span>{item.notes}</span>
                    </div>
                  )}

                  {/* Footer: Capacity + Price + Arrow CTA */}
                  <div className="pt-2 border-t border-slate-200 dark:border-stone-800/80 flex items-center justify-between text-xs">
                    <span
                      className={`font-bold ${
                        isFull
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {isFull
                        ? 'ظرفیت تکمیل'
                        : `${toPersianDigits(item.freeSeats)} جای خالی از ${toPersianDigits(item.capacity)} نفر`}
                    </span>

                    <div className="flex items-center gap-2">
                      {item.price > 0 && (
                        <span className="font-black text-amber-600 dark:text-amber-400 tabular-nums">
                          {formatToman(item.price)}{' '}
                          <span className="text-[10px] text-slate-500 dark:text-stone-400 font-normal">
                            تومان
                          </span>
                        </span>
                      )}
                      <span className="w-6 h-6 rounded-lg bg-white dark:bg-stone-800 text-slate-600 dark:text-stone-300 border border-slate-200 dark:border-stone-700 flex items-center justify-center">
                        <Icon name="arrowLeft" size={12} />
                      </span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* ----------------- DESKTOP VIEW (>= md) : Full Interactive Matrix Grid ----------------- */}
      <div className="hidden md:block overflow-x-auto">
        <div className="border border-slate-200 dark:border-stone-800/80 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-stone-950/60 shadow-xs min-w-[700px]">
          {/* Header Row: RTL layout (Column 1 at right: Time Slot, followed by Even, Odd, Thursday...) */}
          <div
            className={`grid ${gridColsClass} bg-slate-100/90 dark:bg-stone-900/90 border-b border-slate-200 dark:border-stone-800 text-slate-700 dark:text-stone-200 text-xs font-black`}
          >
            {/* Column 1 (RIGHTMOST in RTL): Time Slot Header */}
            <div className="p-3 border-e border-slate-200 dark:border-stone-800 flex items-center justify-center gap-1.5 text-slate-700 dark:text-stone-300 font-black">
              <Icon name="clock" size={15} className="text-amber-500" />
              <span>ساعت کلاس</span>
            </div>

            {/* Columns 2..N: Active Day Groups */}
            {dayGroups.map((dg, idx) => {
              const isLast = idx === dayGroups.length - 1
              return (
                <div
                  key={dg.id}
                  className={`p-3 ${
                    !isLast ? 'border-e border-slate-200 dark:border-stone-800' : ''
                  } flex flex-col items-center justify-center gap-0.5`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${dg.dotClass || 'bg-amber-400'}`} />
                    <span className="text-slate-900 dark:text-white font-black">
                      {dg.shortLabel || dg.label}
                    </span>
                    {dg.badge && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                        {dg.badge}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-500 dark:text-stone-400 font-medium">
                    {dg.daysDesc || dg.subHeader}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Table Body */}
          <div className="divide-y divide-slate-200 dark:divide-stone-800/80">
            {timeSlots.map(slot => {
              return (
                <div
                  key={slot.id}
                  className={`grid ${gridColsClass} hover:bg-slate-100/50 dark:hover:bg-stone-900/30 transition-colors`}
                >
                  {/* Column 1 (RIGHTMOST in RTL): Time Cell */}
                  <div className="p-3 border-e border-slate-200 dark:border-stone-800/80 flex flex-col items-center justify-center bg-slate-50/70 dark:bg-stone-950/40">
                    <div className="text-xs font-black text-slate-900 dark:text-stone-100 tracking-tight tabular-nums">
                      {slot.startFa} - {slot.endFa}
                    </div>
                    <span
                      className={`text-[9.5px] font-bold px-1.5 py-0.2 rounded mt-1 ${
                        slot.isAdhocSlot
                          ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                          : slot.period === 'morning'
                          ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                          : slot.period === 'noon'
                          ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                          : slot.period === 'night'
                          ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400'
                          : 'bg-sky-500/10 text-sky-700 dark:text-sky-400'
                      }`}
                    >
                      {slot.periodLabel ||
                        (slot.period === 'morning'
                          ? 'صبح'
                          : slot.period === 'night'
                          ? 'شب'
                          : 'عصر')}
                    </span>
                  </div>

                  {/* Columns 2..N: Cells for Each Day Group */}
                  {dayGroups.map((dg, idx) => {
                    const isLast = idx === dayGroups.length - 1
                    const cellKey = `${activeVenue.id}_${dg.id}_${slot.id}`
                    return (
                      <div
                        key={dg.id}
                        className={`p-2 ${
                          !isLast ? 'border-e border-slate-200 dark:border-stone-800/80' : ''
                        } flex flex-col gap-1.5 justify-center`}
                      >
                        {renderDesktopSlotCards({
                          cellKey,
                          scheduleByCell: scheduleData.scheduleByCell,
                          filterType,
                          onCardClick: handleCardClick,
                          onAddSlot: () => {
                            setAdhocInitialData({
                              dayGroupId: dg.id,
                              venueId: activeVenue.id,
                              start: slot.start,
                              end: slot.end,
                              slotId: slot.id,
                            })
                            setShowAddCustomModal(true)
                          },
                          onAddClassSlot,
                        })}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Class Details Modal */}
      {selectedClass && (
        <CoachClassDetailModal
          classItem={selectedClass}
          onClose={() => setSelectedClass(null)}
          onSelectClass={onSelectClass}
          onDeleteCustomSlot={handleDeleteCustomSlot}
          isFa={isFa}
        />
      )}

      {/* Schedule Settings Modal */}
      <CoachScheduleSettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        isFa={isFa}
      />

      {/* Add Custom Ad-Hoc Slot Modal */}
      <CoachAddCustomSlotModal
        isOpen={showAddCustomModal}
        onClose={() => setShowAddCustomModal(false)}
        initialData={adhocInitialData}
        venues={venues}
        dayGroups={dayGroups}
        onAddCustomSlot={handleAddCustomSlot}
        isFa={isFa}
      />
    </div>
  )
}

/**
 * Helper to render class cards inside a desktop cell
 */
function renderDesktopSlotCards({
  cellKey,
  scheduleByCell,
  filterType,
  onCardClick,
  onAddSlot,
  onAddClassSlot,
}) {
  const cards = scheduleByCell[cellKey] || []
  const filtered = cards.filter(c => {
    if (filterType === 'all') return true
    if (filterType === 'adhoc') return c.isAdhoc
    return c.type === filterType
  })

  if (cards.length === 0) {
    return (
      <div
        onClick={() => {
          if (onAddSlot) onAddSlot()
          else if (onAddClassSlot) onAddClassSlot()
        }}
        className="w-full h-9 rounded-xl border border-dashed border-slate-300 dark:border-stone-800/60 hover:border-amber-500/50 hover:bg-amber-500/5 transition-all flex items-center justify-center cursor-pointer group"
        title="افزودن کلاس یا سانس خارج از برنامه"
      >
        <span className="text-[10px] text-slate-400 group-hover:text-amber-600 dark:text-stone-500 dark:group-hover:text-amber-400 font-bold flex items-center gap-1 transition-colors">
          <Icon name="plus" size={10} />
          <span>آزاد</span>
        </span>
      </div>
    )
  }

  return filtered.map(card => {
    const isAdhoc = card.isAdhoc
    return (
      <div
        key={card.id}
        onClick={() => onCardClick(card)}
        className={`w-full active:scale-[0.98] rounded-xl px-2.5 py-1.5 transition-all cursor-pointer flex items-center justify-between gap-2 shadow-2xs group border ${
          isAdhoc
            ? 'bg-violet-50/70 hover:bg-violet-100/70 dark:bg-violet-950/25 dark:hover:bg-violet-950/40 border-violet-300 dark:border-violet-700/60 hover:border-violet-500'
            : 'bg-white hover:bg-slate-50 dark:bg-[#151619] dark:hover:bg-[#1d1f24] border-slate-200 dark:border-stone-800/90 hover:border-amber-500/50'
        }`}
      >
        {/* Right side (Start in RTL): Avatar + Title + Type */}
        <div className="flex items-center gap-2 min-w-0">
          {card.coachAvatar ? (
            <img
              src={publicMediaUrl(card.coachAvatar)}
              alt={card.coachName}
              className="w-6 h-6 rounded-full object-cover border border-amber-500/30 shrink-0"
            />
          ) : (
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                isAdhoc
                  ? 'bg-violet-500/20 text-violet-700 dark:text-violet-300'
                  : 'bg-slate-100 dark:bg-stone-800 text-slate-600 dark:text-stone-300'
              }`}
            >
              <Icon name={isAdhoc ? 'sparkles' : 'person'} size={12} />
            </div>
          )}
          <div className="text-start min-w-0">
            <div
              className={`text-[11px] font-black truncate transition-colors ${
                isAdhoc
                  ? 'text-violet-900 dark:text-violet-200 group-hover:text-violet-700 dark:group-hover:text-white'
                  : 'text-slate-900 dark:text-stone-100 group-hover:text-amber-600 dark:group-hover:text-amber-400'
              }`}
            >
              {card.title}
            </div>
            <div
              className={`text-[9px] font-bold truncate ${
                isAdhoc
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-amber-600 dark:text-amber-400/90'
              }`}
            >
              {card.typeLabel}
            </div>
          </div>
        </div>

        {/* Left side (End in RTL): Box badge + Action indicator */}
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
              isAdhoc
                ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300'
                : 'bg-slate-100 dark:bg-stone-800/90 text-slate-700 dark:text-stone-300 border border-slate-200 dark:border-stone-700/60'
            }`}
          >
            {card.box}
          </span>
          <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-stone-800/80 group-hover:bg-amber-500/20 text-slate-400 group-hover:text-amber-600 dark:text-stone-400 dark:group-hover:text-amber-400 flex items-center justify-center transition-colors">
            <Icon name="arrowLeft" size={10} />
          </span>
        </div>
      </div>
    )
  })
}
