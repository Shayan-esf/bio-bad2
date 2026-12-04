import { t } from '@shared/lib/i18n/i18n.js'
import HistorySessionInsights from './HistorySessionInsights.jsx'
import { WorkoutRow, DayNoteRow, importFromHevy, logPastWorkoutSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import './history-sessions.css'

export default function HistorySessionsTab({ activeTab, isFa, rows, nav }) {
  if (activeTab !== 'sessions') return null

  const number = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en')
  const workouts = rows.filter(({ w }) => w)

  return (
    <section className="history-sessions" aria-label={isFa ? 'جلسات ثبت‌شده' : 'Logged workouts'}>
      <HistorySessionInsights workouts={workouts} isFa={isFa} />

      <button
        type="button"
        onClick={logPastWorkoutSheet}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-black px-4 text-sm font-bold text-white transition-colors hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border dark:border-white/25"
      >
        <Icon name="plus" size={18} />
        {isFa ? 'ثبت جلسهٔ گذشته' : t('Log a past workout')}
      </button>

      <div className="history-sessions-heading">
        <h2>{isFa ? 'گزارش جلسات' : 'Workout reports'}</h2>
        <button type="button" className="btn inline-flex items-center gap-1" onClick={importFromHevy}>
          <Icon name="download" size={15} />
          {isFa ? 'انتقال از Hevy' : 'Import from Hevy'}
        </button>
        <span className="sr-only">{number.format(workouts.length)} {isFa ? 'جلسه' : 'workouts'}</span>
      </div>
      {rows.length ? (
        <div className="history-session-list">
          {rows.map(({ w, d, note }) => {
            if (!w) return <DayNoteRow key={d} iso={d} note={note} />
            const id = w.id || w.start || w.d
            return (
              <WorkoutRow
                key={id}
                w={w}
                onClick={() => nav('/workout/detail/' + id, { state: { workout: w } })}
              />
            )
          })}
        </div>
      ) : (
        <div className="empty">
          <div className="ico"><Icon name="calendar" /></div>
          {t('No workouts logged yet')}
        </div>
      )}
    </section>
  )
}
