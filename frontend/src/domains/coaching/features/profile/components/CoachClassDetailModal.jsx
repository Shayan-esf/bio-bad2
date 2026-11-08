import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@domains/coaching/lib/format.js'

export function CoachClassDetailModal({
  classItem,
  onClose,
  onSelectClass,
  isFa = true,
}) {
  if (!classItem) return null

  const isFull = classItem.isFull || classItem.freeSeats <= 0

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-stone-950/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-stone-900 border border-stone-800 text-stone-100 p-5 sm:p-6 shadow-2xl relative overflow-hidden"
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Subtle glow accent */}
        <div className="absolute top-0 end-0 -me-10 -mt-10 w-36 h-36 rounded-full bg-amber-500/15 blur-2xl pointer-events-none" />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 start-4 w-8 h-8 rounded-full bg-stone-800/80 text-stone-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          aria-label={isFa ? 'بستن' : 'Close'}
        >
          <Icon name="xmark" size={16} />
        </button>

        {/* Header Tag & Box */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
            {classItem.discipline || 'CROSSFIT'}
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-stone-800 text-stone-300 border border-stone-700/60">
            {classItem.boxLabel || classItem.box}
          </span>
          <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full ${
            classItem.type === 'semi_private'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
          }`}>
            {classItem.typeLabel || (classItem.type === 'semi_private' ? 'نیمه‌خصوصی' : 'عمومی')}
          </span>
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-black text-stone-100 m-0 leading-snug">
          {classItem.title}
        </h3>

        {/* Coach Row */}
        <div className="mt-4 p-3 rounded-2xl bg-stone-800/60 border border-stone-700/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {classItem.coachAvatar ? (
              <img
                src={classItem.coachAvatar}
                alt={classItem.coachName}
                className="w-11 h-11 rounded-full object-cover border-2 border-amber-500/40"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-stone-700 flex items-center justify-center text-stone-300">
                <Icon name="personCircle" size={24} />
              </div>
            )}
            <div>
              <div className="text-sm font-black text-stone-100">{classItem.coachName}</div>
              <div className="text-[11px] text-stone-400 font-medium">مربی و هدایت‌کننده سانس</div>
            </div>
          </div>
          {classItem.isPrimaryCoach && (
            <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-amber-500 text-stone-950">
              استاد اصلی
            </span>
          )}
        </div>

        {/* Session Details Grid */}
        <div className="mt-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between py-2 border-b border-stone-800/80">
            <span className="text-stone-400 flex items-center gap-1.5">
              <Icon name="clock" size={14} />
              <span>زمان برگزاری:</span>
            </span>
            <span className="font-bold text-stone-200">{toPersianDigits(classItem.time)}</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-stone-800/80">
            <span className="text-stone-400 flex items-center gap-1.5">
              <Icon name="calendar" size={14} />
              <span>روزهای سانس:</span>
            </span>
            <span className="font-bold text-stone-200">{classItem.days}</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-stone-800/80">
            <span className="text-stone-400 flex items-center gap-1.5">
              <Icon name="house" size={14} />
              <span>شعبه و محل:</span>
            </span>
            <span className="font-bold text-stone-200">{classItem.branchName}</span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-stone-800/80">
            <span className="text-stone-400 flex items-center gap-1.5">
              <Icon name="person" size={14} />
              <span>وضعیت ظرفیت:</span>
            </span>
            <span className={`font-black ${isFull ? 'text-rose-400' : 'text-emerald-400'}`}>
              {isFull
                ? 'ظرفیت تکمیل'
                : `${toPersianDigits(classItem.freeSeats)} جای خالی از ${toPersianDigits(classItem.capacity)} نفر`}
            </span>
          </div>
        </div>

        {/* Capacity Progress Bar */}
        <div className="mt-3">
          <div className="h-1.5 rounded-full bg-stone-800 overflow-hidden flex">
            <div
              className={`h-full rounded-full transition-all ${isFull ? 'bg-rose-500' : 'bg-amber-500'}`}
              style={{ width: `${Math.min(100, (classItem.booked / classItem.capacity) * 100)}%` }}
            />
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-5 pt-3 border-t border-stone-800 flex items-center justify-between gap-3">
          <div>
            <div className="text-[11px] text-stone-400 font-bold">شهریه ترم ماهانه:</div>
            <div className="text-lg font-black text-amber-400 tabular-nums">
              {formatToman(classItem.price)} <span className="text-xs text-stone-400 font-normal">تومان</span>
            </div>
          </div>

          <button
            type="button"
            disabled={isFull}
            onClick={() => {
              if (onSelectClass) onSelectClass(classItem)
              onClose()
            }}
            className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-transform active:scale-95 ${
              isFull
                ? 'bg-stone-800 text-stone-500 cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-md shadow-amber-500/20'
            }`}
          >
            <span>{isFull ? 'لیست انتظار' : 'درخواست ثبت‌نام و رزرو'}</span>
            <Icon name="arrowLeft" size={14} />
          </button>
        </div>
      </div>
    </div>
  )
}
