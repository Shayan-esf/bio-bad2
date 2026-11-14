import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { workoutDay } from '@domains/workout/lib/history/history.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { loadOfWeeklyPlan } from '@domains/exercises/lib/muscles.js'
import { hasEffort, hasEstimableEffort } from '@domains/workout/lib/progression/effort.js'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import {
  buildActivityShareCard,
  buildMuscleBalanceShareCard,
  buildFatBurnShareCard,
  buildWeightTrendShareCard,
  buildExerciseProgressShareCard,
} from '@domains/stats/index.js'

// Sub-features of Stats domain
import ActivityHeatmapCard from '@domains/stats/features/activity/ActivityHeatmapCard.jsx'
import MuscleBalanceCard from '@domains/stats/features/muscle-balance/MuscleBalanceCard.jsx'
import WeightTrendCard from '@domains/stats/features/weight-trend/WeightTrendCard.jsx'
import ExerciseProgressCard from '@domains/stats/features/exercise-progress/ExerciseProgressCard.jsx'
import StructuralBalanceCard from '@domains/stats/features/structural-balance/StructuralBalanceCard.jsx'
import ProgressPhotosCard from '@domains/stats/features/progress-photos/ProgressPhotosCard.jsx'
import BodyMeasurementsCard from '@domains/stats/features/body-measurements/BodyMeasurementsCard.jsx'
import EffortCard from '@domains/stats/features/effort/EffortCard.jsx'
import GymMembershipStatsCard from '@domains/stats/features/gym-membership/GymMembershipStatsCard.jsx'
import { NutritionStatsCard } from '@domains/stats/features/nutrition/index.js'
import { FatBurnStatsCard } from '@domains/stats/features/fat-burn/index.js'

export default function StatsView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const share = useShareCard()

  const workouts = S.workouts || []
  const monthW = workouts.filter(w => workoutDay(w)?.slice(0, 7) === todayISO().slice(0, 7)).length
  const now = Date.now()
  const bw30 = (S.bodyweight || []).filter(b => (b.t || new Date(b.d).getTime()) > now - 30 * 86400000)
  const bwDelta30 = bw30.length > 1 ? bw30[bw30.length - 1].w - bw30[0].w : null

  return (
    <div className="narrow max-w-2xl w-full mx-auto flex flex-col gap-4 pb-20">
      {/* Header */}
      <PageHeader
        title={isFa ? 'آمار و تحلیل عملکرد' : t('Stats')}
        subtitle={isFa ? 'پایش جامع پیشرفت، رکوردها و بار تمرینی' : t('Progress & history')}
        showBack={false}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="iconbtn page-header-share-btn"
              onClick={() => share.open(buildActivityShareCard({ S, isFa }))}
              aria-label={isFa ? 'اشتراک‌گذاری کارنامه تمرین' : 'Share training report'}
              title={isFa ? 'اشتراک‌گذاری کارنامه تمرین' : 'Share training report'}
            >
              <Icon name="share" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => nav('/coach/trainees')}
              aria-label={isFa ? 'پنل مربی و شاگردان' : 'Coach Hub'}
              title={isFa ? 'پنل مربی و شاگردان' : 'Coach Hub'}
            >
              <Icon name="dumbbell" />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => nav('/history')}
              aria-label={t('History')}
              title={t('History')}
            >
              <Icon name="history" />
            </button>
          </div>
        }
      />

      {/* 1. Activity Heatmap & Top Stats */}
      <ActivityHeatmapCard
        S={S}
        nav={nav}
        workouts={workouts}
        monthW={monthW}
        bwDelta30={bwDelta30}
      />

      {/* 2. Muscle Balance & Body Anatomy Card (Placed above Weight Trend) */}
      {(workouts.length > 0 || Object.keys(loadOfWeeklyPlan(S)).length > 0) && (
        <MuscleBalanceCard
          S={S}
          onShare={data => share.open(buildMuscleBalanceShareCard({ ...data, isFa }))}
        />
      )}

      {/* 3. Fat Burn & Metabolic Energy Zones Card */}
      <FatBurnStatsCard
        S={S}
        nav={nav}
        onShare={info => share.open(buildFatBurnShareCard({ ...info, isFa }))}
      />

      {/* 4. Body Weight Trend & Goals Spec Card */}
      <WeightTrendCard
        S={S}
        nav={nav}
        onShare={info => share.open(buildWeightTrendShareCard({ ...info, isFa }))}
      />

      {/* 5. Nutrition & Calorie Analytics Spec Card */}
      <NutritionStatsCard S={S} nav={nav} />

      {/* 5. Exercise PRs & Progressive Overload Spec Card */}
      <ExerciseProgressCard
        S={S}
        workouts={workouts}
        onShare={info => share.open(buildExerciseProgressShareCard({ ...info, isFa }))}
      />

      {/* 5. Structural Balance Spec Card */}
      {isAddonActive(S, 'structural_balance') && <StructuralBalanceCard S={S} nav={nav} />}

      {/* 6. Progress Photos Spec Card */}
      <ProgressPhotosCard S={S} nav={nav} />

      {/* 7. Anthropometric Body Measurements Spec Card */}
      <BodyMeasurementsCard S={S} nav={nav} />

      {/* 8. Effort (RPE/RIR) Spec Card */}
      {(hasEffort(S) || hasEstimableEffort(S)) && <EffortCard S={S} nav={nav} />}

      {/* 9. Gym Membership & Loyalty Tenure Spec Card */}
      <GymMembershipStatsCard S={S} nav={nav} />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
