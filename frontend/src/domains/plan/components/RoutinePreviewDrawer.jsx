import { useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { EXIDX } from '../../exercises/lib/exercises.js'
import { exerciseNameFor, t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtRest } from '../../workout/lib/progression/duration.js'
import { Thumb } from '../../media/index.js'
import Icon from '@shared/ui/Icon.jsx'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { fatigueOf } from '../../workout/lib/progression/recovery.js'
import { MUSCLE_NAME } from '../../exercises/lib/muscles.js'
import { detectRoutineMuscleClashes } from '@domains/today/lib/readiness/muscle-groups.js'
import { setsDone } from '@domains/workout/lib/history/history.js'

const countItemSets = item => {
  if (!item) return 0
  if (Array.isArray(item.sets)) return item.sets.length
  if (typeof item.sets === 'number') return item.sets
  return 3
}

export default function RoutinePreviewDrawer({ routine, nav, logged = false }) {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const exercises = routine?.ex || []

  const clashes = useMemo(() => {
    try {
      const fatigue = fatigueOf(S?.workouts || [], Date.now())
      return detectRoutineMuscleClashes(routine, fatigue)
    } catch {
      return []
    }
  }, [routine, S?.workouts])

  const estimatedWorkoutMinutes = useMemo(() => {
    if (!exercises.length) return 0
    let totalSec = 0
    exercises.forEach((item, idx) => {
      const sets = countItemSets(item)
      const rest = Number(item.restSec) > 0 ? Number(item.restSec) : (S?.restSec || 90)
      totalSec += sets * (45 + rest)
      if (idx > 0) totalSec += 60
    })
    return Math.max(5, Math.round(totalSec / 60))
  }, [exercises, S?.restSec])

  const handleOpen = () => {
    if (!routine?.id) return
    if (typeof nav === 'function') {
      nav('/plan/r/' + routine.id)
    } else {
      window.location.hash = '#/plan/r/' + routine.id
    }
  }

  if (!exercises.length) {
    return (
      <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center text-xs text-[var(--label-2)]">
        {isFa ? 'هیچ حرکتی در این روتین ثبت نشده است.' : t('No exercises in this routine yet.')}
        <button
          type="button"
          className="mt-2 text-xs font-bold text-blue-600 block mx-auto underline cursor-pointer bg-transparent border-0"
          onClick={handleOpen}
        >
          {isFa ? '+ افزودن حرکات به روتین' : t('+ Add exercises')}
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2 pt-2 border-t border-[var(--sep)]">
      <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)] px-1">
        <div className="flex items-center gap-2">
          <span>{logged ? (isFa ? 'حرکات ثبت‌شده' : 'Logged exercises') : (isFa ? 'حرکات این روتین' : t('Routine exercises'))}</span>
          {!logged && estimatedWorkoutMinutes > 0 && (
            <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-extrabold">
              <Icon name="clock" style={{ fontSize: 11 }} />
              <span>{isFa ? `~${toPersianDigits(estimatedWorkoutMinutes)} دقیقه` : `~${estimatedWorkoutMinutes} min`}</span>
            </span>
          )}
        </div>
        {!logged && <button
          type="button"
          className="text-blue-600 hover:text-blue-700 font-bold cursor-pointer bg-transparent border-0 inline-flex items-center gap-1"
          onClick={handleOpen}
        >
          <Icon name="pencil" style={{ fontSize: 11 }} />
          <span>{isFa ? 'ویرایش حرکات' : t('Edit')}</span>
        </button>}
      </div>

      {!logged && clashes.length > 0 && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center gap-2 text-[11px] text-amber-700 dark:text-amber-300 font-bold">
          <Icon name="warning" size={14} className="shrink-0 text-amber-500" />
          <span>
            {isFa
              ? `هشدار ریکاوری: عضلات (${clashes.map(s => MUSCLE_NAME[s] ? t(MUSCLE_NAME[s]) : s).join('، ')}) هنوز در حال ریکاوری هستند.`
              : t('Recovery warning: {0} are still recovering. Auto-regulate volume accordingly.', clashes.map(s => MUSCLE_NAME[s] ? t(MUSCLE_NAME[s]) : s).join(', '))}
          </span>
        </div>
      )}

      <div className="flex flex-col gap-1.5 max-h-60 overflow-y-auto pr-0.5">
        {exercises.map((item, idx) => {
          const def = EXIDX[item.id] || S?.customEx?.find(ex => ex.id === item.id)
          const name = def ? exerciseNameFor(def) : (item.name || item.n || item.id)
          const sets = logged ? setsDone({ entries: [item] }) : countItemSets(item)
          const reps = item.reps ?? item.targetReps ?? '—'
          const weight = item.weight != null ? item.weight : null
          const rest = item.restSec ? fmtRest(item.restSec) : null

          return (
            <button
              key={`${item.id}-${idx}`}
              type="button"
              onClick={e => {
                e.stopPropagation()
                const ex = def || { id: item.id, n: name, bp: item.bodyPart || 'other' }
                const format = value => isFa ? toPersianDigits(value) : String(value)
                exerciseDetailSheet(ex, [
                  { label: isFa ? 'ست' : 'Sets', value: format(sets) },
                  ...(!logged ? [{ label: isFa ? 'تکرار' : 'Reps', value: format(reps) }] : []),
                  ...(weight > 0 ? [{ label: isFa ? 'وزنه' : 'Load', value: format(weight) + ' ' + (S?.unit || 'kg') }] : []),
                  ...(rest ? [{ label: isFa ? 'استراحت' : 'Rest', value: format(rest) }] : []),
                ])
              }}
              title={isFa ? 'مشاهده جزئیات حرکت' : t('View exercise details')}
              className="flex items-center gap-2.5 p-2 rounded-xl bg-[var(--surface-2)]/80 hover:bg-[var(--surface-3)] active:scale-[0.99] transition-all cursor-pointer text-start select-none"
            >
              {/* Index Number */}
              <span className="w-5 text-[11px] font-bold text-[var(--label-3)] text-center flex-none">
                {isFa ? toPersianDigits(idx + 1) : idx + 1}
              </span>

              {/* Thumbnail or Fallback Icon */}
              <div className="w-9 h-9 rounded-lg overflow-hidden bg-[var(--surface-3)] flex items-center justify-center flex-none">
                {def ? (
                  <Thumb ex={def} className="w-full h-full object-cover" />
                ) : (
                  <Icon name="dumbbell" style={{ fontSize: 14 }} />
                )}
              </div>

              {/* Title and details */}
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-[var(--label-1)] truncate">
                  {name}
                </div>
                <div className="flex items-center gap-2 text-[10.5px] font-medium text-[var(--label-2)] mt-0.5">
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                    {isFa ? `${toPersianDigits(sets)} ست` : `${sets} sets`}
                  </span>
                  {!logged && <><span>•</span>
                  <span>
                    {isFa ? `${toPersianDigits(reps)} تکرار` : `${reps} reps`}
                  </span></>}
                  {weight != null && weight > 0 && (
                    <>
                      <span>•</span>
                      <span>
                        {isFa ? toPersianDigits(weight) : weight} {S?.unit || 'kg'}
                      </span>
                    </>
                  )}
                  {rest && (
                    <>
                      <span>•</span>
                      <span className="text-[var(--label-3)]">
                        {rest}
                      </span>
                    </>
                  )}
                </div>
              </div>
              <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} className="shrink-0 text-[var(--label-3)]" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
