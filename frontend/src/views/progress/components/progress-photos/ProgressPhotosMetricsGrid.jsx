import React from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtDate } from '../../../../lib/i18n/format.js'
import { t } from '../../../../lib/i18n/i18n.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function ProgressPhotosMetricsGrid({
  totalPhotos = 0,
  totalDays = 0,
  coachSharedCount = 0,
  latestDate = null,
  isFa = true,
  onCoachFilterClick,
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-4">
      {/* 1. Total Photos */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
        <div className="flex items-center justify-between text-[var(--label-3)] mb-1.5">
          <span className="text-xs font-bold text-[var(--label-2)]">{isFa ? 'کل تصاویر' : t('Photos')}</span>
          <div className="w-6 h-6 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Icon name="image" size={13} />
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-black text-[var(--label)] tracking-tight">
            {isFa ? toPersianDigits(totalPhotos) : totalPhotos}
          </span>
          <span className="text-[11px] font-semibold text-[var(--label-3)]">
            {isFa ? 'عکس' : 'stills'}
          </span>
        </div>
      </div>

      {/* 2. Total Days */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
        <div className="flex items-center justify-between text-[var(--label-3)] mb-1.5">
          <span className="text-xs font-bold text-[var(--label-2)]">{isFa ? 'روزهای پایش' : t('Days')}</span>
          <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Icon name="calendar" size={13} />
          </div>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="text-xl font-black text-[var(--label)] tracking-tight">
            {isFa ? toPersianDigits(totalDays) : totalDays}
          </span>
          <span className="text-[11px] font-semibold text-[var(--label-3)]">
            {isFa ? 'جلسه' : 'days'}
          </span>
        </div>
      </div>

      {/* 3. Coach Shared Count */}
      <button
        type="button"
        onClick={onCoachFilterClick}
        className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs hover:border-orange-500/40 hover:shadow-xs transition-all flex flex-col justify-between text-start cursor-pointer active:scale-[0.98]"
      >
        <div className="flex items-center justify-between text-[var(--label-3)] mb-1.5">
          <span className="text-xs font-bold text-orange-600 dark:text-orange-400">{isFa ? 'در پنل مربی' : 'To Coach'}</span>
          <div className="w-6 h-6 rounded-lg bg-orange-500/15 text-orange-600 dark:text-orange-400 flex items-center justify-center">
            <Icon name="share" size={13} />
          </div>
        </div>
        <div className="flex items-baseline justify-between w-full">
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-black text-orange-600 dark:text-orange-400 tracking-tight">
              {isFa ? toPersianDigits(coachSharedCount) : coachSharedCount}
            </span>
            <span className="text-[11px] font-semibold text-[var(--label-3)]">
              {isFa ? 'ارسال‌شده' : 'sent'}
            </span>
          </div>
          <span className="text-[10.5px] font-bold text-[var(--label-3)] hover:text-orange-600">
            {isFa ? 'فیلتر' : 'Filter'}
          </span>
        </div>
      </button>

      {/* 4. Latest Photo */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xs hover:shadow-xs transition-all flex flex-col justify-between">
        <div className="flex items-center justify-between text-[var(--label-3)] mb-1.5">
          <span className="text-xs font-bold text-[var(--label-2)]">{isFa ? 'آخرین رکورد' : t('Latest')}</span>
          <div className="w-6 h-6 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <Icon name="clock" size={13} />
          </div>
        </div>
        <div className="text-xs font-black text-[var(--label)] truncate" title={latestDate ? fmtDate(latestDate, true) : '-'}>
          {latestDate ? fmtDate(latestDate, true) : (isFa ? 'ثبت نشده' : 'None')}
        </div>
      </div>
    </div>
  )
}
