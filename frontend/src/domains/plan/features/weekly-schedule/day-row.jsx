import { DAYN, exCount, trRoutineName, startOfWeek, weekDayOffset, isoOf, todayISO, SATURDAY, weekStartOf, fmtDate } from '@shared/lib/i18n/format.js'
import { t, tn } from '@shared/lib/i18n/i18n.js'
import { dayAssignSheet, workoutDetailSheet } from '@app/sheets.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { AnimatePresence, motion } from 'framer-motion'
import RoutinePreviewDrawer from '../../components/RoutinePreviewDrawer.jsx'
import { useStore } from '@store/core/useStore.js'
import { setsDone } from '@domains/workout/lib/history/history.js'
import { findRoutineSubstitution, workoutMatchesRoutine } from '@domains/today/features/week-strip/lib/routine-substitution.js'

export const dayRow = (d, rs, { S, checkCardio, checkWarmup, expandedDays, handlePointerDown, handlePointerMove, handlePointerUp, isFa, isLongPressRef, nav, routineMuscles, squircleColor, toggleDay }) => {
    const st = S || useStore.getState?.()?.S
    const ws = isFa && st?.weekStart !== 0 ? SATURDAY : weekStartOf(st)
    const currentWeekStart = startOfWeek(todayISO(), ws)
    const offsetDays = weekDayOffset(d, ws)
    const dayDate = new Date(currentWeekStart)
    dayDate.setDate(currentWeekStart.getDate() + offsetDays)
    const dayIso = isoOf(dayDate)

    const allWorkouts = st?.workouts || []
    const workoutsOnDay = allWorkouts.filter(w => w?.d === dayIso)
    let completedWorkout = workoutsOnDay.length > 0 ? workoutsOnDay[workoutsOnDay.length - 1] : null

    if (!completedWorkout && rs && rs.length > 0) {
      const routineIds = new Set(rs.map(r => r.id))
      completedWorkout = allWorkouts.slice().reverse().find(w => {
        if (!w?.d) return false
        const wDay = new Date(w.d + 'T12:00:00').getDay()
        if (wDay !== d) return false
        const wRoutines = Array.isArray(w.routineIds) ? w.routineIds : [w.routineId]
        return wRoutines.some(id => routineIds.has(id))
      }) || null
    }

    // --- Routine Substitution Detection ---
    // Direction A: This day was scheduled for a routine, but that routine was completed on another day this week
    const substitutionAsTarget = (!completedWorkout && rs && rs.length > 0)
      ? findRoutineSubstitution({ S: st, iso: dayIso, routines: rs, wkStart: currentWeekStart })
      : null

    const substitutedDate = substitutionAsTarget?.substitutedIso
      ? new Date(substitutionAsTarget.substitutedIso + 'T12:00:00')
      : null
    const substitutedDayName = substitutedDate ? t(DAYN[substitutedDate.getDay()]) : ''

    // Direction B: A workout was completed on THIS day that substituted a routine originally planned for another day
    let substitutionAsPerformer = null
    if (completedWorkout) {
      // 1. Check if any other weekday in this week has this workout as its substitution
      for (let i = 0; i < 7; i++) {
        const otherDate = new Date(currentWeekStart)
        otherDate.setDate(currentWeekStart.getDate() + i)
        const otherIso = isoOf(otherDate)
        if (otherIso === dayIso) continue
        const sub = findRoutineSubstitution({ S: st, iso: otherIso, wkStart: currentWeekStart })
        if (sub && sub.substitutedIso === dayIso) {
          const tWd = otherDate.getDay()
          substitutionAsPerformer = {
            ...sub,
            targetWd: tWd,
            targetDayName: t(DAYN[tWd]),
          }
          break
        }
      }

      // 2. Fallback check: If completedWorkout matches a routine planned on another weekday in st.week
      if (!substitutionAsPerformer) {
        const matchedRoutine = (st?.routines || []).find(r => workoutMatchesRoutine(completedWorkout, r))
        if (matchedRoutine && (!rs || !rs.some(r => r.id === matchedRoutine.id))) {
          const originDayKey = Object.keys(st?.week || {}).find(wDay => {
            const ids = [].concat(st.week[wDay] || [])
            return ids.includes(matchedRoutine.id)
          })
          if (originDayKey !== undefined && Number(originDayKey) !== d) {
            const tWd = Number(originDayKey)
            substitutionAsPerformer = {
              routine: matchedRoutine,
              routineName: matchedRoutine.name,
              targetWd: tWd,
              targetDayName: t(DAYN[tWd]),
              workout: completedWorkout,
            }
          }
        }
      }
    }

    // Effective routines to display for this day
    const effectiveRs = (rs && rs.length > 0)
      ? rs
      : (substitutionAsPerformer?.routine ? [substitutionAsPerformer.routine] : [])

    const hasWorkout = effectiveRs && effectiveRs.length > 0
    const primaryRoutine = hasWorkout ? effectiveRs[0] : null
    const isCardio = checkCardio(primaryRoutine)
    const isWarmup = checkWarmup(primaryRoutine)

    const isCompleted = !!completedWorkout
    const isCovered = isCompleted || !!substitutionAsTarget
    const color = isCardio ? 'mint' : isWarmup ? 'peach' : (primaryRoutine ? squircleColor(primaryRoutine) : 'slate')

    const glowStyle = isCovered
      ? (substitutionAsTarget ? 'var(--glow-sleep, #f3e8ff)' : 'var(--glow-activity, #dcfce7)')
      : hasWorkout
      ? (isCardio
          ? 'var(--glow-activity, #dcfce7)'
          : isWarmup
          ? 'var(--glow-energy, #ffedd5)'
          : {
              blue: 'var(--glow-stress, #e0f2fe)',
              peach: 'var(--glow-energy, #ffedd5)',
              mint: 'var(--glow-activity, #dcfce7)',
              purple: 'var(--glow-sleep, #f3e8ff)',
            }[color] || 'var(--glow-sleep, #f3e8ff)')
      : 'var(--glow-sleep, #f3e8ff)'

    const cardBorderClass = isCovered
      ? (substitutionAsTarget
          ? 'border-purple-500/40 dark:border-purple-400/35 ring-1 ring-purple-500/20 shadow-[0_4px_20px_-4px_rgba(168,85,247,0.12)]'
          : 'border-emerald-500/40 dark:border-emerald-400/35 ring-1 ring-emerald-500/20 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.12)]')
      : hasWorkout
      ? (isCardio
          ? 'border-emerald-500/35 dark:border-emerald-400/30 ring-1 ring-emerald-500/15 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.08)]'
          : isWarmup
          ? 'border-amber-500/35 dark:border-amber-400/30 ring-1 ring-amber-500/15 shadow-[0_4px_20px_-4px_rgba(245,158,11,0.08)]'
          : 'border-[var(--sep)] shadow-2xs hover:border-[var(--sep-op)]')
      : 'border-[var(--sep)] border-dashed opacity-85 hover:opacity-100 hover:border-blue-500/30'

    // Formatted sub-text according to substitution, single vs multiple routines
    let subText = ''
    if (substitutionAsTarget) {
      subText = isFa
        ? `${trRoutineName(primaryRoutine?.name || substitutionAsTarget.routineName)} در ${substitutedDayName} انجام شد`
        : t('{0} was completed on {1}', trRoutineName(primaryRoutine?.name || substitutionAsTarget.routineName), substitutedDayName)
    } else if (substitutionAsPerformer) {
      const exLen = primaryRoutine?.ex?.length || 0
      subText = isFa
        ? `انجام‌شده به‌جای برنامه ${substitutionAsPerformer.targetDayName}${exLen > 0 ? ` · ${toPersianDigits(exLen)} حرکت` : ''}`
        : t('Completed instead of {0}', substitutionAsPerformer.targetDayName)
    } else if (hasWorkout) {
      if (effectiveRs.length === 1) {
        const exLen = primaryRoutine?.ex?.length || 0
        subText = exLen > 0 ? exCount(exLen) : (isFa ? 'هنوز حرکتی اضافه نشده' : t('No exercises yet'))
      } else {
        subText = tn('{0} routine', '{0} routines', effectiveRs.length)
      }
    } else {
      subText = t('Rest day') + ' · ' + t('Tap to plan something')
    }

    const muscles = primaryRoutine ? routineMuscles(primaryRoutine) : []

    const iconGradientClass = isCompleted
      ? (substitutionAsPerformer
          ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white shadow-purple-500/20'
          : 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20')
      : substitutionAsTarget
      ? 'bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-purple-500/20'
      : hasWorkout
      ? (isCardio
          ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20'
          : isWarmup
          ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/20'
          : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/20')
      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200/60 dark:border-white/10'

    return (
      <div
        key={d}
        data-day={d}
        className={`plan-day relative overflow-hidden py-3 px-3.5 rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border transition-all cursor-pointer flex flex-col gap-2.5 ${cardBorderClass} hover:shadow-md active:scale-[0.99]`}
        aria-label={DAYN[d]}
        role="button"
        tabIndex={0}
        onTouchStart={e => handlePointerDown(d, toggleDay, e)}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        onTouchCancel={handlePointerUp}
        onMouseDown={e => handlePointerDown(d, toggleDay, e)}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={handlePointerUp}
        onContextMenu={e => {
          if (isLongPressRef.current) e.preventDefault()
        }}
        onClick={e => {
          if (isLongPressRef.current) {
            isLongPressRef.current = false
            return
          }
          dayAssignSheet(d)
        }}
        onKeyDown={e => {
          if (e.target !== e.currentTarget) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            dayAssignSheet(d)
          }
        }}
      >
        {/* Corner Ambient Glow */}
        <div
          className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full blur-2xl opacity-35 dark:opacity-20 transition-opacity"
          style={{ background: glowStyle }}
        />

        {/* Atmospheric Material Gradient Texture */}
        {isCompleted ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.06] via-teal-500/[0.03] to-transparent" />
        ) : hasWorkout && isCardio ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.04] via-teal-500/[0.02] to-transparent" />
        ) : hasWorkout && isWarmup ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/[0.04] via-orange-500/[0.02] to-transparent" />
        ) : !hasWorkout ? (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-500/[0.025] via-slate-500/[0.015] to-transparent" />
        ) : null}

        <div className="relative flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span
              className={`card-icon-squircle mini flex-none w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-xs ring-4 ring-black/[0.03] dark:ring-white/[0.05] ${iconGradientClass}`}
            >
              <Icon
                name={hasWorkout ? (isCardio ? 'figureRun' : isWarmup ? 'flame' : glyphOf(primaryRoutine?.emoji)) : 'batteryCharging'}
                style={{ fontSize: 15 }}
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-nowrap overflow-hidden">
                <span className="font-black text-[var(--label-1)] text-[13px] sm:text-[14px] shrink-0">
                  {t(DAYN[d])}
                </span>

                {hasWorkout && (
                  <span className="tt min-w-0 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 dark:bg-blue-400/15 px-2 sm:px-2.5 py-0.5 rounded-lg truncate border border-blue-500/20 shadow-2xs">
                    {effectiveRs.map(r => trRoutineName(r.name)).join(' + ')}
                  </span>
                )}

                {substitutionAsPerformer && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-purple-700 dark:text-purple-300 bg-purple-500/15 px-1.5 sm:px-2 py-0.5 rounded-lg border border-purple-500/25 shrink-0">
                    <Icon name="sparkles" style={{ fontSize: 9.5 }} />
                    <span className="hidden sm:inline">{isFa ? `جایگزین ${substitutionAsPerformer.targetDayName}` : t('Replaced {0}', substitutionAsPerformer.targetDayName)}</span>
                  </span>
                )}

                {/* {substitutionAsTarget && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-black text-purple-700 dark:text-purple-300 bg-purple-500/15 px-2 py-0.5 rounded-lg border border-purple-500/25 shrink-0">
                    <Icon name="sparkles" style={{ fontSize: 9.5 }} />
                    <span>{isFa ? `انجام‌شده در ${substitutedDayName}` : t('Done on {0}', substitutedDayName)}</span>
                  </span>
                )} */}

                {isCompleted && (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-1.5 sm:px-2 py-0.5 rounded-lg border border-emerald-500/25 shrink-0">
                    <Icon name="checkCircle" style={{ fontSize: 10.5 }} />
                    <span className="hidden sm:inline">{isFa ? 'تکمیل شد' : t('Completed')}</span>
                  </span>
                )}

                {!isCompleted && substitutionAsTarget && (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-purple-700 dark:text-purple-300 bg-purple-500/15 px-1.5 sm:px-2 py-0.5 rounded-lg border border-purple-500/25 shrink-0">
                    <Icon name="checkCircle" style={{ fontSize: 10.5 }} />
                    <span className="hidden sm:inline">{isFa ? 'جلسه جایگزین' : t('Substituted')}</span>
                  </span>
                )}

                {!hasWorkout && !isCovered && (
                  <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 bg-slate-500/10 px-2 py-0.5 rounded-lg border border-slate-500/20 shrink-0">
                    {isFa ? 'استراحت' : t('Rest day')}
                  </span>
                )}
              </div>

              <div className="ss text-[11.5px] font-medium text-[var(--label-2)] mt-0.5 truncate flex items-center gap-1.5">
                {subText}
                {hasWorkout && isCardio && (
                  <>
                    <span className="opacity-40">•</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[10.5px]">هوازی</span>
                  </>
                )}
                {hasWorkout && isWarmup && (
                  <>
                    <span className="opacity-40">•</span>
                    <span className="text-amber-600 dark:text-amber-400 font-semibold text-[10.5px]">گرم کردن</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center flex-none text-[var(--label-3)]">
            <span
              className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                expandedDays[d]
                  ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400 rotate-90'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)] hover:text-[var(--label-1)]'
              }`}
              onClick={e => {
                e.stopPropagation()
                toggleDay(d)
              }}
              title={isFa ? 'نمایش/بستن جزئیات حرکات' : 'Toggle exercise preview'}
            >
              <Icon name="chevronRight" style={{ fontSize: 12 }} />
            </span>
          </div>
        </div>

        {/* Bottom Muscle Tags: Only show when not empty and in desktop or when relevant */}
        {hasWorkout && muscles.length > 0 && !isCardio && !isWarmup && (
          <div className="hidden sm:flex items-center gap-1.5 flex-wrap pt-1 border-t border-[var(--sep)]">
            {muscles.map(m => (
              <span
                key={m}
                className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]"
              >
                {t(m)}
              </span>
            ))}
          </div>
        )}

        {/* Expanded Exercise Details / Drawer */}
        <AnimatePresence>
          {expandedDays[d] && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              className="overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Completed Workout Confirmation Banner & Report Links */}
              {isCompleted && completedWorkout && (
                <div className="p-3.5 mt-1.5 mb-2 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-500/5 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
                      <Icon name="checkCircle" style={{ fontSize: 18 }} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                          {isFa ? 'تمرین این روز با موفقیت تکمیل شد' : t('Workout completed!')}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-full text-[9.5px] font-black bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          <Icon name="check" style={{ fontSize: 9 }} />
                          <span>{isFa ? 'تأیید شد' : t('Done')}</span>
                        </span>
                      </div>
                      <div className="text-[10.5px] font-medium text-[var(--label-2)] mt-0.5 truncate flex items-center gap-1.5 flex-wrap">
                        {completedWorkout.d && (
                          <span>
                            {isFa ? `ثبت‌شده در ${fmtDate(completedWorkout.d, true)}` : fmtDate(completedWorkout.d, true)}
                          </span>
                        )}
                        {setsDone(completedWorkout) > 0 && (
                          <>
                            <span className="opacity-40">•</span>
                            <span>{isFa ? `${toPersianDigits(setsDone(completedWorkout))} ست انجام‌شده` : `${setsDone(completedWorkout)} sets`}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        if (typeof workoutDetailSheet === 'function') {
                          workoutDetailSheet(completedWorkout)
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 active:scale-95 transition-all flex items-center gap-1 cursor-pointer border border-emerald-500/25 shadow-2xs"
                      title={isFa ? 'مشاهده و خروجی گزارش جلسه تمرین' : t('View and export session report')}
                    >
                      <Icon name="documentText" style={{ fontSize: 12 }} />
                      <span>{isFa ? 'گزارش و خروجی' : t('Export Report')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        if (typeof nav === 'function') {
                          nav('/history')
                        } else {
                          window.location.hash = '#/history'
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-black text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 transition-all flex items-center gap-1 cursor-pointer border-0 shadow-2xs"
                      title={isFa ? 'رفتن به صفحه تاریخچه و گزارش‌ها' : t('Go to history page')}
                    >
                      <Icon name="arrowUpRight" style={{ fontSize: 12 }} />
                      <span>{isFa ? 'صفحه تاریخچه' : t('History')}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Substituted on Another Day Banner */}
              {!isCompleted && substitutionAsTarget && (
                <div className="p-3.5 mt-1.5 mb-2 rounded-2xl bg-gradient-to-r from-purple-500/10 via-indigo-500/10 to-purple-500/5 border border-purple-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center shadow-xs shrink-0">
                      <Icon name="sparkles" style={{ fontSize: 18 }} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-black text-purple-700 dark:text-purple-300">
                          {isFa ? `این جلسه در ${substitutedDayName} انجام شده است` : t('This session was completed on {0}', substitutedDayName)}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.2 rounded-full text-[9.5px] font-black bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30">
                          <Icon name="check" style={{ fontSize: 9 }} />
                          <span>{isFa ? 'جلسه جایگزین' : t('Substituted')}</span>
                        </span>
                      </div>
                      <div className="text-[10.5px] font-medium text-[var(--label-2)] mt-0.5 truncate flex items-center gap-1.5 flex-wrap">
                        {substitutionAsTarget.workout?.d && (
                          <span>
                            {isFa ? `ثبت‌شده در ${fmtDate(substitutionAsTarget.workout.d, true)}` : fmtDate(substitutionAsTarget.workout.d, true)}
                          </span>
                        )}
                        {substitutionAsTarget.workout && setsDone(substitutionAsTarget.workout) > 0 && (
                          <>
                            <span className="opacity-40">•</span>
                            <span>{isFa ? `${toPersianDigits(setsDone(substitutionAsTarget.workout))} ست انجام‌شده` : `${setsDone(substitutionAsTarget.workout)} sets`}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={e => {
                        e.stopPropagation()
                        if (typeof workoutDetailSheet === 'function' && substitutionAsTarget.workout) {
                          workoutDetailSheet(substitutionAsTarget.workout)
                        }
                      }}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-black text-purple-700 dark:text-purple-300 bg-purple-500/15 hover:bg-purple-500/25 active:scale-95 transition-all flex items-center gap-1 cursor-pointer border border-purple-500/25 shadow-2xs"
                      title={isFa ? 'مشاهده تمرین جایگزین' : t('View substituted workout')}
                    >
                      <Icon name="documentText" style={{ fontSize: 12 }} />
                      <span>{isFa ? 'مشاهده تمرین' : t('View workout')}</span>
                    </button>
                  </div>
                </div>
              )}

              {hasWorkout ? (
                <div className="flex flex-col gap-3 pt-2">
                  {effectiveRs.map(r => (
                    <div key={r.id} className="flex flex-col gap-1.5">
                      {effectiveRs.length > 1 && (
                        <div className="flex items-center gap-2 pt-1 text-xs font-black text-blue-600 dark:text-blue-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                          <span>{trRoutineName(r.name)}</span>
                        </div>
                      )}
                      <RoutinePreviewDrawer routine={r} nav={nav} />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 mt-1 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center text-xs text-[var(--label-2)]">
                  {isFa ? 'این روز به عنوان استراحت و ریکاوری ثبت شده است.' : t('Rest day. No routines planned.')}
                  <span
                    className="mt-2 text-xs font-bold text-blue-600 block mx-auto underline cursor-pointer"
                    onClick={() => dayAssignSheet(d)}
                  >
                    {isFa ? '+ برنامه‌ریزی تمرین برای این روز' : t('+ Plan a routine')}
                  </span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }
