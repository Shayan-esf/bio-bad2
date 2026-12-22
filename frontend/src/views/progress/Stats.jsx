import { useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { streakWeeks, workoutDay } from '@domains/workout/lib/history/history.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { loadOfWeeklyPlan } from '@domains/exercises/lib/muscles.js'
import { hasEffort, hasEstimableEffort } from '@domains/workout/lib/progression/effort.js'
import { isAddonActive } from '@domains/addons/lib/addon-store.js'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import {
  buildMuscleBalanceShareCard,
  buildConsistencyShareCard,
  buildFatBurnShareCard,
  buildWeightTrendShareCard,
  buildExerciseProgressShareCard,
  buildStrengthStandardsShareCard,
  StrengthStandardsCard,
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
import { FatBurnStatsCard } from '@domains/stats/features/fat-burn/index.js'
import WorkoutBurnStatsCard from '@domains/stats/features/calorie-burn/WorkoutBurnStatsCard.jsx'

export default function StatsView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const share = useShareCard()
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const workouts = S.workouts || []
  const monthW = workouts.filter(w => workoutDay(w)?.slice(0, 7) === todayISO().slice(0, 7)).length
  const now = Date.now()
  const bw30 = (S.bodyweight || []).filter(b => (b.t || new Date(b.d).getTime()) > now - 30 * 86400000)
  const bwDelta30 = bw30.length > 1 ? bw30[bw30.length - 1].w - bw30[0].w : null

  return (
    <div className="narrow page-sections max-w-2xl w-full mx-auto pb-20">
      {/* Header */}
      <PageHeader
        title={t("Stats")}
        icon="chart"
        iconColor="indigo"
        showBack={false}
        actions={
          <div className="inline-flex items-center p-0.5 rounded-2xl bg-[#F7F7F7] dark:bg-[var(--surface-2)] border border-[var(--sep)]">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label-1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer"
              onClick={() => nav('/history')}
              aria-label={t('History')}
              title={t('History')}
            >
              <IllustratedIcon name="healthHistoryBlue" size={26} />
            </button>
            <span className="h-4 w-px bg-[var(--sep)]" aria-hidden="true" />
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-0 bg-transparent text-[var(--label-2)] transition-colors hover:bg-[var(--surface)]/75 hover:text-[var(--label-1)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand-blue)] cursor-pointer"
              onClick={() => setShowInfoDialog(true)}
              aria-label={t("Performance analytics guide")}
              title={t("Performance analytics guide")}
            >
              <IllustratedIcon name="healthGuideBlue" size={26} />
            </button>
          </div>
        }
      />

      <div className="page-sections">
      {/* 1. Activity Heatmap & Top Stats */}
      <ActivityHeatmapCard
        S={S}
        nav={nav}
        workouts={workouts}
        monthW={monthW}
        bwDelta30={bwDelta30}
      />

      {/* 1b. Strength Standards (DOTS / Wilks & bodyweight percentiles) */}
      {workouts.length > 0 && (
        <StrengthStandardsCard
          S={S}
          onShare={info => share.open(buildStrengthStandardsShareCard({ ...info, isFa, unit: S.unit || 'kg' }))}
        />
      )}

      {/* 2. Muscle Balance & Body Anatomy Card (Placed above Weight Trend) */}
      {(workouts.length > 0 || Object.keys(loadOfWeeklyPlan(S)).length > 0) && (
        <MuscleBalanceCard
          S={S}
          onShare={data => {
            const streak = streakWeeks(S)
            share.openTabs([
              {
                id: 'consistency',
                label: t("Streak and consistency"),
                card: buildConsistencyShareCard({ workouts, streak, unit: S.unit, isFa }),
              },
              {
                id: 'muscles',
                label: t("Muscles worked"),
                card: buildMuscleBalanceShareCard({ ...data, streak, isFa }),
              },
            ], 'muscles')
          }}
        />
      )}

      {/* 3. METs Workout Calorie Burn & Weekly Intensity Trend Card */}
      {workouts.length > 0 && (
        <WorkoutBurnStatsCard S={S} workouts={workouts} nav={nav} />
      )}

      {/* 3b. Fat Burn & Metabolic Energy Zones Card */}
      {isLocalhost() && !Capacitor.isNativePlatform() && (
        <FatBurnStatsCard
          S={S}
          nav={nav}
          onShare={info => share.open(buildFatBurnShareCard({ ...info, isFa }))}
        />
      )}

      {/* 4. Body Weight Trend & Goals Spec Card */}
      <WeightTrendCard
        S={S}
        nav={nav}
        onShare={info => share.open(buildWeightTrendShareCard({ ...info, isFa }))}
      />

      {/* 5. Exercise PRs & Progressive Overload Spec Card */}
      <ExerciseProgressCard
        S={S}
        workouts={workouts}
        onShare={info => share.open(buildExerciseProgressShareCard({ ...info, isFa }))}
      />

      {/* 5. Structural Balance Spec Card */}
      {isAddonActive(S, 'structural_balance') && <StructuralBalanceCard S={S} nav={nav} />}

      {/* 6. Progress Photos Spec Card */}
      {isAddonActive(S, 'progress_photos') && <ProgressPhotosCard S={S} nav={nav} />}

      {/* 7. Anthropometric Body Measurements Spec Card */}
      <BodyMeasurementsCard S={S} nav={nav} />

      {/* 8. Effort (RPE/RIR) Spec Card */}
      {(hasEffort(S) || hasEstimableEffort(S)) && <EffortCard S={S} nav={nav} />}

      {/* 9. Gym Membership & Loyalty Tenure Spec Card */}
      {isAddonActive(S, 'gym_membership') && <GymMembershipStatsCard S={S} nav={nav} />}
      </div>

      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon="chartBar"
        tone="blue"
        category={t("Performance Analytics")}
        title={t("Training Analytics Guide")}
        bannerTitle={t("Getting the most from Stats:")}
        bannerText={isFa
          ? 'تمام جلسات تمرینی، تعادل عضلانی، روند وزن و رکوردهای شما اینجا یکپارچه تحلیل می‌شوند تا اضافه‌بار فزاینده و ریکاوری را علمی مدیریت کنید.'
          : 'Your workouts, muscle balance, weight trend, and personal records are combined here to guide progressive overload and recovery.'}
        pillars={isFa ? [
          {
            tone: 'emerald',
            icon: 'flame',
            tag: 'پیوستگی',
            title: '۱. نقشه حرارتی و تداوم هفتگی',
            desc: 'ثبات هفتگی مهم‌ترین عامل رشد عضلانی و چربی‌سوزی است. نقشه فعالیت نشان می‌دهد در ۲۸ روز گذشته چقدر به برنامه پایبند بوده‌اید.',
            chips: ['تداوم هفتگی', 'پایبندی ۲۸ روزه'],
          },
          {
            tone: 'blue',
            icon: 'trophy',
            tag: 'اضافه‌بار',
            title: '۲. تعادل عضلانی، 1RM و روند وزن',
            desc: 'با ترکیب حجم هفتگی عضلات، رکوردهای تخمینی 1RM و روند وزن بدن می‌توانید به‌موقع حجم تمرین یا تغذیه را تنظیم کنید.',
            chips: ['تعادل عضلانی', 'رکورد 1RM', 'روند وزن'],
          },
        ] : [
          {
            tone: 'emerald',
            icon: 'flame',
            tag: 'Consistency',
            title: '1. Activity Heatmap & Weekly Adherence',
            desc: 'Weekly consistency drives long-term adaptation. Track your 28-day adherence at a glance.',
            chips: ['Weekly streak', '28-day adherence'],
          },
          {
            tone: 'blue',
            icon: 'trophy',
            tag: 'Overload',
            title: '2. Muscle Balance, 1RM & Body Weight',
            desc: 'Combine weekly muscle volume, estimated 1RM progression, and bodyweight trends to adjust load and nutrition.',
            chips: ['Muscle balance', '1RM trend', 'Weight trend'],
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
