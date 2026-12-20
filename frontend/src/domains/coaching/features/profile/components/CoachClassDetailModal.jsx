import { t } from '@shared/lib/i18n/i18n.js'
import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@domains/coaching/lib/format.js'

export function CoachClassDetailModal({
  classItem,
  onClose,
  onSelectClass,
  onDeleteCustomSlot,
  isFa = true,
}) {
  if (!classItem) return null

  const isFull = classItem.isFull || classItem.freeSeats <= 0

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-4 bg-stone-950/70 dark:bg-black/80 backdrop-blur-md animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white dark:bg-[#121316] border border-slate-200 dark:border-stone-800 text-slate-800 dark:text-stone-100 p-5 sm:p-6 shadow-2xl relative overflow-hidden"
        onClick={e => e.stopPropagation()}
        dir="rtl"
      >
        {/* Subtle glow accent */}
        <div className="absolute top-0 end-0 -me-10 -mt-10 w-36 h-36 rounded-full bg-amber-500/10 dark:bg-amber-500/15 blur-2xl pointer-events-none" />

        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 start-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-stone-800/80 dark:hover:bg-stone-700 text-slate-500 dark:text-stone-400 hover:text-slate-800 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          aria-label={t("Close")}
        >
          <Icon name="xmark" size={16} />
        </button>

        {/* Header Tag & Box */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
            {classItem.discipline || 'CROSSFIT'}
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-stone-800 text-slate-700 dark:text-stone-300 border border-slate-200 dark:border-stone-700/60">
            {classItem.boxLabel || classItem.box}
          </span>
          {classItem.isAdhoc && (
            <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-violet-500/15 text-violet-700 dark:text-violet-300 border border-violet-500/30">
              خارج از برنامه
            </span>
          )}
        </div>

        {/* Title */}
        <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white m-0">
          {classItem.title}
        </h3>

        {/* Coach Row */}
        <div className="flex items-center gap-2 mt-2 text-xs text-slate-600 dark:text-stone-400">
          {classItem.coachAvatar ? (
            <img
              src={publicMediaUrl(classItem.coachAvatar)}
              alt={classItem.coachName}
              className="w-5 h-5 rounded-full object-cover"
            />
          ) : (
            <Icon name="personCircle" size={16} className="text-amber-500" />
          )}
          <span className="font-bold">{classItem.coachName}</span>
          <span>•</span>
          <span className="text-slate-500 dark:text-stone-400">{classItem.typeLabel}</span>
        </div>

        {/* Details Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-stone-950/60 p-3 rounded-2xl border border-slate-200/80 dark:border-stone-800/70">
          <div className="flex flex-col gap-0.5">
            <span className="text-slate-500 dark:text-stone-400 text-[10px] font-medium">زمان برگزاری:</span>
            <span className="font-bold text-slate-800 dark:text-stone-200">
              {toPersianDigits(classItem.time)}
            </span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-slate-500 dark:text-stone-400 text-[10px] font-medium">روزهای تمرین:</span>
            <span className="font-bold text-slate-800 dark:text-stone-200">{classItem.days}</span>
          </div>
          <div className="flex flex-col gap-0.5 col-span-2 pt-1 border-t border-slate-200 dark:border-stone-800/60">
            <span className="text-slate-500 dark:text-stone-400 text-[10px] font-medium">محل تشکیل:</span>
            <span className="font-bold text-slate-800 dark:text-stone-200">{classItem.branchName}</span>
          </div>
        </div>

        {/* Notes if Ad-Hoc */}
        {classItem.notes && (
          <div className="mt-3 p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/30 border border-violet-200 dark:border-violet-900/40 text-xs text-violet-900 dark:text-violet-200">
            <span className="font-bold">یادداشت سانس: </span>
            <span>{classItem.notes}</span>
          </div>
        )}

        {/* Capacity Info */}
        <div className="mt-3.5 flex items-center justify-between text-xs font-bold">
          <span className="text-slate-500 dark:text-stone-400">وضعیت ظرفیت سالن:</span>
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                isFull ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'
              }`}
            />
            <span className={isFull ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}>
              {isFull
                ? 'تکمیل ظرفیت'
                : `${toPersianDigits(classItem.freeSeats)} جای خالی از ${toPersianDigits(classItem.capacity)} نفر`}
            </span>
          </div>
        </div>

        {/* Capacity Progress Bar */}
        <div className="mt-2">
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-stone-800 overflow-hidden flex">
            <div
              className={`h-full rounded-full transition-all ${isFull ? 'bg-rose-500' : 'bg-amber-500'}`}
              style={{ width: `${Math.min(100, (classItem.booked / classItem.capacity) * 100)}%` }}
            />
          </div>
        </div>

        {/* Price & Action */}
        <div className="mt-5 pt-3.5 border-t border-slate-200 dark:border-stone-800 flex items-center justify-between gap-3">
          {classItem.price > 0 ? (
            <div>
              <div className="text-[11px] text-slate-500 dark:text-stone-400 font-bold">شهریه ترم ماهانه:</div>
              <div className="text-lg font-black text-amber-600 dark:text-amber-400 tabular-nums">
                {formatToman(classItem.price)}{' '}
                <span className="text-xs text-slate-500 dark:text-stone-400 font-normal">تومان</span>
              </div>
            </div>
          ) : (
            <div className="text-xs font-bold text-slate-600 dark:text-stone-400">
              {classItem.isAdhoc ? 'سانس سفارشی مربی' : 'بدون هزینه جانبی'}
            </div>
          )}

          <div className="flex items-center gap-2">
            {classItem.isAdhoc && onDeleteCustomSlot && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('آیا این سانس خارج از برنامه از جدول حذف شود؟')) {
                    onDeleteCustomSlot(classItem.id)
                    onClose()
                  }
                }}
                className="px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer flex items-center gap-1"
              >
                <Icon name="trash" size={13} />
                <span>حذف</span>
              </button>
            )}

            {!classItem.isAdhoc && (
              <button
                type="button"
                disabled={isFull}
                onClick={() => {
                  if (onSelectClass) onSelectClass(classItem)
                  onClose()
                }}
                className={`px-4 py-2.5 rounded-2xl text-xs font-black flex items-center gap-2 cursor-pointer transition-transform active:scale-95 ${
                  isFull
                    ? 'bg-slate-200 dark:bg-stone-800 text-slate-400 dark:text-stone-500 cursor-not-allowed'
                    : 'bg-amber-500 hover:bg-amber-400 text-stone-950 shadow-md shadow-amber-500/20'
                }`}
              >
                <span>{isFull ? 'لیست انتظار' : 'درخواست ثبت‌نام و رزرو'}</span>
                <Icon name="arrowLeft" size={14} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
