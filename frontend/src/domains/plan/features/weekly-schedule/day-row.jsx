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

export const dayRow = (d, rs, { S, checkCardio, checkWarmup, expandedDays, handlePointerDown, handlePointerMove, handlePointerUp, isFa, isLongPressRef, nav, routineMuscles, squircleColor, toggleDay }) => {
    const hasWorkout = rs && rs.length > 0
    const primaryRoutine = hasWorkout ? rs[0] : null
    const isCardio = checkCardio(primaryRoutine)
    const isWarmup = checkWarmup(primaryRoutine)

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

    if (!completedWorkout && hasWorkout) {
      const routineIds = new Set(rs.map(r => r.id))
      completedWorkout = allWorkouts.slice().reverse().find(w => {
        if (!w?.d) return false
        const wDay = new Date(w.d + 'T12:00:00').getDay()
        if (wDay !== d) return false
        const wRoutines = Array.isArray(w.routineIds) ? w.routineIds : [w.routineId]
        return wRoutines.some(id => routineIds.has(id))
      }) || null
    }

    const isCompleted = !!completedWorkout
    const color = isCardio ? 'mint' : isWarmup ? 'peach' : (primaryRoutine ? squircleColor(primaryRoutine) : 'slate')

    const glowStyle = isCompleted
      ? 'var(--glow-activity, #dcfce7)'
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

    const cardBorderClass = isCompleted
      ? 'border-emerald-500/40 dark:border-emerald-400/35 ring-1 ring-emerald-500/20 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.12)]'
      : hasWorkout
      ? (isCardio
          ? 'border-emerald-500/35 dark:border-emerald-400/30 ring-1 ring-emerald-500/15 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.08)]'
          : isWarmup
          ? 'border-amber-500/35 dark:border-amber-400/30 ring-1 ring-amber-500/15 shadow-[0_4px_20px_-4px_rgba(245,158,11,0.08)]'
          : 'border-[var(--sep)] shadow-2xs hover:border-[var(--sep-op)]')
      : 'border-[var(--sep)] border-dashed opacity-85 hover:opacity-100 hover:border-blue-500/30'

    // Formatted sub-text according to single vs multiple routines for tests & clarity
    let subText = ''
    if (hasWorkout) {
      if (rs.length === 1) {
        const exLen = primaryRoutine?.ex?.length || 0
        subText = exLen > 0 ? exCount(exLen) : (isFa ? 'هنوز حرکتی اضافه نشده' : t('No exercises yet'))
      } else {
        subText = tn('{0} routine', '{0} routines', rs.length)
      }
    } else {
      subText = t('Rest day') + ' · ' + t('Tap to plan something')
    }

    const muscles = primaryRoutine ? routineMuscles(primaryRoutine) : []

    return (
      <div
        key={d}
        data-day={d}
        className={`plan-day relative overflow-hidden py-3 px-3.5 rounded-2xl sm:rounded-3xl bg-[var(--surface)] border transition-all cursor-pointer flex flex-col gap-2 ${cardBorderClass}`}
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
              className={`card-icon-squircle mini ${hasWorkout ? color : 'slate'} flex-none`}
              style={!hasWorkout ? { background: 'rgba(148, 163, 184, 0.12)', color: 'var(--label-2)', width: 34, height: 34, borderRadius: 11 } : { width: 34, height: 34, borderRadius: 11 }}
            >
              <Icon
                name={hasWorkout ? (isCardio ? 'figureRun' : isWarmup ? 'flame' : glyphOf(primaryRoutine?.emoji)) : 'batteryCharging'}
                style={{ fontSize: 14 }}
              />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-nowrap overflow-hidden">
                <span className="font-black text-[var(--label-1)] text-[12.5px] shrink-0">
                  {t(DAYN[d])}
                </span>

                {hasWorkout && (
                  <span className="tt text-[11px] font-black text-blue-600 dark:text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-lg truncate border border-blue-500/20">
                    {rs.map(r => trRoutineName(r.name)).join(' + ')}
                  </span>
                )}

                {isCompleted && (
                  <span className="inline-flex items-center gap-1 text-[10.5px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-lg border border-emerald-500/25 shrink-0">
                    <Icon name="checkCircle" style={{ fontSize: 10.5 }} />
                    <span>{isFa ? 'تکمیل شد' : t('Completed')}</span>
                  </span>
                )}

                {!hasWorkout && !isCompleted && (
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 bg-slate-500/10 px-2 py-0.5 rounded-lg border border-slate-500/20 shrink-0">
                    {isFa ? 'استراحت' : t('Rest day')}
                  </span>
                )}
              </div>

              <div className="ss text-[11px] font-medium text-[var(--label-2)] mt-0.5 truncate flex items-center gap-1.5">
                {isFa
                  ? (hasWorkout
                      ? (rs.length === 1
                          ? ((primaryRoutine?.ex?.length || 0) > 0
                              ? `${toPersianDigits(primaryRoutine.ex.length)} حرکت برنامه‌ریزی‌شده`
                              : 'هنوز حرکتی اضافه نشده')
                          : `${toPersianDigits(rs.length)} روتین ورزشی`)
                      : 'روز استراحت · برای افزودن تمرین ضربه بزنید')
                  : subText}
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
              className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                expandedDays[d]
                  ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400 rotate-90'
                  : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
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

              {hasWorkout ? (
                <div className="flex flex-col gap-3 pt-2">
                  {rs.map(r => (
                    <div key={r.id} className="flex flex-col gap-1.5">
                      {rs.length > 1 && (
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
