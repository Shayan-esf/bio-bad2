import { useMemo, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { fmtNum, weekStartOf, SATURDAY, todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { Button } from '@shared/ui/controls.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { MUSCLES, MUSCLE_NAME, muscleWeightsOf, loadOfWorkouts, muscleBalanceWindow } from '../../../exercises/lib/muscles.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import { queueOf } from '../../../sync/lib/queue.js'
import { buildSyncedGoals } from '../../../goals/lib/goals-model.js'

const CORE_OR_SMALL_MUSCLES = new Set(['abs', 'obliques', 'forearm', 'serratus', 'tibialis', 'hip-flexors', 'adductors'])

/**
 * Counts direct (primary) sets per muscle programmed in the user's live weekly plan.
 * Unlike effective load (which adds 0.4× for every supporting muscle and can inflate
 * shoulders to 70+ sets), this reflects the real programmed sets tailored to the user's plan.
 */
function planPrimarySetsByMuscle(S) {
  const routines = new Map((S?.routines || []).map(r => [r.id, r]))
  const customEx = Object.fromEntries((S?.customEx || []).map(e => [e.id, e]))
  const q = queueOf(S)
  const queued = new Set(q ? (S.queue.ids || []) : [])
  const ids = [
    ...Object.values(S?.week || {}).flatMap(v => [].concat(v || [])).filter(id => !queued.has(id)),
    ...(q ? q.ids : []),
  ]
  const counts = {}
  for (const id of ids) {
    const routine = routines.get(id)
    if (!routine) continue
    for (const item of (routine.ex || [])) {
      const setCount = Math.max(0, Number(item?.sets) || 1)
      if (!setCount) continue
      const ex = customEx[item?.id] || EXIDX[item?.id] || item
      const weights = muscleWeightsOf(ex)
      const top = Math.max(0, ...Object.values(weights))
      if (!top) continue
      for (const [slug, w] of Object.entries(weights)) {
        if (w >= top) counts[slug] = (counts[slug] || 0) + setCount
      }
    }
  }
  return counts
}

function buildPresetTargets(majorSets, minorSets) {
  const out = {}
  for (const m of MUSCLES) {
    out[m] = CORE_OR_SMALL_MUSCLES.has(m) ? minorSets : majorSets
  }
  return out
}

export default function MuscleGoalsSheet({ close }) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'

  const plannedSets = useMemo(() => planPrimarySetsByMuscle(S), [S])
  const currentWeekLoad = useMemo(() => {
    const ws = isFa ? SATURDAY : weekStartOf(S)
    return loadOfWorkouts(muscleBalanceWindow(S.workouts, 7, Date.now(), todayISO(), ws))
  }, [S, isFa])

  const savedTargets = S?.goals?.performance?.weeklyTargetSetsPerMuscle || {}

  const [targets, setTargets] = useState(() => {
    const initial = {}
    for (const m of MUSCLES) {
      const saved = Number(savedTargets[m])
      if (Number.isFinite(saved) && saved >= 0 && savedTargets[m] != null) {
        initial[m] = Math.max(0, Math.min(40, Math.round(saved)))
      } else {
        const planned = Math.round(plannedSets[m] || 0)
        initial[m] = Math.max(0, Math.min(40, planned))
      }
    }
    return initial
  })

  const totalTargetSets = useMemo(
    () => Object.values(targets).reduce((sum, val) => sum + (Number(val) || 0), 0),
    [targets],
  )

  const stepMuscle = (muscle, delta) => {
    setTargets(prev => ({
      ...prev,
      [muscle]: Math.max(0, Math.min(40, (Number(prev[muscle]) || 0) + delta)),
    }))
  }

  const applyPreset = (major, minor) => {
    setTargets(buildPresetTargets(major, minor))
  }

  const handleResetToPlan = () => {
    update(state => {
      const synced = buildSyncedGoals(state, {})
      const nextPerf = { ...(synced.performance?.weeklyTargetSetsPerMuscle || {}) }
      for (const m of MUSCLES) delete nextPerf[m]
      state.goals = {
        ...synced,
        performance: {
          ...(synced.performance || {}),
          weeklyTargetSetsPerMuscle: nextPerf,
        },
      }
    })
    toast(t("Muscle goals reset to weekly plan"))
    close?.()
  }

  const handleSave = () => {
    update(state => {
      state.goals = buildSyncedGoals(state, {
        performance: {
          weeklyTargetSetsPerMuscle: targets,
        },
      })
    })
    toast(t("Weekly muscle goals saved"))
    close?.()
  }

  const num = v => (isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))

  return (
    <div className="flex flex-col gap-3 w-full min-w-0 overflow-x-hidden">
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-[var(--sep)] min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-9 w-9 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-center shrink-0 text-[var(--label)]">
            <Icon name="target" size={18} />
          </span>
          <div className="min-w-0">
            <h3 className="m-0 text-base font-extrabold text-[var(--label)] truncate">
              {t("Weekly Muscle Goals")}
            </h3>
            <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">
              {isFa
                ? 'تعداد ست هدف هفتگی هر گروه عضلانی را مشخص کنید'
                : t('Set your weekly target sets for each muscle group')}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="iconbtn sm shrink-0"
          onClick={close}
          aria-label={t('Close')}
        >
          <Icon name="xmark" size={16} />
        </button>
      </div>

      {/* Presets & Total */}
      <div className="flex flex-col gap-2 w-full min-w-0">
        <div className="grid grid-cols-3 gap-1.5 w-full min-w-0">
          <button
            type="button"
            onClick={() => applyPreset(8, 5)}
            className="w-full min-w-0 truncate rounded-full border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1.5 text-[11px] font-bold text-[var(--label)] hover:bg-[var(--surface-3)] transition-colors"
          >
            {t("Maintain (8)")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(12, 8)}
            className="w-full min-w-0 truncate rounded-full border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1.5 text-[11px] font-bold text-[var(--label)] hover:bg-[var(--surface-3)] transition-colors"
          >
            {t("Balanced (12)")}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(16, 10)}
            className="w-full min-w-0 truncate rounded-full border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-1.5 text-[11px] font-bold text-[var(--label)] hover:bg-[var(--surface-3)] transition-colors"
          >
            {t("High (16)")}
          </button>
        </div>
        <div className="flex items-center justify-end">
          <span className="text-xs font-extrabold tabular-nums text-[var(--label-2)]">
            {isFa ? `مجموع: ${num(totalTargetSets)} ست` : `Total: ${num(totalTargetSets)} sets`}
          </span>
        </div>
      </div>

      {/* Muscle Rows */}
      <div className="flex flex-col gap-1.5 w-full min-w-0">
        {MUSCLES.map(m => {
          const val = targets[m] ?? 0
          const done = Math.round((currentWeekLoad[m] || 0) * 10) / 10
          const planned = Math.round(plannedSets[m] || 0)
          return (
            <div
              key={m}
              className="flex items-center justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]/65 px-3 py-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--label)] truncate">
                  {t(MUSCLE_NAME[m])}
                </div>
                <div className="text-[11px] text-[var(--label-2)] tabular-nums truncate">
                  {planned > 0
                    ? (isFa ? `برنامه: ${num(planned)} ست · این هفته: ${num(done)} ست` : `Plan: ${num(planned)} · This week: ${num(done)}`)
                    : (isFa ? `این هفته: ${num(done)} ست` : `This week: ${num(done)} sets`)}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => stepMuscle(m, -1)}
                  disabled={val <= 0}
                  aria-label={isFa ? `کاهش هدف ${t(MUSCLE_NAME[m])}` : `Decrease ${t(MUSCLE_NAME[m])}`}
                  className="h-8 w-8 rounded-lg border border-[var(--sep)] bg-[var(--surface)] flex items-center justify-center text-[var(--label)] disabled:opacity-40 active:scale-95 transition-transform"
                >
                  <Icon name="minus" size={14} />
                </button>
                <span className="min-w-[3.2rem] text-center text-xs font-extrabold tabular-nums text-[var(--label)]">
                  {isFa ? `${num(val)} ست` : `${num(val)}`}
                </span>
                <button
                  type="button"
                  onClick={() => stepMuscle(m, 1)}
                  disabled={val >= 40}
                  aria-label={isFa ? `افزایش هدف ${t(MUSCLE_NAME[m])}` : `Increase ${t(MUSCLE_NAME[m])}`}
                  className="h-8 w-8 rounded-lg border border-[var(--sep)] bg-[var(--surface)] flex items-center justify-center text-[var(--label)] disabled:opacity-40 active:scale-95 transition-transform"
                >
                  <Icon name="plus" size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer Actions — one full-width button per row */}
      <div className="flex flex-col gap-2 pt-2 border-t border-[var(--sep)] w-full min-w-0">
        <Button variant="primary" className="w-full" onClick={handleSave}>
          {t("Save goals")}
        </Button>
        <Button variant="tinted" className="w-full" onClick={handleResetToPlan}>
          {t("Reset")}
        </Button>
      </div>
    </div>
  )
}
