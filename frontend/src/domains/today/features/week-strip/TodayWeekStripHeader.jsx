import { t } from '@shared/lib/i18n/i18n.js'
import { calendarSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

// Title, week label and the week/calendar navigation of the today week strip.
export default function TodayWeekStripHeader({ isFa, wkLabel, weekOffset, setWeekOffset, today }) {
  return (
    <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <CardIcon
          name="calendar"
          tone="blue"
          size="md"
        />
        <div>
          <h3 className="text-sm font-black text-[var(--label)] m-0">
            {isFa ? 'برنامه و تقویم هفتگی' : t('Weekly Plan')}
          </h3>
          <p className="text-[11px] text-[var(--label-3)] font-semibold m-0">{wkLabel}</p>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Quick jump to Current Week if browsing future or past */}
        {weekOffset !== 0 && (
          <button
            type="button"
            className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-[#155dfc]/10 hover:bg-[#155dfc]/15 text-[#155dfc] dark:text-[#38bdf8] border border-[#155dfc]/25 transition-all cursor-pointer shadow-2xs active:scale-95"
            onClick={() => setWeekOffset(0)}
            title={isFa ? 'بازگشت به این هفته' : t('This week')}
          >
            {isFa ? 'این هفته' : t('This week')}
          </button>
        )}

        {/* Previous Week */}
        <button
          type="button"
          className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
          onClick={() => setWeekOffset(w => w - 1)}
          title={t('Previous week')}
          aria-label={t('Previous week')}
        >
          <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 13 }} />
        </button>

        {/* Next Week (Unblocked, allows forward planning) */}
        <button
          type="button"
          className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
          onClick={() => setWeekOffset(w => w + 1)}
          title={t('Next week')}
          aria-label={t('Next week')}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>

        {/* Monthly Calendar View */}
        <button
          type="button"
          className="w-8 h-8 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer"
          onClick={() => calendarSheet(today)}
          title={t('Calendar')}
          aria-label={t('Calendar')}
        >
          <Icon name="calendar" style={{ fontSize: 13 }} />
        </button>
      </div>
    </div>
  )
}
