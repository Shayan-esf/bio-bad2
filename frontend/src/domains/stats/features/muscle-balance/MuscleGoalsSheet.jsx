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

const PRESETS = [
  { id: 'maintain', major: 8, minor: 5, labelFa: 'حفظ حجم', labelEn: 'Maintain', setsFa: '۸ ست', setsEn: '8 sets' },
  { id: 'balanced', major: 12, minor: 8, labelFa: 'رشد متعادل', labelEn: 'Balanced', setsFa: '۱۲ ست', setsEn: '12 sets' },
  { id: 'high', major: 16, minor: 10, labelFa: 'حجم بالا', labelEn: 'High', setsFa: '۱۶ ست', setsEn: '16 sets' },
]

const REGION_TABS = [
  {
    id: 'primary',
    labelFa: 'اصلی',
    labelEn: 'Main',
    muscles: ['chest', 'upper-back', 'deltoids', 'biceps', 'triceps', 'quadriceps', 'hamstring', 'gluteal', 'abs', 'calves'],
  },
  {
    id: 'upper',
    labelFa: 'بالاتنه',
    labelEn: 'Upper',
    muscles: ['chest', 'upper-back', 'deltoids', 'trapezius', 'biceps', 'triceps', 'forearm', 'serratus'],
  },
  {
    id: 'lower',
    labelFa: 'پایین‌تنه',
    labelEn: 'Lower',
    muscles: ['quadriceps', 'hamstring', 'gluteal', 'calves', 'adductors', 'hip-flexors', 'tibialis'],
  },
  {
    id: 'all',
    labelFa: 'همه',
    labelEn: 'All',
    muscles: MUSCLES,
  },
]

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

  const [region, setRegion] = useState('primary')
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

  const activePresetId = useMemo(() => {
    for (const p of PRESETS) {
      const matches = MUSCLES.every(m => targets[m] === (CORE_OR_SMALL_MUSCLES.has(m) ? p.minor : p.major))
      if (matches) return p.id
    }
    return null
  }, [targets])

  const visibleMuscles = useMemo(() => {
    const found = REGION_TABS.find(r => r.id === region)
    return found ? found.muscles.filter(m => MUSCLES.includes(m)) : MUSCLES
  }, [region])

  const setMuscleTarget = (muscle, value) => {
    setTargets(prev => ({
      ...prev,
      [muscle]: Math.max(0, Math.min(40, Math.round(Number(value) || 0))),
    }))
  }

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
    <div className="flex flex-col gap-3.5 w-full min-w-0 overflow-x-hidden">
      {/* Clean Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--sep)] min-w-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="h-9 w-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Icon name="target" size={18} />
          </span>
          <h3 className="m-0 text-[17px] font-black text-[var(--label)] truncate">
            {t("Weekly Muscle Goals")}
          </h3>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-extrabold tabular-nums text-[var(--label-2)]">
            {isFa ? `${num(totalTargetSets)} ست` : `${num(totalTargetSets)} sets`}
          </span>
          <button
            type="button"
            className="iconbtn sm shrink-0"
            onClick={close}
            aria-label={t('Close')}
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>
      </div>

      {/* Quick Presets */}
      <div className="grid grid-cols-3 gap-2 w-full min-w-0">
        {PRESETS.map(p => {
          const active = activePresetId === p.id
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={active}
              onClick={() => applyPreset(p.major, p.minor)}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-2xl border px-2 py-2.5 text-center transition-all cursor-pointer active:scale-95 ${
                active
                  ? 'border-blue-500 bg-blue-500/12 text-blue-700 dark:text-blue-300 shadow-xs'
                  : 'border-[var(--sep)] bg-[var(--surface-2)]/70 text-[var(--label)] hover:bg-[var(--surface-2)]'
              }`}
            >
              <span className="text-[12px] font-extrabold leading-tight truncate max-w-full">
                {isFa ? p.labelFa : p.labelEn}
              </span>
              <span className={`text-[10.5px] font-bold tabular-nums ${active ? 'text-blue-600 dark:text-blue-300' : 'text-[var(--label-2)]'}`}>
                {isFa ? p.setsFa : p.setsEn}
              </span>
            </button>
          )
        })}
      </div>

      {/* Region Filter Tabs */}
      <div
        role="tablist"
        aria-label={isFa ? 'دسته‌بندی عضلات' : 'Muscle groups'}
        className="grid grid-cols-4 gap-1 rounded-xl bg-[var(--surface-2)] p-1"
      >
        {REGION_TABS.map(tab => {
          const active = region === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setRegion(tab.id)}
              className={`min-h-8 rounded-lg px-2 text-[11.5px] font-bold transition-colors cursor-pointer border-0 ${
                active
                  ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs'
                  : 'bg-transparent text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              {isFa ? tab.labelFa : tab.labelEn}
            </button>
          )
        })}
      </div>

      {/* Muscle Rows with Slider + Stepper */}
      <div className="flex flex-col gap-2 w-full min-w-0 max-h-[46vh] overflow-y-auto pe-0.5">
        {visibleMuscles.map(m => {
          const val = targets[m] ?? 0
          const done = Math.round((currentWeekLoad[m] || 0) * 10) / 10
          const planned = Math.round(plannedSets[m] || 0)
          const sliderMax = Math.max(30, val)
          return (
            <div
              key={m}
              className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/55 px-3.5 py-2.5 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[13.5px] font-extrabold text-[var(--label)] truncate">
                    {t(MUSCLE_NAME[m])}
                  </span>
                  {done > 0 && (
                    <span className="shrink-0 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                      {isFa ? `انجام: ${num(done)}` : `Done: ${num(done)}`}
                    </span>
                  )}
                  {planned > 0 && done === 0 && (
                    <span className="shrink-0 rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--label-2)]">
                      {isFa ? `برنامه: ${num(planned)}` : `Plan: ${num(planned)}`}
                    </span>
                  )}
                </div>
                <span className="shrink-0 text-[14px] font-black tabular-nums text-blue-600 dark:text-blue-400">
                  {isFa ? `${num(val)} ست` : `${num(val)} sets`}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => stepMuscle(m, -1)}
                  disabled={val <= 0}
                  aria-label={isFa ? `کاهش هدف ${t(MUSCLE_NAME[m])}` : `Decrease ${t(MUSCLE_NAME[m])}`}
                  className="h-9 w-9 shrink-0 rounded-xl border border-[var(--sep)] bg-[var(--surface)] flex items-center justify-center text-[var(--label)] disabled:opacity-35 active:scale-95 transition-transform cursor-pointer"
                >
                  <Icon name="minus" size={14} />
                </button>
                <input
                  type="range"
                  min={0}
                  max={sliderMax}
                  step={1}
                  value={val}
                  onChange={e => setMuscleTarget(m, e.target.value)}
                  aria-label={isFa ? `هدف هفتگی ${t(MUSCLE_NAME[m])}` : `Weekly target for ${t(MUSCLE_NAME[m])}`}
                  className="flex-1 min-w-0 h-2 accent-blue-600 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => stepMuscle(m, 1)}
                  disabled={val >= 40}
                  aria-label={isFa ? `افزایش هدف ${t(MUSCLE_NAME[m])}` : `Increase ${t(MUSCLE_NAME[m])}`}
                  className="h-9 w-9 shrink-0 rounded-xl border border-[var(--sep)] bg-[var(--surface)] flex items-center justify-center text-[var(--label)] disabled:opacity-35 active:scale-95 transition-transform cursor-pointer"
                >
                  <Icon name="plus" size={14} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Footer Actions — one full-width button per row */}
      <div className="flex flex-col gap-2 pt-2.5 border-t border-[var(--sep)] w-full min-w-0">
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
