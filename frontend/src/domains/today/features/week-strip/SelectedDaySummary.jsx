import { t } from '@shared/lib/i18n/i18n.js'
import { trRoutineName } from '@shared/lib/i18n/format.js'
import { effectiveRoutineIds } from '@domains/workout/lib/history/history.js'
import { workoutDetailSheet, dayOverrideSheet, logPastWorkoutSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function SelectedDaySummary({
  isFa,
  selectedDateLabel,
  selectedSubstituted,
  isSelectedDone,
  isSelectedFrozen,
  selectedIso,
  today,
  hasSelectedRoutine,
  isSelectedOverride,
  hasCompletedWorkout,
  selectedWorkouts,
  selectedRoutines,
  nav,
  S,
}) {
  return (
    <div className="mt-3 p-3 rounded-2xl bg-[var(--surface-2)]/70 dark:bg-[var(--surface-2)]/45 border border-[#155dfc]/15 dark:border-blue-400/10 shadow-2xs backdrop-blur-xs">
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        {/* Day Date & Status Badge */}
        <div className="flex flex-col gap-1 min-w-0 flex-1 sm:flex-none">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="text-xs font-black text-[var(--label)]">
              {selectedDateLabel}
            </span>

            {selectedSubstituted ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-purple-500/15 text-purple-700 dark:text-purple-300 border border-purple-500/25">
                <Icon name="sparkles" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'جلسه جایگزین انجام شده' : t('Substituted session')}</span>
              </span>
            ) : isSelectedDone ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                <Icon name="checkCircle" style={{ fontSize: 10 }} />
                <span>{isFa ? 'تمرین انجام شد' : t('Completed')}</span>
              </span>
            ) : isSelectedFrozen ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                <Icon name="snowflake" style={{ fontSize: 10 }} />
                <span>{isFa ? 'پوشش فریز' : t('Freeze day')}</span>
              </span>
            ) : selectedIso < today && hasSelectedRoutine ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25">
                <Icon name="alertCircle" style={{ fontSize: 10 }} />
                <span>{isFa ? 'انجام‌نشده (کسری)' : t('Missed')}</span>
              </span>
            ) : hasSelectedRoutine ? (
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#155dfc]/10 text-[#155dfc] dark:bg-[#155dfc]/20 dark:text-[#38bdf8] border border-[#155dfc]/20">
                  <Icon name="dumbbell" style={{ fontSize: 9.5 }} />
                  <span>{isFa ? 'برنامه تنظیم‌شده' : t('Scheduled')}</span>
                </span>
                {isSelectedOverride && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                    <Icon name="sliders" style={{ fontSize: 8.5 }} />
                    <span>{isFa ? 'تغییر موقت' : t('Override')}</span>
                  </span>
                )}
              </div>
            ) : isSelectedOverride ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                <Icon name="sliders" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'برنامه تغییر یافته' : t('Override')}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/25">
                <Icon name="batteryCharging" style={{ fontSize: 9.5 }} />
                <span>{isFa ? 'روز استراحت' : t('Rest day')}</span>
              </span>
            )}
          </div>

          {/* Routine title as a quiet subline under the date */}
          {!selectedSubstituted && hasSelectedRoutine && (
            <span className="text-[11px] font-bold text-[var(--label-2)] truncate">
              {selectedRoutines.map(r => trRoutineName(r.name)).join(' + ')}
            </span>
          )}
        </div>

        {/* Action Button: Single "مشاهده تمرین" button */}
        {hasCompletedWorkout ? (
          <button
            type="button"
            onClick={() => workoutDetailSheet(selectedWorkouts[0])}
            className="inline-flex items-center gap-1.5 sm:ms-auto px-3 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
          >
            <Icon name="documentText" style={{ fontSize: 12 }} />
            <span>{isFa ? 'مشاهده تمرین' : t('View workout')}</span>
          </button>
        ) : selectedSubstituted ? (
          <div className="flex items-center gap-1.5 flex-wrap sm:ms-auto">
            <button
              type="button"
              onClick={() => workoutDetailSheet(selectedSubstituted.workout)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
            >
              <Icon name="documentText" style={{ fontSize: 12 }} />
              <span>{isFa ? 'مشاهده تمرین' : t('View workout')}</span>
            </button>
            <button
              type="button"
              onClick={() => dayOverrideSheet(selectedIso)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-purple-500/20 transition-all cursor-pointer active:scale-95"
            >
              <Icon name="pencil" style={{ fontSize: 10.5 }} />
              <span>{isFa ? 'انتخاب تمرین دیگر' : t('Choose another')}</span>
            </button>
          </div>
        ) : hasSelectedRoutine ? (
          <div className="flex items-center gap-1.5 flex-wrap sm:ms-auto">
            {selectedIso < today && (
              <button
                type="button"
                onClick={() =>
                  logPastWorkoutSheet({
                    iso: selectedIso,
                    routineIds: effectiveRoutineIds(S, selectedIso),
                  })
                }
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
              >
                <Icon name="plusCircle" style={{ fontSize: 12 }} />
                <span>{isFa ? 'ثبت دستی' : t('Log')}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (selectedRoutines[0]?.id && nav) {
                  nav(`/plan/r/${selectedRoutines[0].id}`)
                } else {
                  dayOverrideSheet(selectedIso)
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
            >
              <Icon name="dumbbell" style={{ fontSize: 11 }} />
              <span>{isFa ? 'مشاهده تمرین' : t('View workout')}</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => dayOverrideSheet(selectedIso)}
            className="inline-flex items-center gap-1.5 sm:ms-auto px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 transition-all cursor-pointer shadow-2xs active:scale-95"
          >
            <Icon name="dumbbell" style={{ fontSize: 11 }} />
            <span>{isFa ? 'تنظیم برنامه' : t('Choose workout')}</span>
          </button>
        )}
      </div>

      {/* Substituted Notice Callout */}
      {selectedSubstituted && (
        <div className="mt-2.5 p-2.5 rounded-xl bg-purple-500/10 dark:bg-purple-500/15 border border-purple-500/20 text-xs text-[var(--label-2)] flex items-center justify-between gap-2 text-start">
          <span>
            {isFa
              ? `جایگزین این جلسه را در ${selectedSubstituted.substitutedDateLabel} رفتی و الان پیشنهاد می‌کنم استراحت کنی.`
              : t('You completed this session on {0}. We recommend resting today.', selectedSubstituted.substitutedDateLabel)}
          </span>
          <button
            type="button"
            onClick={() => dayOverrideSheet(selectedIso)}
            className="text-[11px] font-bold text-purple-600 dark:text-purple-300 hover:underline shrink-0 bg-transparent border-0 cursor-pointer p-0"
          >
            {isFa ? 'انتخاب تمرین دیگر' : t('Choose another')}
          </button>
        </div>
      )}
    </div>
  )
}