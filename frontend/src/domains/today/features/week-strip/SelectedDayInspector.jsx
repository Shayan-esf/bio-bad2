import { motion, AnimatePresence } from 'framer-motion'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { trRoutineName, fmtVol } from '@shared/lib/i18n/format.js'
import { dayOverrideSheet, exerciseDetailSheet, workoutDetailSheet, logPastWorkoutSheet } from '@app/sheets.jsx'
import { effectiveRoutineIds } from '../../../workout/lib/history/history.js'
import { MUSCLE_NAME } from '../../../exercises/lib/muscles.js'
import { Thumb } from '../../../media/index.js'
import Icon from '@shared/ui/Icon.jsx'

// The selected-day panel under the strip: status badge, plan actions, logged workouts,
// and the routine's exercise accordion.
export default function SelectedDayInspector({
  S,
  nav,
  isFa,
  today,
  selectedIso,
  selectedDateLabel,
  selectedRoutines,
  selectedRoutineExercises,
  totalSelectedSets,
  selectedWorkouts,
  expandedExercises,
  setExpandedExercises,
  isSelectedDone,
  isSelectedFrozen,
  isSelectedOverride,
  hasSelectedRoutine,
}) {
  return (
    <div className="mt-3 p-3.5 rounded-2xl bg-[var(--surface-2)]/70 dark:bg-[var(--surface-2)]/45 border border-[#155dfc]/15 dark:border-blue-400/10 shadow-2xs backdrop-blur-xs">
      <div className="flex items-center justify-between gap-2.5 flex-wrap mb-2.5">
        {/* Day Date & Status Badge */}
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <span className="text-xs font-black text-[var(--label)]">
            {selectedDateLabel}
          </span>

          {isSelectedDone && hasSelectedRoutine ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
              <Icon name="checkCircle" style={{ fontSize: 10 }} />
              <span>{isFa ? 'تمرین طبق برنامه انجام شد' : t('Completed on plan')}</span>
            </span>
          ) : isSelectedDone && !hasSelectedRoutine ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
              <Icon name="sparkles" style={{ fontSize: 10 }} />
              <span>{isFa ? 'تمرین فوق‌العاده (خارج از برنامه)' : t('Bonus workout (Off plan)')}</span>
            </span>
          ) : !isSelectedDone && isSelectedFrozen ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
              <Icon name="snowflake" style={{ fontSize: 10 }} />
              <span>{isFa ? 'پوشش فریز' : t('Freeze day')}</span>
            </span>
          ) : !isSelectedDone && hasSelectedRoutine && selectedIso < today ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/25">
              <Icon name="alertCircle" style={{ fontSize: 10 }} />
              <span>{isFa ? 'جلسه انجام‌نشده (کسری برنامه)' : t('Missed session (Deficit)')}</span>
            </span>
          ) : isSelectedOverride ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
              <Icon name="sliders" style={{ fontSize: 9.5 }} />
              <span>{isFa ? 'برنامه تغییر یافته' : t('Override')}</span>
            </span>
          ) : hasSelectedRoutine ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-[#155dfc]/10 text-[#155dfc] dark:bg-[#155dfc]/20 dark:text-[#38bdf8] border border-[#155dfc]/20">
              <Icon name="dumbbell" style={{ fontSize: 9.5 }} />
              <span>{isFa ? 'برنامه تنظیم‌شده' : t('Scheduled')}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/25">
              <Icon name="batteryCharging" style={{ fontSize: 9.5 }} />
              <span>{isFa ? 'روز استراحت' : t('Rest day')}</span>
            </span>
          )}
        </div>

        {/* Action Button: View Report if workout logged, otherwise Change/Set plan */}
        {selectedWorkouts.length > 0 ? (
          <button
            type="button"
            onClick={() => {
              if (selectedWorkouts.length === 1) {
                workoutDetailSheet(selectedWorkouts[0])
              } else {
                workoutDetailSheet(selectedWorkouts[selectedWorkouts.length - 1])
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 transition-all cursor-pointer shadow-xs shadow-emerald-600/25 active:scale-95 border-0"
            title={isFa ? 'مشاهده گزارش کامل تمرین انجام‌شده' : t('View workout report')}
          >
            <Icon name="documentText" style={{ fontSize: 12 }} />
            <span>{isFa ? 'مشاهده گزارش تمرین' : t('View Report')}</span>
          </button>
        ) : selectedIso < today ? (
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() =>
                logPastWorkoutSheet({
                  iso: selectedIso,
                  routineIds: effectiveRoutineIds(S, selectedIso),
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
              title={isFa ? 'ثبت دستی تمرین برای این روز گذشته' : t('Log past workout')}
            >
              <Icon name="plusCircle" style={{ fontSize: 12 }} />
              <span>{isFa ? 'ثبت دستی' : t('Log')}</span>
            </button>

            <button
              type="button"
              onClick={() => dayOverrideSheet(selectedIso)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold text-[var(--label)] bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 transition-all cursor-pointer shadow-xs active:scale-95"
              title={isFa ? 'تنظیم یا ادیت برنامه این روز' : t('Edit')}
            >
              <Icon name="pencil" style={{ fontSize: 10.5 }} />
              <span>
                {hasSelectedRoutine ? (isFa ? 'تغییر برنامه' : t('Change plan')) : (isFa ? 'تنظیم برنامه' : t('Set plan'))}
              </span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => dayOverrideSheet(selectedIso)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 transition-all cursor-pointer shadow-xs active:scale-95 border-0"
            title={isFa ? 'تنظیم یا تغییر برنامه این روز' : t('Edit')}
          >
            <Icon name="pencil" style={{ fontSize: 11 }} />
            <span>{hasSelectedRoutine ? (isFa ? 'تغییر برنامه' : t('Change')) : (isFa ? 'تنظیم برنامه' : t('Set plan'))}</span>
          </button>
        )}
      </div>

      {/* Past planned-but-missed session: explains the red day. A rest day, a frozen day or a
          day that was trained has nothing to warn about, so no rose panel appears for them. */}
      {selectedIso < today && !isSelectedDone && !isSelectedFrozen && hasSelectedRoutine && (
        <div className="p-3 mb-3 rounded-xl bg-gradient-to-r from-rose-500/[0.12] via-amber-500/[0.08] to-rose-500/[0.04] border border-rose-500/25 flex items-center gap-2.5 text-start">
          <span className="w-8 h-8 rounded-lg bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Icon name="alertCircle" style={{ fontSize: 16 }} />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-black text-[var(--label)] leading-snug">
              {isFa ? 'جلسه این روز انجام نشده است' : t('Scheduled session was not completed')}
            </div>
            <div className="text-[10.5px] text-[var(--label-2)] mt-0.5 leading-relaxed">
              {isFa
                ? 'می‌توانید همین جلسه را دستی ثبت کنید یا برنامه این روز را تغییر دهید.'
                : 'You can log this session manually or change the plan for this day.'}
            </div>
          </div>
        </div>
      )}

      {/* Completed Workout Summary Cards */}
      {selectedWorkouts.length > 0 && (
        <div className="flex flex-col gap-2 mb-2.5">
          {selectedWorkouts.map(w => {
            const durMin = w.end && w.start ? Math.max(1, Math.round((w.end - w.start) / 60000)) : null
            const totalSets = (w.entries || []).reduce(
              (acc, e) => acc + (e.sets?.filter?.(s => s && s.completed !== false && (s.reps > 0 || s.time > 0))?.length || 0),
              0
            )
            return (
              <div
                key={w.id}
                onClick={() => workoutDetailSheet(w)}
                className="p-3 rounded-xl bg-gradient-to-r from-emerald-500/[0.12] via-teal-500/[0.08] to-emerald-500/[0.04] border border-emerald-500/25 flex items-center justify-between gap-2.5 transition-all cursor-pointer hover:bg-emerald-500/15 shadow-2xs group"
                title={isFa ? 'کلیک کنید تا گزارش کامل تمرین باز شود' : t('Click to view full workout report')}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs">
                    <Icon name="checkCircle" style={{ fontSize: 15 }} />
                  </span>
                  <div className="min-w-0 text-start">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-xs font-black text-[var(--label)] m-0 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {w.name || (isFa ? 'تمرین تکمیل‌شده' : t('Completed Workout'))}
                      </h4>
                      {w.prs && w.prs.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-[9.5px] font-black px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300">
                          <Icon name="trophy" style={{ fontSize: 10 }} />
                          <span>{isFa ? `${toPersianDigits(w.prs.length)} رکورد` : `${w.prs.length} PRs`}</span>
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--label-2)] font-semibold mt-0.5">
                      {durMin && (
                        <>
                          <span className="tabular-nums">
                            {isFa ? `${toPersianDigits(durMin)} دقیقه` : `${durMin} min`}
                          </span>
                          <span>·</span>
                        </>
                      )}
                      {totalSets > 0 && (
                        <>
                          <span className="tabular-nums">
                            {isFa ? `${toPersianDigits(totalSets)} ست انجام‌شده` : `${totalSets} sets done`}
                          </span>
                          <span>·</span>
                        </>
                      )}
                      {w.vol > 0 && (
                        <span className="tabular-nums text-emerald-600 dark:text-emerald-400 font-bold">
                          {fmtVol(w.vol, S?.unit || 'kg')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[11px] font-black text-emerald-600 dark:text-emerald-400 group-hover:underline shrink-0">
                  <span>{isFa ? 'گزارش کامل' : t('Full report')}</span>
                  <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Routine Name & Exercise Accordion */}
      {hasSelectedRoutine ? (
        <div className="flex flex-col gap-2">
          {/* Routine Title and Metrics Bar with Accordion Toggle */}
          <div
            onClick={() => setExpandedExercises(v => !v)}
            className="flex items-center justify-between p-2.5 rounded-xl bg-[var(--surface-1)] hover:bg-[var(--surface-3)]/60 border border-black/6 dark:border-white/8 transition-all cursor-pointer select-none group shadow-2xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-lg bg-[#155dfc]/10 dark:bg-[#155dfc]/20 text-[#155dfc] dark:text-[#38bdf8] border border-[#155dfc]/20 flex items-center justify-center shrink-0 shadow-2xs">
                <Icon name="dumbbell" style={{ fontSize: 14 }} />
              </span>
              <div className="min-w-0 text-start">
                <h4 className="text-xs font-black text-[var(--label)] m-0 truncate group-hover:text-[#155dfc] dark:group-hover:text-[#38bdf8] transition-colors">
                  {selectedRoutines.map(r => trRoutineName(r.name)).join(' + ')}
                </h4>
                <div className="flex items-center gap-1.5 text-[10.5px] text-[var(--label-3)] font-semibold mt-0.5">
                  <span className="tabular-nums">
                    {isFa ? `${toPersianDigits(selectedRoutineExercises.length)} حرکت` : `${selectedRoutineExercises.length} exercises`}
                  </span>
                  <span>·</span>
                  <span className="tabular-nums">
                    {isFa ? `${toPersianDigits(totalSelectedSets)} ست هدف` : `${totalSelectedSets} planned sets`}
                  </span>
                </div>
              </div>
            </div>

            {/* Accordion Chevron & Text */}
            <div className="flex items-center gap-1 text-[11px] font-black text-[#155dfc] dark:text-[#38bdf8] group-hover:underline shrink-0">
              <span>{expandedExercises ? (isFa ? 'بستن' : t('Close')) : (isFa ? 'مشاهده حرکات' : t('View details'))}</span>
              <Icon name={expandedExercises ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 12 }} />
            </div>
          </div>

          {/* Expandable Exercise Drawer with Shape/Thumbnails and How-to Screen on Click */}
          <AnimatePresence>
            {expandedExercises && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="p-2.5 rounded-xl bg-[var(--surface-1)]/90 border border-black/6 dark:border-white/6 flex flex-col gap-2 max-h-64 overflow-y-auto no-scrollbar shadow-inner-2xs">
                  {selectedRoutineExercises.map((ex, idx) => (
                    <div
                      key={ex.id || idx}
                      onClick={() => exerciseDetailSheet(ex.def)}
                      className="flex items-center justify-between p-2 rounded-xl bg-[var(--surface-2)]/60 hover:bg-[var(--surface-2)] border border-black/4 dark:border-white/5 text-start gap-2.5 transition-all cursor-pointer group active:scale-[0.99]"
                      title={isFa ? 'مشاهده نحوه اجرای حرکت' : t('View exercise guide')}
                    >
                      {/* Exercise Figure / Thumbnail + Name */}
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-[var(--surface-1)] border border-black/6 dark:border-white/6 [&_.thumb]:w-11 [&_.thumb]:h-11 [&_.thumb]:object-cover group-hover:scale-105 transition-transform shadow-2xs">
                          <Thumb ex={ex.def} />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-black text-[var(--label)] truncate group-hover:text-[#155dfc] dark:group-hover:text-[#38bdf8] transition-colors">
                              {ex.name}
                            </span>
                          </div>
                          {ex.targetMuscle && (
                            <span className="text-[10px] text-[var(--label-3)] font-semibold block truncate mt-0.5">
                              {t(MUSCLE_NAME[ex.targetMuscle] || ex.targetMuscle)}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Sets x Reps badge & Action Chevron */}
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[11px] font-black text-[var(--label)] tabular-nums bg-[var(--surface-1)] px-2.5 py-1 rounded-lg border border-black/5 dark:border-white/5 shadow-2xs">
                          {isFa ? `${toPersianDigits(ex.sets)} ست · ${toPersianDigits(ex.reps)}` : `${ex.sets} sets · ${ex.reps}`}
                        </span>
                        <span className="w-5 h-5 rounded-md flex items-center justify-center text-[var(--label-3)] group-hover:text-[#155dfc] group-hover:-translate-x-0.5 transition-all">
                          <Icon name="chevronLeft" style={{ fontSize: 11 }} />
                        </span>
                      </div>
                    </div>
                  ))}

                  {selectedRoutines[0]?.id && (
                    <div className="pt-2 text-center flex items-center justify-center gap-3.5 flex-wrap">
                      {selectedIso < today && !isSelectedDone && (
                        <button
                          type="button"
                          onClick={() =>
                            logPastWorkoutSheet({
                              iso: selectedIso,
                              routineIds: effectiveRoutineIds(S, selectedIso),
                            })
                          }
                          className="text-[11px] font-black text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1 bg-transparent border-0 cursor-pointer p-0"
                        >
                          <Icon name="plusCircle" style={{ fontSize: 12 }} />
                          <span>{isFa ? 'ثبت دستی همین روتین' : t('Log this routine')}</span>
                        </button>
                      )}
                      {nav && (
                        <button
                          type="button"
                          onClick={() => nav(`/plan/r/${selectedRoutines[0].id}`)}
                          className="text-[11px] font-black text-[#155dfc] dark:text-[#38bdf8] hover:underline inline-flex items-center gap-1 bg-transparent border-0 cursor-pointer p-0"
                        >
                          <Icon name="pencil" style={{ fontSize: 11 }} />
                          <span>{isFa ? 'ویرایش حرکات روتین در بخش برنامه' : t('Edit routine in plan')}</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ) : (
        /* Rest day: a quiet note. The header already carries the day's actions, so repeating
           "log workout" and "set plan" here only made the panel look crowded. */
        <div className="p-3 rounded-xl bg-slate-500/[0.06] dark:bg-slate-500/[0.08] border border-slate-500/15 flex items-center gap-2">
          <span className="w-6 h-6 rounded-lg bg-slate-500/15 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0">
            <Icon name="batteryCharging" style={{ fontSize: 13 }} />
          </span>
          <span className="text-xs text-[var(--label-2)] font-bold min-w-0">
            {isFa ? 'برای این روز برنامه‌ای تنظیم نشده است (روز استراحت و ریکاوری).' : t('No routine scheduled for this day (Rest day).')}
          </span>
        </div>
      )}
    </div>
  )
}
