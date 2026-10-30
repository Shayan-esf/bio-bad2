import Icon from '@shared/ui/Icon.jsx'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { Thumb } from '@domains/media/components/Media.jsx'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { exerciseNameFor, exerciseNameClass, t } from '@shared/lib/i18n/i18n.js'
import { findExerciseInText, getSmartExerciseSwaps, getPersonalizedExerciseStats } from '@domains/assistant/lib/assistant-exercise-matcher.js'
import { resolveExerciseFromCatalogue } from '@domains/assistant/lib/assistant-engine.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { uid, todayISO } from '@shared/lib/i18n/format.js'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'

export function AssistantExerciseCard({ item, isFa }) {
  const ex = item?.ex || resolveExerciseFromCatalogue(item?.id || item?.name) || findExerciseInText(item?.name || item?.id)
  if (!ex) return null

  const nav = useNavigate()
  const toast = useUI(s => s.toast)
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const [showSwaps, setShowSwaps] = useState(false)
  const [swaps, setSwaps] = useState([])
  const [added, setAdded] = useState(false)

  const name = exerciseNameFor(ex) || ex.n || item.name
  const muscleKey = ex.tg || ex.bp
  const muscleName = t(MUSCLE_NAME[muscleKey] || muscleKey)
  const equipment = t(ex.eq)

  const stats = getPersonalizedExerciseStats(S, ex.id)
  const formatDigits = (val) => (isFa ? toPersianDigits(val) : String(val ?? ''))

  const handleToggleSwaps = (e) => {
    e.stopPropagation()
    if (!showSwaps && swaps.length === 0) {
      setSwaps(getSmartExerciseSwaps(ex, 2))
    }
    setShowSwaps(prev => !prev)
  }

  const handleAddToWorkout = (e) => {
    e.stopPropagation()
    const targetW = stats?.targetWeight || 0
    const newEntry = {
      id: ex.id,
      target: { sets: 3, reps: 10, weight: targetW },
      sets: [
        { w: targetW, r: 10, done: false },
        { w: targetW, r: 10, done: false },
        { w: targetW, r: 10, done: false }
      ]
    }

    if (S?.active) {
      update(s => {
        if (s.active) {
          s.active.entries = s.active.entries || []
          s.active.entries.push(newEntry)
        }
      })
      setAdded(true)
      toast(isFa ? `«${name}» به تمرین امروز اضافه شد` : `Added ${name} to session`, {
        action: isFa ? 'مشاهده تمرین' : 'View session',
        onAction: () => nav('/workout')
      })
    } else {
      update(s => {
        s.active = {
          id: uid(),
          d: todayISO(),
          start: Date.now(),
          routineIds: [],
          name: isFa ? 'تمرین دستیار هوشمند' : 'AI Assistant Workout',
          bw: null,
          cur: 0,
          entries: [newEntry],
          workoutView: s.workoutView || 'cards'
        }
      })
      setAdded(true)
      toast(isFa ? `تمرین جدید با «${name}» آغاز شد` : `Started session with ${name}`, {
        action: isFa ? 'ورود' : 'Open',
        onAction: () => nav('/workout')
      })
      nav('/workout')
    }
  }

  const handlePairSuperset = (e) => {
    e.stopPropagation()
    if (!S?.active) return
    const targetW = stats?.targetWeight || 0
    const newEntry = {
      id: ex.id,
      target: { sets: 3, reps: 10, weight: targetW },
      sets: [
        { w: targetW, r: 10, done: false },
        { w: targetW, r: 10, done: false },
        { w: targetW, r: 10, done: false }
      ],
      superset: 'A2'
    }

    update(s => {
      if (s.active && s.active.entries) {
        const curIdx = s.active.cur != null && s.active.cur >= 0 && s.active.cur < s.active.entries.length
          ? s.active.cur
          : s.active.entries.length - 1
        const targetEntry = s.active.entries[curIdx]
        if (targetEntry && !targetEntry.superset) {
          targetEntry.superset = 'A1'
        }
        s.active.entries.splice(curIdx + 1, 0, newEntry)
      }
    })
    setAdded(true)
    toast(isFa ? `«${name}» به عنوان سوپرست (A2) متصل شد` : `Paired ${name} as superset`, {
      action: isFa ? 'مشاهده در تمرین' : 'View in Workout',
      onAction: () => nav('/workout')
    })
  }

  return (
    <div
      dir={isFa ? 'rtl' : 'ltr'}
      className="w-full flex flex-col rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-white/95 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-[#171827]/90 border border-blue-200/80 dark:border-blue-900/60 shadow-2xs hover:border-blue-400 dark:hover:border-blue-600 transition-all overflow-hidden text-start"
    >
      {/* Main Clickable Header: opens exercise detail sheet */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => exerciseDetailSheet(ex)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            exerciseDetailSheet(ex)
          }
        }}
        className="w-full flex items-center justify-between gap-3 p-3 cursor-pointer group active:scale-[0.99] transition-transform select-none"
        aria-label={isFa ? `مشاهده جزئیات، ویدیو و سوابق حرکت ${name}` : `View details for ${name}`}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Animated Thumbnail */}
          <div className="flex-shrink-0 w-12 h-12 rounded-xl overflow-hidden bg-white dark:bg-black/50 border border-blue-200/80 dark:border-white/10 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
            <Thumb ex={ex} />
          </div>

          {/* Text info */}
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className={`text-[13px] font-black text-blue-950 dark:text-blue-100 truncate ${exerciseNameClass(ex)}`}>
                {name}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] mt-0.5 capitalize">
              {muscleName && (
                <span className="font-extrabold text-blue-700 dark:text-blue-300">
                  {muscleName}
                </span>
              )}
              {muscleName && equipment && <span>•</span>}
              {equipment && <span>{equipment}</span>}
            </div>

            {/* AI Note / Prescription badge if provided */}
            {item.note && (
              <div className="mt-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-100/80 dark:bg-indigo-950/80 px-2 py-0.5 rounded-md inline-block w-fit line-clamp-1">
                {item.note}
              </div>
            )}
          </div>
        </div>

        {/* Trailing View details button */}
        <div className="flex-shrink-0 flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-blue-600/10 dark:bg-blue-400/10 text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-2xs text-[11px] font-bold">
          <span className="hidden sm:inline">{isFa ? 'ویدیو' : 'View'}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 13 }} />
        </div>
      </div>

      {/* Personalized Overload & 1RM Metric Bar */}
      <div className="px-3 pb-2 pt-0.5 flex items-center justify-between gap-2 border-t border-blue-100/60 dark:border-white/[0.04]">
        {stats?.hasHistory ? (
          <div className="flex items-center gap-2 flex-wrap text-[10.5px]">
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-extrabold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-200/60 dark:border-emerald-800/40">
              <Icon name="bolt" style={{ fontSize: 10 }} />
              <span>{isFa ? `پیشنهاد امروز: ${formatDigits(stats.targetWeight)}kg` : `Target: ${stats.targetWeight}kg`}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-300 font-bold bg-blue-100/70 dark:bg-blue-950/70 px-2 py-0.5 rounded-md">
              <span>{isFa ? `تخمین 1RM: ${formatDigits(stats.est1RM)}kg` : `Est 1RM: ${stats.est1RM}kg`}</span>
            </span>
          </div>
        ) : (
          <span className="text-[10.5px] text-[var(--label-3)] font-medium">
            {isFa ? 'بدون سابقه قبلی • شروع با وزنه سبک' : 'No history yet • Start light'}
          </span>
        )}

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-1.5">
          {/* Quick Swap Trigger */}
          <button
            type="button"
            onClick={handleToggleSwaps}
            className={`px-2 py-1 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
              showSwaps
                ? 'bg-amber-500 text-white shadow-xs'
                : 'bg-black/[0.04] dark:bg-white/[0.06] text-[var(--label-2)] hover:text-amber-600 dark:hover:text-amber-400'
            }`}
            title={isFa ? 'تعویض حرکت در صورت اشغال بودن دستگاه' : 'Swap exercise'}
          >
            <Icon name="swap" style={{ fontSize: 11 }} />
            <span>{isFa ? 'تعویض' : 'Swap'}</span>
          </button>

          {/* Pair as Superset Button if active workout exists */}
          {S?.active && (S.active.entries || []).length > 0 && (
            <button
              type="button"
              onClick={handlePairSuperset}
              disabled={added}
              className="px-2 py-1 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 transition-all cursor-pointer bg-purple-100/90 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900 border border-purple-200/80 dark:border-purple-800/60 active:scale-95"
              title={isFa ? 'اتصال به حرکت جاری به عنوان سوپرست (A1/A2)' : 'Pair with active exercise as superset'}
            >
              <Icon name="bolt" style={{ fontSize: 10 }} />
              <span>{isFa ? 'سوپرست' : 'Superset'}</span>
            </button>
          )}

          {/* Add to Active Workout Direct Action */}
          <button
            type="button"
            onClick={handleAddToWorkout}
            disabled={added}
            className={`px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 transition-all cursor-pointer ${
              added
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-xs active:scale-95'
            }`}
          >
            <Icon name={added ? 'check' : 'dumbbell'} style={{ fontSize: 11 }} />
            <span>
              {added
                ? (isFa ? 'اضافه شد ✓' : 'Added ✓')
                : (isFa ? '+ تمرین' : '+ Workout')}
            </span>
          </button>
        </div>
      </div>

      {/* Expandable Smart Swap Alternatives Drawer */}
      {showSwaps && (
        <div className="p-2.5 bg-black/[0.02] dark:bg-black/30 border-t border-black/[0.05] dark:border-white/[0.06] flex flex-col gap-1.5 animate-fade-in">
          <span className="text-[10px] font-extrabold text-amber-700 dark:text-amber-400 flex items-center gap-1">
            <Icon name="swap" style={{ fontSize: 11 }} />
            <span>{isFa ? 'جایگزین‌های بیومکانیکی مشابه (در صورت اشغال دستگاه):' : 'Biomechanically similar alternatives:'}</span>
          </span>
          {swaps.length === 0 ? (
            <span className="text-[11px] text-[var(--label-3)]">{isFa ? 'جایگزین مستقیمی یافت نشد' : 'No direct swap found'}</span>
          ) : (
            swaps.map(alt => (
              <div
                key={alt.id}
                className="flex items-center justify-between p-2 rounded-xl bg-white/90 dark:bg-white/[0.04] border border-blue-200/50 dark:border-white/[0.06] shadow-2xs hover:border-blue-400 transition-all"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => exerciseDetailSheet(alt)}
                  className="flex items-center gap-2 flex-1 min-w-0 cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-lg overflow-hidden bg-black/5 dark:bg-black/30 flex items-center justify-center shrink-0">
                    <Thumb ex={alt} />
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-[11.5px] font-bold text-[var(--label)] truncate">
                      {exerciseNameFor(alt) || alt.n}
                    </span>
                    <span className="text-[9.5px] text-[var(--label-3)]">
                      {t(alt.eq)} • {t(MUSCLE_NAME[alt.tg || alt.bp] || alt.tg || alt.bp)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => exerciseDetailSheet(alt)}
                    className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-[10px] font-bold hover:bg-blue-100 transition-colors"
                  >
                    {isFa ? 'ویدیو' : 'View'}
                  </button>

                  {/* 1-Tap Live Swap in Active Workout (Competitive Moat) */}
                  {S?.active && (S.active.entries || []).length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        update(s => {
                          if (s.active && s.active.entries) {
                            const curIdx = s.active.cur || 0
                            if (s.active.entries[curIdx]) {
                              s.active.entries[curIdx].id = alt.id
                            }
                          }
                        })
                        toast(isFa ? `حرکت جاری تمرین به «${exerciseNameFor(alt) || alt.n}» تغییر یافت` : `Swapped active exercise to ${alt.n}`, {
                          action: isFa ? 'مشاهده تمرین' : 'View',
                          onAction: () => nav('/workout')
                        })
                      }}
                      className="px-2 py-0.5 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold shadow-2xs transition-colors cursor-pointer"
                      title={isFa ? 'جایگزینی مستقیم به جای حرکت جاری در تمرین فعال' : 'Swap current active exercise in session'}
                    >
                      {isFa ? 'تعویض زنده' : 'Live Swap'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      const altEntry = {
                        id: alt.id,
                        target: { sets: 3, reps: 10, weight: 0 },
                        sets: [
                          { w: 0, r: 10, done: false },
                          { w: 0, r: 10, done: false },
                          { w: 0, r: 10, done: false }
                        ]
                      }
                      if (S?.active) {
                        update(s => { s.active.entries.push(altEntry) })
                        toast(isFa ? `«${exerciseNameFor(alt) || alt.n}» به تمرین اضافه شد` : `Added ${alt.n}`)
                      } else {
                        update(s => {
                          s.active = {
                            id: uid(),
                            d: todayISO(),
                            start: Date.now(),
                            routineIds: [],
                            name: isFa ? 'تمرین دستیار هوشمند' : 'AI Assistant Workout',
                            bw: null,
                            cur: 0,
                            entries: [altEntry],
                            workoutView: s.workoutView || 'cards'
                          }
                        })
                        nav('/workout')
                      }
                    }}
                    className="px-2 py-0.5 rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[10px] font-bold shadow-2xs hover:opacity-95"
                  >
                    {isFa ? '+ تمرین' : '+ Workout'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
