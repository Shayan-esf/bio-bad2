import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

function dayTone(status, isSelected) {
  const bg =
    status === 'clean'
      ? 'bg-emerald-500/14'
      : status === 'zero'
        ? 'bg-sky-500/14'
        : status === 'late'
          ? 'bg-amber-500/15'
          : 'bg-(--surface-2)'

  const border = isSelected
    ? 'border-2 border-[#A77450]'
    : status === 'clean'
      ? 'border border-emerald-500/35'
      : status === 'zero'
        ? 'border border-sky-500/35'
        : status === 'late'
          ? 'border border-amber-500/35'
          : 'border border-black/5 dark:border-white/5'

  const text =
    status === 'clean'
      ? 'text-emerald-700 dark:text-emerald-300'
      : status === 'zero'
        ? 'text-sky-700 dark:text-sky-300'
        : status === 'late'
          ? 'text-amber-700 dark:text-amber-300'
          : 'text-(--label)'

  return `${bg} ${border} ${text}`
}

function shiftYearMonth(ym, delta) {
  const [y, m] = ym.split('-').map(Number)
  const d = new Date(y, (m - 1) + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function formatMonthLabel(ym, isFa) {
  const [y, m] = ym.split('-').map(Number)
  const d = new Date(y, m - 1, 15)
  try {
    return new Intl.DateTimeFormat(isFa ? 'fa-IR' : 'en-US', {
      month: 'long',
      year: 'numeric',
    }).format(d)
  } catch {
    return ym
  }
}

export function CaffeineCalendarCard({
  calendarData,
  today,
  selectedIso,
  onSelectIso,
  currentYm,
  onChangeYm,
  isFa = true,
}) {
  if (!calendarData) return null
  const todayYm = today.slice(0, 7)
  const canGoNext = currentYm && currentYm < todayYm

  return (
    <section className="card coffee p-4">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="calendar" tone="coffee" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'تقویم ماهانه کافئین' : 'Monthly Caffeine Calendar'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {formatMonthLabel(calendarData.yearMonth, isFa)}
            </p>
          </div>
        </div>

        {onChangeYm && (
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onChangeYm(shiftYearMonth(currentYm, -1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-black/5 bg-(--surface-2) text-(--label-2) hover:bg-(--surface-3) dark:border-white/5"
              aria-label={isFa ? 'ماه قبل' : 'Previous month'}
            >
              <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} size={13} />
            </button>
            <button
              type="button"
              disabled={!canGoNext}
              onClick={() => canGoNext && onChangeYm(shiftYearMonth(currentYm, 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-black/5 bg-(--surface-2) text-(--label-2) hover:bg-(--surface-3) disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/5"
              aria-label={isFa ? 'ماه بعد' : 'Next month'}
            >
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={13} />
            </button>
          </div>
        )}
      </div>

      {/* 3 Monthly Summary Pills */}
      <div className="mb-3.5 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-black/[0.035] px-2 py-2 text-center dark:bg-white/[0.06]">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'روزهای پاک' : 'Clean Days'}
          </div>
          <div className="mt-0.5 text-xs font-black tabular-nums text-emerald-600 dark:text-emerald-400">
            {toPersianDigits(calendarData.cleanDaysCount)}
          </div>
        </div>
        <div className="rounded-xl bg-black/[0.035] px-2 py-2 text-center dark:bg-white/[0.06]">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'مصرف دیرهنگام' : 'Late Days'}
          </div>
          <div className="mt-0.5 text-xs font-black tabular-nums text-amber-600 dark:text-amber-400">
            {toPersianDigits(calendarData.lateDaysCount)}
          </div>
        </div>
        <div className="rounded-xl bg-black/[0.035] px-2 py-2 text-center dark:bg-white/[0.06]">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'میانگین ماه' : 'Monthly Avg'}
          </div>
          <div className="mt-0.5 text-xs font-black tabular-nums text-[#A77450]">
            {toPersianDigits(calendarData.avgDailyMg)} mg
          </div>
        </div>
      </div>

      {/* Days Matrix */}
      <div className="grid grid-cols-7 gap-1.5">
        {calendarData.days.map(d => {
          const isToday = d.date === today
          const isSelected = d.date === selectedIso
          return (
            <button
              key={d.date}
              type="button"
              onClick={() => onSelectIso(d.date)}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl py-2 transition-transform active:scale-95 ${dayTone(d.status, isSelected)}`}
            >
              <span className={`text-xs tabular-nums ${isToday ? 'font-black' : 'font-bold'}`}>
                {toPersianDigits(d.dayNum)}
              </span>
              <span className="mt-0.5 text-[9px] tabular-nums opacity-75">
                {d.status === 'zero' ? '۰' : d.totalMg > 0 ? toPersianDigits(d.totalMg) : '–'}
              </span>
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="mt-3 flex justify-center gap-4 text-[10.5px] text-(--label-2)">
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {isFa ? 'پاک' : 'Clean'}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-500" />
          {isFa ? 'دیرهنگام' : 'Late'}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          {isFa ? 'بدون کافئین' : 'Zero'}
        </span>
      </div>
    </section>
  )
}
