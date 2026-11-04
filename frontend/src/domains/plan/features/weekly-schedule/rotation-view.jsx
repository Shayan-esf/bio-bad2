import { AnimatePresence, motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { MUSCLE_NAME } from '../../../exercises/lib/muscles.js'
import RoutinePreviewDrawer from '../../components/RoutinePreviewDrawer.jsx'
import SwipeRow from '@shared/ui/SwipeRow.jsx'
import { dayRow } from './day-row.jsx'
import { exCount, fmtDate, trRoutineName } from '@shared/lib/i18n/format.js'
import { glyphOf } from '@app/lib/glyphs.js'
import { startFlow, workoutDetailSheet } from '@app/sheets.jsx'
import { startNewPass, startPass } from '../../../workout/lib/rotation.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { setsDone } from '@domains/workout/lib/history/history.js'

export function renderNextUp({ isFa, nextRoutine }) {
  return (
    <div className="relative overflow-hidden p-4 rounded-3xl bg-[var(--surface)] border border-amber-500/40 ring-1 ring-amber-500/20 shadow-[0_4px_24px_-4px_rgba(245,158,11,0.12)] flex items-center justify-between gap-3">
                  <div
                    className="pointer-events-none absolute -top-10 -right-10 w-44 h-44 rounded-full blur-2xl opacity-40 dark:opacity-25"
                    style={{ background: 'var(--glow-energy, #ffedd5)' }}
                  />

                  <div className="flex items-center gap-3 min-w-0 relative">
                    <span className="card-icon-squircle peach flex-none" style={{ width: 42, height: 42, borderRadius: 14 }}>
                      <Icon name={glyphOf(nextRoutine.emoji)} style={{ fontSize: 17 }} />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping flex-none" />
                        <span className="font-black text-sm text-[var(--label-1)] truncate">
                          {trRoutineName(nextRoutine.name)}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex-none">
                          {isFa ? 'نوبت بعدی' : 'Next Up'}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-[var(--label-2)] mt-0.5 truncate">
                        {isFa
                          ? ((nextRoutine.ex?.length || 0) > 0
                              ? `${toPersianDigits(nextRoutine.ex.length)} حرکت برنامه‌ریزی‌شده`
                              : 'هنوز حرکتی اضافه نشده')
                          : ((nextRoutine.ex?.length || 0) > 0 ? exCount(nextRoutine.ex.length) : t('No exercises yet'))}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="relative inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black text-white bg-blue-600 hover:bg-blue-700 active:scale-95 transition-all shadow-xs cursor-pointer border-0 flex-none"
                    onClick={() => startFlow([nextRoutine.id])}
                  >
                    <Icon name="play" style={{ fontSize: 12 }} />
                    <span>{isFa ? 'شروع تمرین' : t('Start')}</span>
                  </button>
                </div>
  )
}

export function renderLoopRows({ S, addToSeq, checkCardio, checkWarmup, editing, expandedRotation, handlePointerDown, handlePointerMove, handlePointerUp, isFa, isLongPressRef, loopReorder, nav, qv, routineMuscles, routinesById, seq, squircleColor, swipe, takeOut, toggleRotation }) {
  return (
    seq.length > 0 ? (
                <div className="flex flex-col gap-2.5" ref={loopReorder.listRef}>
                  {seq.map((id, i) => {
                    const r = routinesById[id]
                    const item = qv?.items[i]
                    const isNext = item?.state === 'next'
                    const isDone = item?.state === 'done'
                    const completedWorkout = isDone
                      ? (S?.workouts || []).slice().reverse().find(w => (Array.isArray(w.routineIds) ? w.routineIds : [w.routineId]).includes(id))
                      : null
                    const isCardio = checkCardio(r)
                    const isWarmup = checkWarmup(r)
                    const color = isCardio ? 'mint' : isWarmup ? 'peach' : squircleColor(r)
                    const muscles = r ? routineMuscles(r) : []

                    const glowStyle = isNext
                      ? 'var(--glow-energy, #ffedd5)'
                      : isDone
                      ? 'var(--glow-activity, #dcfce7)'
                      : isCardio
                      ? 'var(--glow-activity, #dcfce7)'
                      : isWarmup
                      ? 'var(--glow-energy, #ffedd5)'
                      : {
                          blue: 'var(--glow-stress, #e0f2fe)',
                          peach: 'var(--glow-energy, #ffedd5)',
                          mint: 'var(--glow-activity, #dcfce7)',
                          purple: 'var(--glow-sleep, #f3e8ff)',
                        }[color] || 'var(--glow-sleep, #f3e8ff)'

                    const iconGradientClass = isDone
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20'
                      : isNext
                      ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/20'
                      : isCardio
                      ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/20'
                      : isWarmup
                      ? 'bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-500/20'
                      : 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-blue-500/20'

                    const cardBorderClass = isNext
                      ? 'border-amber-500/40 dark:border-amber-400/35 ring-1 ring-amber-500/20 shadow-[0_4px_24px_-4px_rgba(245,158,11,0.12)]'
                      : isDone
                      ? 'border-emerald-500/30 dark:border-emerald-400/25 ring-1 ring-emerald-500/15'
                      : 'border-black/[0.07] dark:border-white/[0.08] shadow-2xs hover:shadow-md hover:border-blue-500/30'

                    const reorderProps = { 'data-reorder-row': '', style: loopReorder.rowStyle(i) }
                    const row = (
                      <div
                        {...(swipe ? {} : { key: id, ...reorderProps })}
                        className={`rotation-row relative overflow-hidden py-3 px-3.5 rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border transition-all flex flex-col gap-2.5 ${cardBorderClass} hover:shadow-md active:scale-[0.99] ${!editing ? 'cursor-pointer' : ''}`}
                        onTouchStart={e => !editing && handlePointerDown(id, toggleRotation, e)}
                        onTouchMove={handlePointerMove}
                        onTouchEnd={handlePointerUp}
                        onTouchCancel={handlePointerUp}
                        onMouseDown={e => !editing && handlePointerDown(id, toggleRotation, e)}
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
                          if (!editing) toggleRotation(id)
                        }}
                      >
                        {/* Corner Ambient Glow */}
                        <div
                          className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full blur-xl opacity-35 dark:opacity-20 transition-opacity"
                          style={{ background: glowStyle }}
                        />

                        {/* Gradient Accents */}
                        {isNext && (
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/[0.04] via-orange-500/[0.02] to-transparent" />
                        )}
                        {isDone && (
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.04] via-teal-500/[0.02] to-transparent" />
                        )}
                        {!isNext && !isDone && isCardio && (
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-500/[0.03] via-teal-500/[0.015] to-transparent" />
                        )}
                        {!isNext && !isDone && isWarmup && (
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/[0.03] via-orange-500/[0.015] to-transparent" />
                        )}

                        <div className="relative flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0 flex-1">
                            {editing && (
                              <button
                                type="button"
                                className="plan-minus w-6.5 h-6.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 flex items-center justify-center flex-none transition-colors border-0 cursor-pointer"
                                aria-label={t('Remove {0}', r?.name ?? id)}
                                onClick={() => takeOut(id)}
                              >
                                <Icon name="minus" style={{ fontSize: 13 }} />
                              </button>
                            )}

                            {/* Step Number with .plan-order and .next for test contract */}
                            <div
                              className={`plan-order ${isNext ? 'next' : ''} w-6 h-6 rounded-full flex items-center justify-center text-[10.5px] font-black flex-none shadow-2xs ${
                                isDone
                                  ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                                  : isNext
                                  ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-500/30'
                                  : 'bg-[var(--surface-3)] text-[var(--label-2)] border border-[var(--sep)]'
                              }`}
                            >
                              {isDone ? <Icon name="check" style={{ fontSize: 11 }} /> : (isFa ? toPersianDigits(i + 1) : i + 1)}
                            </div>

                            <span
                              className={`card-icon-squircle mini flex-none w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl flex items-center justify-center shrink-0 shadow-xs ring-4 ring-black/[0.03] dark:ring-white/[0.05] ${iconGradientClass}`}
                            >
                              <Icon
                                name={isCardio ? 'figureRun' : isWarmup ? 'flame' : glyphOf(r?.emoji)}
                                style={{ fontSize: 14 }}
                              />
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="tt font-black text-[var(--label-1)] text-xs truncate">
                                  {r ? trRoutineName(r.name) : id}
                                </span>

                                {isCardio && (
                                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9.5px] font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 flex-none">
                                    <Icon name="figureRun" style={{ fontSize: 9 }} />
                                    <span>{isFa ? 'هوازی' : 'Cardio'}</span>
                                  </span>
                                )}

                                {isWarmup && (
                                  <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[9.5px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex-none">
                                    <Icon name="flame" style={{ fontSize: 9 }} />
                                    <span>{isFa ? 'گرم کردن' : 'Warm-up'}</span>
                                  </span>
                                )}
                              </div>

                              {/* State text with .ss for test contract */}
                              <div className="ss text-[11px] font-semibold text-[var(--label-2)] mt-0.5 truncate">
                                {isFa
                                  ? (item?.state === 'next'
                                      ? 'نوبت بعدی تمرین'
                                      : item?.state === 'done'
                                      ? 'انجام شده در این دور'
                                      : 'در نوبت‌های بعدی')
                                  : (item?.state === 'next'
                                      ? 'Up next'
                                      : item?.state === 'done'
                                      ? 'Done'
                                      : 'Later')}
                              </div>
                            </div>
                          </div>

                          {/* Right side: Status Badge, Preview toggle & Drag handle */}
                          <div className="flex items-center gap-2 flex-none">
                            {isNext && !editing && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex-none">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping flex-none" />
                                <span>{isFa ? 'نوبت بعدی' : 'Next Up'}</span>
                              </span>
                            )}

                            {!editing && (
                              <span
                                className={`w-6.5 h-6.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                                  expandedRotation[id]
                                    ? 'bg-blue-500/20 text-blue-600 dark:text-blue-400 rotate-90'
                                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                                }`}
                                onClick={e => {
                                  e.stopPropagation()
                                  toggleRotation(id)
                                }}
                                title={isFa ? 'نمایش/بستن جزئیات حرکات' : 'Toggle preview'}
                              >
                                <Icon name="chevronRight" style={{ fontSize: 12 }} />
                              </span>
                            )}

                            {editing && seq.length > 1 ? (
                              <button
                                type="button"
                                className="p-1.5 text-[var(--label-2)] hover:text-[var(--label-1)] cursor-grab active:cursor-grabbing border-0 bg-transparent flex-none"
                                aria-label={t('Move {0}', r?.name ?? id)}
                                data-reorder-handle
                                {...loopReorder.handle(i)}
                              >
                                <Icon name="chevronsUpDown" style={{ fontSize: 16 }} />
                              </button>
                            ) : null}
                          </div>
                        </div>

                        {/* Bottom row: Muscle tags and exercise count */}
                        {r && (muscles.length > 0 || (r.ex || []).length > 0) && (
                          <div className="relative flex items-center justify-between gap-2 pt-1 border-t border-[var(--sep)]">
                            <div className="flex items-center gap-1 flex-wrap">
                              {muscles.slice(0, 3).map(m => (
                                <span
                                  key={m}
                                  className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]"
                                >
                                  {t(MUSCLE_NAME[m])}
                                </span>
                              ))}
                            </div>
                            <span className="text-[10.5px] font-semibold text-[var(--label-2)] flex-none">
                              {isFa ? `${toPersianDigits(r.ex?.length || 0)} حرکت` : exCount(r.ex?.length || 0)}
                            </span>
                          </div>
                        )}

                        {/* Expanded Routine Exercises Drawer */}
                        <AnimatePresence>
                          {expandedRotation[id] && r && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
                              className="overflow-hidden"
                              onClick={e => e.stopPropagation()}
                            >
                              {isDone && completedWorkout && (
                                <div className="p-3.5 mt-1.5 mb-2 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-500/5 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
                                      <Icon name="checkCircle" style={{ fontSize: 18 }} />
                                    </div>
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="text-xs font-black text-emerald-700 dark:text-emerald-300">
                                          {isFa ? 'روتین با موفقیت تکمیل شد' : t('Workout completed!')}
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
                              <RoutinePreviewDrawer routine={r} nav={nav} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )

                    return swipe ? (
                      <SwipeRow
                        key={id}
                        {...reorderProps}
                        deleteLabel={isFa ? 'حذف از چرخه' : t('Remove')}
                        deleteIcon="minus"
                        onDelete={() => takeOut(id)}
                      >
                        {row}
                      </SwipeRow>
                    ) : row
                  })}
                </div>
              ) : (
                /* Luxury Ever Health Spotlight Card for Empty Rotation */
                <div className="relative overflow-hidden p-6 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col items-center text-center gap-3">
                  <div
                    className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 rounded-full blur-2xl opacity-40 dark:opacity-20"
                    style={{ background: 'var(--glow-stress, #e0f2fe)' }}
                  />

                  <div className="flex items-center gap-2 relative">
                    <span className="card-icon-squircle blue flex-none" style={{ width: 36, height: 36, borderRadius: 12 }}>
                      <Icon name="repeat" style={{ fontSize: 17 }} />
                    </span>
                    <div className="text-xs font-bold text-[var(--label-2)]">
                      {t('No rotation yet.')}
                    </div>
                  </div>

                  <div className="text-sm font-black text-[var(--label-1)] relative">
                    {isFa ? 'الگوی چرخشی (Rotation) چیست؟' : 'What is a workout rotation?'}
                  </div>

                  <div className="text-xs text-[var(--label-2)] max-w-sm leading-relaxed relative">
                    {isFa
                      ? 'روشی منعطف برای اجرای پیوسته روتین‌ها بدون وابستگی به تقویم؛ نوبت تمرین بعدی با تغییر روز از بین نمی‌رود.'
                      : t('A flexible way to train without fixed weekdays. Routines follow a continuous order: miss a day, and your next routine simply waits for your next workout.')}
                  </div>

                  <button
                    type="button"
                    className="mt-1 relative inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-[var(--on-primary)] bg-[var(--primary-action)] hover:opacity-90 active:scale-95 transition-all shadow-xs cursor-pointer border-0"
                    aria-label="Add routine to the rotation"
                    onClick={addToSeq}
                  >
                    <Icon name="plus" style={{ fontSize: 13 }} />
                    <span>{isFa ? 'افزودن اولین روتین به چرخه' : 'Add to the rotation'}</span>
                  </button>
                </div>
              )
  )
}

export function renderRotationButtons({ adopt, external, isFa, liveQ, recovery, seq, update }) {
  return (
    <div className="flex items-center gap-2 flex-wrap pt-0.5">
                {external && (
                  <button
                    type="button"
                    className="inline-flex min-h-8 items-center gap-1.5 px-3 rounded-xl text-xs font-bold text-blue-600 bg-blue-500/10 hover:bg-blue-500/20 transition-colors border-0 cursor-pointer"
                    onClick={adopt}
                  >
                    {t('Use this rotation')}
                  </button>
                )}

                {!!liveQ && !external && (
                  <button
                    type="button"
                    className="inline-flex min-h-8 items-center gap-1.5 px-3 rounded-xl text-xs font-bold text-[var(--label-2)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)] transition-colors border border-[var(--sep)] cursor-pointer"
                    onClick={() => update(s => startNewPass(s))}
                  >
                    <Icon name="reset" style={{ fontSize: 12 }} />
                    <span>{isFa ? 'شروع مجدد چرخه از ابتدا' : t('Start the loop over')}</span>
                  </button>
                )}

                {!liveQ && !recovery && seq.length > 0 && (
                  <button
                    type="button"
                    className="inline-flex min-h-8 items-center gap-1.5 px-3.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors border-0 cursor-pointer shadow-2xs"
                    onClick={() => update(s => startPass(s))}
                  >
                    <Icon name="play" style={{ fontSize: 12 }} />
                    <span>{isFa ? 'فعال‌سازی و شروع چرخه' : t('Start the loop')}</span>
                  </button>
                )}
              </div>
  )
}

export function renderLoopHint({ qv }) {
  return (
    <div className="sect-f text-xs text-[var(--label-2)] px-1 leading-relaxed">
                  {qv?.waiting && `${t('Next round starts {0}.', fmtDate(qv.startsOn, true))} `}
                  {t('Trained out of order? Just pick another routine on Home.')}
                </div>
  )
}

export function renderFixedDays({ dayRow, extraRoutines, isFa, plannedDays, dayRowScope }) {
  return (
    <div className="flex flex-col gap-2 pt-2 border-t border-[var(--sep)]">
                  <h4 className="sec text-xs font-extrabold text-[var(--label-1)] m-0">{isFa ? 'همچنین در روزهای مشخص هفتگی' : 'Also on fixed days'}</h4>
                  <div className="flex flex-col gap-2">
                    {plannedDays.map(d => dayRow(d, extraRoutines(d), dayRowScope))}
                  </div>
                </div>
  )
}
