import { t } from '@shared/lib/i18n/i18n.js'
import { calendarSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const navigationButton = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-[var(--label-2)] transition-colors hover:bg-blue-500/10 hover:text-[var(--label)] focus-visible:outline-2 focus-visible:outline-blue-500'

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
          <p aria-live="polite" className="mt-0.5 text-xs font-semibold text-[var(--label-2)]">{wkLabel}</p>
        </div>
      </div>

      <div className="flex items-center gap-1 rounded-2xl bg-blue-500/[0.07] px-0.5">
        {/* Quick jump to Current Week if browsing future or past */}
        {weekOffset !== 0 && (
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-xl px-2.5 text-xs font-bold text-blue-700 hover:bg-blue-500/10 focus-visible:outline-2 focus-visible:outline-blue-500 dark:text-blue-300"
            onClick={() => setWeekOffset(0)}
            title={isFa ? 'بازگشت به این هفته' : t('This week')}
          >
            {isFa ? 'این هفته' : t('This week')}
          </button>
        )}

        {/* Previous Week */}
        <button
          type="button"
          className={navigationButton}
          onClick={() => setWeekOffset(w => w - 1)}
          title={t('Previous week')}
          aria-label={t('Previous week')}
        >
          <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} style={{ fontSize: 13 }} />
        </button>

        {/* Next Week (Unblocked, allows forward planning) */}
        <button
          type="button"
          className={navigationButton}
          onClick={() => setWeekOffset(w => w + 1)}
          title={t('Next week')}
          aria-label={t('Next week')}
        >
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </button>

        {/* Monthly Calendar View */}
        <button
          type="button"
          className={navigationButton}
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
