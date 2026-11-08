import React, { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@domains/coaching/lib/format.js'
import {
  buildCoachWeeklySchedule,
  DEFAULT_COACH_VENUES,
  DAY_GROUPS,
  TIME_SLOTS,
} from '../lib/coach-schedule-data.js'
import { CoachClassDetailModal } from './CoachClassDetailModal.jsx'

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
  const [activeVenueId, setActiveVenueId] = useState('main_hall')
  const [activeDayGroupId, setActiveDayGroupId] = useState('even')
  const [filterType, setFilterType] = useState('all') // 'all' | 'public' | 'semi_private'
  const [selectedClass, setSelectedClass] = useState(null)

  const handleCardClick = card => {
    if (onManageClass) {
      onManageClass(card)
    } else {
      setSelectedClass(card)
    }
  }

  const scheduleData = useMemo(() => {
    return buildCoachWeeklySchedule(coach, inPersonClasses)
  }, [coach, inPersonClasses])

  const venues = scheduleData.branches || DEFAULT_COACH_VENUES
  const activeVenue = venues.find(b => b.id === activeVenueId) || venues[0]
  const coachName = coach?.name || (isFa ? 'مربی' : 'Coach')

  // Get active sessions for the selected day in mobile view
  const mobileDaySessions = useMemo(() => {
    const list = []
    TIME_SLOTS.forEach(slot => {
      const cellKey = `${activeVenue.id}_${activeDayGroupId}_${slot.id}`
      const cards = scheduleData.scheduleByCell[cellKey] || []
      cards.forEach(card => {
        if (filterType === 'all' || card.type === filterType) {
          list.push({ ...card, slot })
        }
      })
    })
    return list
  }, [activeVenue.id, activeDayGroupId, scheduleData, filterType])

  return (
    <div className="w-full bg-[#0a0a0c] text-stone-100 rounded-2xl sm:rounded-3xl p-3 sm:p-6 lg:p-7 select-none border border-stone-800/80 shadow-2xl relative" dir="rtl">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-stone-800/80">
        <div className="flex items-center gap-2.5">
          {coach?.photoUrl ? (
            <img
              src={coach.photoUrl}
              alt={coachName}
              className="w-10 h-10 rounded-full object-cover border-2 border-amber-500/40 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-stone-800 text-stone-300 flex items-center justify-center shrink-0">
              <Icon name="personCircle" size={22} />
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-white m-0">
                {isFa ? `برنامه هفتگی ${coachName}` : `${coachName}'s Schedule`}
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
                رسمی
              </span>
            </div>
            <p className="text-xs text-stone-400 font-medium m-0 mt-0.5">
              {isFa ? 'کلاس‌های عمومی، نیمه‌خصوصی و تمرینات حضوری' : 'In-person and semi-private sessions'}
            </p>
          </div>
        </div>

        {/* Action button if full screen trigger needed */}
        {onOpenFullscreen && !isFullscreen && (
          <button
            type="button"
            onClick={onOpenFullscreen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-bold transition-all border border-stone-700/60 cursor-pointer shrink-0"
          >
            <Icon name="expand" size={13} />
            <span>تمام‌صفحه</span>
          </button>
        )}
      </div>

      {/* Venues Selector - Clean Horizontal Scrollable Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {venues.map(venue => {
          const isActive = venue.id === activeVenueId
          return (
            <button
              key={venue.id}
              type="button"
              onClick={() => setActiveVenueId(venue.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-white text-stone-950 font-black shadow-md'
                  : 'bg-stone-900/80 text-stone-400 hover:text-stone-200 border border-stone-800'
              }`}
            >
              <Icon name={venue.icon || 'dumbbell'} size={14} />
              <span>{venue.name}</span>
            </button>
          )
        })}
      </div>

      {/* Filter Tabs (All / Public / Semi-Private) */}
      <div className="mt-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-stone-900/80 border border-stone-800 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setFilterType('all')}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              filterType === 'all'
                ? 'bg-amber-500 text-stone-950 font-black'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            همه سانس‌ها
          </button>
          <button
            type="button"
            onClick={() => setFilterType('public')}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              filterType === 'public'
                ? 'bg-emerald-500 text-stone-950 font-black'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            کلاس‌های عمومی
          </button>
          <button
            type="button"
            onClick={() => setFilterType('semi_private')}
            className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
              filterType === 'semi_private'
                ? 'bg-purple-500 text-white font-black'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            نیمه‌خصوصی و VIP
          </button>
        </div>

        <span className="hidden sm:inline text-[11px] text-stone-400 font-medium">
          {activeVenue.subtitle}
        </span>
      </div>

      {/* ----------------- MOBILE VIEW (< md) : Day Tabs + Clean Session Cards ----------------- */}
      <div className="mt-4 md:hidden">
        {/* Day Selector Tabs */}
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-stone-900/90 border border-stone-800 mb-3">
          {DAY_GROUPS.map(dg => {
            const isActive = dg.id === activeDayGroupId
            return (
              <button
                key={dg.id}
                type="button"
                onClick={() => setActiveDayGroupId(dg.id)}
                className={`py-2 px-1 rounded-lg text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isActive
                    ? 'bg-stone-800 text-white font-black shadow-xs border border-stone-700/80'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${dg.dotClass}`} />
                  <span className="text-[11.5px] font-black">{dg.shortLabel}</span>
                </div>
                <span className="text-[9px] text-stone-400 font-medium truncate max-w-[85px]">
                  {dg.badge || dg.daysDesc.split('،')[0]}
                </span>
              </button>
            )
          })}
        </div>

        {/* Mobile Sessions List */}
        <div className="space-y-2.5">
          {mobileDaySessions.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-stone-900/40 border border-dashed border-stone-800 text-stone-400 text-xs">
              سانسی با فیلتر انتخاب‌شده در این روز یافت نشد.
            </div>
          ) : (
            mobileDaySessions.map(item => {
              const isFull = item.isFull || item.freeSeats <= 0
              return (
                <div
                  key={item.id}
                  onClick={() => handleCardClick(item)}
                  className="rounded-2xl bg-[#141518] border border-stone-800/90 hover:border-amber-500/50 p-3 transition-all cursor-pointer flex flex-col gap-2.5 shadow-xs"
                >
                  {/* Top Bar: Time & Box Tag */}
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-stone-800 text-amber-400 font-black text-xs tabular-nums">
                      <Icon name="clock" size={13} />
                      <span>{toPersianDigits(item.time)}</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                        item.type === 'semi_private'
                          ? 'bg-purple-500/20 text-purple-300'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}>
                        {item.typeLabel}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-stone-800 text-stone-300 border border-stone-700/60">
                        {item.box}
                      </span>
                    </div>
                  </div>

                  {/* Title & Details */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-black text-stone-100 m-0 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-stone-400 font-medium m-0 mt-0.5">
                        {item.discipline} · {item.branchName}
                      </p>
                    </div>
                  </div>

                  {/* Footer: Capacity + Price + Arrow CTA */}
                  <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between text-xs">
                    <span className={`font-bold ${isFull ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {isFull
                        ? 'ظرفیت تکمیل'
                        : `${toPersianDigits(item.freeSeats)} جای خالی از ${toPersianDigits(item.capacity)} نفر`}
                    </span>

                    <div className="flex items-center gap-2">
                      <span className="font-black text-amber-400 tabular-nums">
                        {formatToman(item.price)} <span className="text-[10px] text-stone-400 font-normal">تومان</span>
                      </span>
                      <span className="w-6 h-6 rounded-lg bg-stone-800 text-stone-300 flex items-center justify-center">
                        <Icon name="arrowLeft" size={12} />
                      </span>
                    </div>
                  </div>
                </div>
              )
            })
          )}

          {onAddClassSlot && (
            <button
              type="button"
              onClick={() => onAddClassSlot({ dayGroupId: activeDayGroupId, venueId: activeVenueId })}
              className="w-full mt-2 py-2.5 rounded-xl border border-dashed border-stone-800 hover:border-amber-500 text-stone-400 hover:text-amber-400 text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer bg-stone-900/40"
            >
              <Icon name="plus" size={14} />
              <span>تعریف سانس جدید در این روز</span>
            </button>
          )}
        </div>
      </div>

      {/* ----------------- DESKTOP VIEW (>= md) : Full Luxury Timetable Grid ----------------- */}
      <div className="hidden md:block mt-4 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-stone-700">
        <div className="min-w-[780px] border border-stone-800/80 rounded-2xl overflow-hidden bg-stone-950/60">
          {/* Header Row */}
          <div className="grid grid-cols-[120px_1fr_1fr_1fr] bg-stone-900/90 border-b border-stone-800 text-stone-200 text-xs font-black">
            {/* Thursday Column */}
            <div className="p-3 border-e border-stone-800 flex flex-col items-center justify-center gap-0.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>پنج‌شنبه‌ها</span>
                <span className="text-[9.5px] px-1.5 py-0.2 rounded-full bg-stone-800 text-amber-300">
                  آخر هفته
                </span>
              </div>
              <span className="text-[9.5px] text-stone-400 font-medium">سانس‌های اختصاصی</span>
            </div>

            {/* Odd Days Column */}
            <div className="p-3 border-e border-stone-800 flex flex-col items-center justify-center gap-0.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                <span>روزهای فرد (یک/سه)</span>
              </div>
              <span className="text-[9.5px] text-stone-400 font-medium">عمومی و نیمه‌خصوصی</span>
            </div>

            {/* Even Days Column */}
            <div className="p-3 border-e border-stone-800 flex flex-col items-center justify-center gap-0.5">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>روزهای زوج (ش/د/چ)</span>
              </div>
              <span className="text-[9.5px] text-stone-400 font-medium">عمومی و نیمه‌خصوصی</span>
            </div>

            {/* Time Column */}
            <div className="p-3 flex items-center justify-center gap-1.5 text-stone-300 font-black">
              <Icon name="clock" size={15} />
              <span>ساعت کلاس</span>
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-stone-800/80">
            {TIME_SLOTS.map(slot => {
              return (
                <div
                  key={slot.id}
                  className="grid grid-cols-[120px_1fr_1fr_1fr] hover:bg-stone-900/30 transition-colors"
                >
                  {/* Thursday Cell */}
                  <div className="p-2 border-e border-stone-800/80 flex flex-col gap-1.5 justify-center">
                    {renderDesktopSlotCards({
                      cellKey: `${activeVenue.id}_thu_${slot.id}`,
                      scheduleByCell: scheduleData.scheduleByCell,
                      filterType,
                      onCardClick: handleCardClick,
                      onAddClassSlot,
                    })}
                  </div>

                  {/* Odd Days Cell */}
                  <div className="p-2 border-e border-stone-800/80 flex flex-col gap-1.5 justify-center">
                    {renderDesktopSlotCards({
                      cellKey: `${activeVenue.id}_odd_${slot.id}`,
                      scheduleByCell: scheduleData.scheduleByCell,
                      filterType,
                      onCardClick: handleCardClick,
                      onAddClassSlot,
                    })}
                  </div>

                  {/* Even Days Cell */}
                  <div className="p-2 border-e border-stone-800/80 flex flex-col gap-1.5 justify-center">
                    {renderDesktopSlotCards({
                      cellKey: `${activeVenue.id}_even_${slot.id}`,
                      scheduleByCell: scheduleData.scheduleByCell,
                      filterType,
                      onCardClick: handleCardClick,
                      onAddClassSlot,
                    })}
                  </div>

                  {/* Time Cell (Right) */}
                  <div className="p-2 flex flex-col items-center justify-center text-center bg-stone-900/40">
                    <span className="text-xs font-black text-white tabular-nums">
                      {slot.start}
                    </span>
                    <span className="text-[10px] font-bold text-stone-400 mt-0.5 tabular-nums">
                      تا {slot.end}
                    </span>
                  </div>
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
          isFa={isFa}
          onClose={() => setSelectedClass(null)}
          onSelectClass={onSelectClass}
        />
      )}
    </div>
  )
}

function renderDesktopSlotCards({ cellKey, scheduleByCell, filterType, onCardClick, onAddClassSlot }) {
  const cards = scheduleByCell[cellKey] || []
  const filtered = filterType === 'all'
    ? cards
    : cards.filter(c => c.type === filterType)

  if (filtered.length === 0) {
    if (onAddClassSlot) {
      return (
        <button
          type="button"
          onClick={() => onAddClassSlot({ cellKey })}
          className="h-11 w-full rounded-xl border border-dashed border-stone-800/60 hover:border-amber-500/50 hover:bg-stone-900/40 flex items-center justify-center text-[10px] text-stone-500 hover:text-amber-400 font-bold transition-all cursor-pointer"
        >
          + افزودن
        </button>
      )
    }
    return (
      <div className="h-11 rounded-xl border border-dashed border-stone-800/40 flex items-center justify-center text-[9.5px] text-stone-600 font-medium">
        سانس آزاد
      </div>
    )
  }

  return filtered.map(card => {
    return (
      <div
        key={card.id}
        onClick={() => onCardClick(card)}
        className="w-full bg-[#151619] hover:bg-[#1d1f24] active:scale-[0.98] border border-stone-800/90 hover:border-amber-500/50 rounded-xl px-2.5 py-1.5 transition-all cursor-pointer flex items-center justify-between gap-2 shadow-xs group"
      >
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-5 h-5 rounded-full bg-stone-800/80 group-hover:bg-amber-500/20 text-stone-400 group-hover:text-amber-400 flex items-center justify-center transition-colors">
            <Icon name="arrowLeft" size={10} />
          </span>
          <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-stone-800/90 text-stone-300">
            {card.box}
          </span>
        </div>

        <div className="flex items-center gap-1.5 min-w-0">
          <div className="text-end min-w-0">
            <div className="text-[11px] font-black text-stone-100 group-hover:text-white truncate">
              {card.coachName}
            </div>
            <div className="text-[9px] font-bold text-amber-400/90 truncate">
              {card.typeLabel}
            </div>
          </div>
          {card.coachAvatar ? (
            <img
              src={card.coachAvatar}
              alt={card.coachName}
              className="w-6 h-6 rounded-full object-cover border border-amber-500/30 shrink-0"
            />
          ) : (
            <div className="w-6 h-6 rounded-full bg-stone-800 text-stone-300 flex items-center justify-center shrink-0 text-[10px]">
              <Icon name="person" size={12} />
            </div>
          )}
        </div>
      </div>
    )
  })
}
