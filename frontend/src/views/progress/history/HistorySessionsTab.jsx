import { t } from '@shared/lib/i18n/i18n.js'
import { WorkoutRow, DayNoteRow, logPastWorkoutSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function HistorySessionsTab({ activeTab, isFa, rows, nav }) {
  return (
    <>
      {/* TAB 2: SESSIONS LOG */}
      {activeTab === 'sessions' && (
        <>
          <button
            type="button"
            onClick={logPastWorkoutSheet}
            className="w-full h-12 mb-4 px-4 rounded-2xl font-black text-xs sm:text-sm bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] shadow-sm active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap border-0"
          >
            <Icon name="plus" style={{ fontSize: 16 }} />
            <span>{isFa ? 'ثبت جلسه تمرینی گذشته' : t('Log a past workout')}</span>
          </button>

          {rows.length ? (
            <div className="list">
              {rows.map(r =>
                r.w ? (
                  <WorkoutRow
                    key={r.w.id}
                    w={r.w}
                    onClick={() => nav('/workout/detail/' + (r.w.id || r.w.start || r.w.d), { state: { workout: r.w } })}
                  />
                ) : (
                  <DayNoteRow key={r.d} d={r.d} note={r.note} />
                )
              )}
            </div>
          ) : (
            <div className="empty">
              <div className="ico">
                <Icon name="calendar" />
              </div>
              {t('No workouts logged yet')}
            </div>
          )}
        </>
      )}
    </>
  )
}