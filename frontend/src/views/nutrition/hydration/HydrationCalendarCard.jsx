import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

function dayTone(status, isSelected) {
  const bg =
    status === 'met'
      ? 'bg-emerald-500/15'
      : status === 'deficit'
        ? 'bg-rose-500/12'
        : status === 'partial'
          ? 'bg-sky-500/12'
          : 'bg-(--surface-2)'

  const border = isSelected
    ? 'border-2 border-sky-600'
    : status === 'met'
      ? 'border border-emerald-500/35'
      : status === 'deficit'
        ? 'border border-rose-500/35'
        : 'border border-black/5 dark:border-white/5'

  const textColor =
    status === 'met'
      ? 'text-emerald-700 dark:text-emerald-300'
      : status === 'deficit'
        ? 'text-rose-700 dark:text-rose-300'
        : 'text-(--label)'

  return `${bg} ${border} ${textColor}`
}

function shiftYearMonth(ym, deltaMonths) {
  const [y, m] = ym.split('-').map(Number)
  const d = new Date(y, (m - 1) + deltaMonths, 1)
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

export function HydrationCalendarCard({
  calendarData,
  today,
  selectedIso,
  onSelectIso,
  currentYm,
  onChangeYm,
  isFa,
}) {
  const todayYm = today.slice(0, 7)
  const canGoNext = currentYm && currentYm < todayYm

  return (
    <section className="card blue mb-4 p-4" data-tone="blue">
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="calendar" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'تقویم ماهانه هیدراتاسیون' : 'Monthly Hydration Calendar'}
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

      {/* 3 Monthly Metric Pills */}
      <div className="mb-3.5 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-(--surface-2) px-2 py-2.5 text-center">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'میانگین ماه' : 'Monthly Avg'}
          </div>
          <div className="mt-0.5 text-xs font-black tabular-nums text-(--label)">
            {toPersianDigits(calendarData.avgDailyMl)} ml
          </div>
        </div>
        <div className="rounded-xl bg-(--surface-2) px-2 py-2.5 text-center">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'روزهای کامل' : 'Met Days'}
          </div>
          <div className="mt-0.5 text-xs font-black tabular-nums text-emerald-600 dark:text-emerald-400">
            {toPersianDigits(calendarData.metDaysCount)} {isFa ? 'روز' : 'days'}
          </div>
        </div>
        <div className="rounded-xl bg-(--surface-2) px-2 py-2.5 text-center">
          <div className="text-[10px] font-semibold text-(--label-2)">
            {isFa ? 'بیشترین رکورد' : 'Best Day'}
          </div>
          <div className="mt-0.5 text-xs font-black tabular-nums text-sky-600 dark:text-sky-400">
            {toPersianDigits(calendarData.maxVolume)} ml
          </div>
        </div>
      </div>

      {/* Calendar Days Matrix */}
      <div className="grid grid-cols-7 gap-1.5">
        {calendarData.days.map(d => {
          const isToday = d.date === today
          const isSelected = d.date === selectedIso
          const toneCls = dayTone(d.status, isSelected)

          return (
            <button
              key={d.date}
              type="button"
              onClick={() => onSelectIso(d.date)}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl py-2 transition-transform active:scale-95 ${toneCls}`}
            >
              <span className={`text-xs tabular-nums ${isToday ? 'font-black' : 'font-bold'}`}>
                {toPersianDigits(d.dayNum)}
              </span>
              <span className="mt-0.5 text-[9px] tabular-nums opacity-75">
                {d.total > 0 ? toPersianDigits(Math.round(d.total / 100) * 100) : '–'}
              </span>
            </button>
          )
        })}
      </div>

      {/* Legend */}
      <div className="mt-3.5 flex justify-center gap-4 text-[11px] text-(--label-2)">
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>{isFa ? 'هدف کامل (۱۰۰٪+)' : 'Met'}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          <span>{isFa ? 'نزدیک به هدف' : 'Partial'}</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-rose-500" />
          <span>{isFa ? 'کسری آب' : 'Deficit'}</span>
        </div>
      </div>
    </section>
  )
}
