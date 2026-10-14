import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../store/core/useStore.js'
import { lastBW, workoutDay } from '../../../lib/history/history.js'
import { todayISO } from '../../../lib/i18n/format.js'
import { t, getLang, baseLang } from '../../../lib/i18n/i18n.js'
import { loadOfWeeklyPlan } from '../../../lib/exercise/muscles.js'
import { hasEffort, hasEstimableEffort } from '../../../lib/progression/effort.js'
import Icon from '../../../components/ui/Icon.jsx'

// Sub-features of Stats domain
import ActivityHeatmapCard from '../features/activity/ActivityHeatmapCard.jsx'
import WeightTrendCard from '../features/weight-trend/WeightTrendCard.jsx'
import ExerciseProgressCard from '../features/exercise-progress/ExerciseProgressCard.jsx'
import WeeklyPlanVolume from '../features/weekly-planning/WeeklyPlanVolumeCard.jsx'
import MuscleBalanceCard from '../features/muscle-balance/MuscleBalanceCard.jsx'
import StructuralBalanceCard from '../features/structural-balance/StructuralBalanceCard.jsx'
import ProgressPhotosCard from '../features/progress-photos/ProgressPhotosCard.jsx'
import BodyMeasurementsCard from '../features/body-measurements/BodyMeasurementsCard.jsx'
import EffortCard from '../features/effort/EffortCard.jsx'

export default function StatsView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'

  useEffect(() => {
    if (!/[?&]focus=weekly-volume\b/.test(window.location.hash || '')) return
    const frame = window.requestAnimationFrame(() =>
      document.getElementById('weekly-volume')?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
    )
    return () => window.cancelAnimationFrame(frame)
  }, [])

  const workouts = S.workouts || []
  const monthW = workouts.filter(w => workoutDay(w)?.slice(0, 7) === todayISO().slice(0, 7)).length
  const now = Date.now()
  const bw30 = (S.bodyweight || []).filter(b => (b.t || new Date(b.d).getTime()) > now - 30 * 86400000)
  const bwDelta30 = bw30.length > 1 ? bw30[bw30.length - 1].w - bw30[0].w : null

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="hdr">
        <div>
          <h1>{isFa ? 'آمار و تحلیل عملکرد' : t('Stats')}</h1>
          <div className="sub">{isFa ? 'پایش جامع پیشرفت، رکوردها و بار تمرینی' : t('Progress & history')}</div>
        </div>
        <button
          className="iconbtn"
          onClick={() => nav('/history')}
          aria-label={t('History')}
          title={t('History')}
        >
          <Icon name="history" />
        </button>
      </div>

      {/* 1. Activity Heatmap & Top Stats */}
      <ActivityHeatmapCard
        S={S}
        nav={nav}
        workouts={workouts}
        monthW={monthW}
        bwDelta30={bwDelta30}
      />

      {/* 2. Body Weight Trend & Goals Spec Card */}
      <WeightTrendCard S={S} />

      {/* 3. Exercise PRs & Progressive Overload Spec Card */}
      <ExerciseProgressCard S={S} workouts={workouts} />

      {/* 4. Weekly Muscle Planned Volume Spec Card */}
      <WeeklyPlanVolume S={S} nav={nav} />

      {/* 5. Structural Balance Spec Card */}
      {workouts.length > 0 && <StructuralBalanceCard S={S} nav={nav} />}

      {/* 6. Progress Photos Spec Card */}
      {workouts.length > 0 && <ProgressPhotosCard S={S} nav={nav} />}

      {/* 7. Anthropometric Body Measurements Spec Card */}
      <BodyMeasurementsCard S={S} nav={nav} />

      {/* 8. Muscle Balance Distribution */}
      {(workouts.length > 0 || Object.keys(loadOfWeeklyPlan(S)).length > 0) && <MuscleBalanceCard S={S} />}

      {/* 9. Effort (RPE/RIR) Spec Card */}
      {(hasEffort(S) || hasEstimableEffort(S)) && <EffortCard S={S} nav={nav} />}
    </div>
  )
}
