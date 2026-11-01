import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import OnboardingQuestionnaireView from '@views/auth/OnboardingQuestionnaireView.jsx'
import { Home, DailyNotesView } from '@views/today/index.js'
import CheckIn from '@views/today/CheckIn.jsx'
import { Plan } from '@views/plan/index.js'
import RoutineEdit from '@views/plan/RoutineEdit.jsx'
import Workout from '@views/workout/Workout.jsx'
import { Stats, WeightTrend } from '@views/progress/index.js'
import {
  NutritionAnalyticsView, NutritionView, DietPlanView, CalorieCounterView, HydrationView, CaffeineView,
} from '@views/nutrition/index.js'
import History from '@views/progress/History.jsx'
import { Library } from '@views/exercises/index.js'
import Muscles from '@views/exercises/Muscles.jsx'
import StructuralBalance from '@views/progress/StructuralBalance.jsx'
import ProgressPhotos from '@views/progress/ProgressPhotos.jsx'
import { SettingsRoute } from '@views/settings/Settings.jsx'
import AdminGuard from '@views/admin/AdminGuard.jsx'
import { CoachChat, CoachIntake, CoachProfileView, CoachSetup, CoachTraineesView, CoachesListView } from '@views/coaching/index.js'
import Measurements from '@views/progress/Measurements.jsx'
import { GymMembershipView } from '@views/membership/index.js'
import { SleepTrackerView } from '@views/health/index.js'
import { AiAssistantView } from '@views/assistant/index.js'
import { AddonsMarketplaceView, AddonDetailView } from '@views/addons/index.js'
import { SubscriptionPlansView } from '@views/subscription/index.js' // subscription plans & upgrades
import { ArticlesView, ArticleDetailView } from '@views/articles/index.js'
import { HealthView } from '@views/health/index.js'
import { ChallengesView } from '@views/challenges/index.js'
import { CharacterOnboardingView } from '@views/companion/index.js'
import GymPortalView from '@views/gym-portal/GymPortalView.jsx'

/** Everything behind the sign-in and onboarding gates: one place for the route table. */
export default function AppRoutes() {
  const navigate = useNavigate()
  const goHome = () => navigate('/home')
  const checkIn = useStore(s => s.checkIn)
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/onboarding" element={<OnboardingQuestionnaireView onComplete={goHome} onSkip={goHome} />} />
      <Route path="/home" element={<Home />} />
      {/* Gym check-in — switched off in Settings, the route falls through to the
          catch-all redirect below. */}
      {checkIn !== false && <Route path="/checkin" element={<CheckIn />} />}
      <Route path="/membership" element={<GymMembershipView />} />
      <Route path="/plan" element={<Plan />} />
      <Route path="/plan/r/:id" element={<RoutineEdit />} />
      <Route path="/workout" element={<Workout />} />
      <Route path="/stats" element={<Stats />} />
      <Route path="/history" element={<History />} />
      <Route path="/library" element={<Library />} />
      <Route path="/muscles" element={<Muscles />} />
      <Route path="/structural-balance" element={<StructuralBalance />} />
      <Route path="/progress-photos" element={<ProgressPhotos />} />
      <Route path="/measurements" element={<Measurements />} />
      <Route path="/weight-trend" element={<WeightTrend />} />
      <Route path="/daily-note" element={<DailyNotesView />} />
      <Route path="/nutrition" element={<NutritionView />} />
      <Route path="/diet-plan" element={<DietPlanView />} />
      <Route path="/diet" element={<Navigate to="/diet-plan" replace />} />
      <Route path="/health" element={<HealthView />} />
      <Route path="/calories" element={<CalorieCounterView />} />
      <Route path="/nutrition-analytics" element={<NutritionAnalyticsView />} />
      <Route path="/hydration" element={<HydrationView />} />
      <Route path="/caffeine" element={<CaffeineView />} />
      <Route path="/sleep" element={<SleepTrackerView />} />
      {/* Recovery & Readiness Flow (Temporarily commented out) */}
      {/* <Route path="/readiness" element={<ReadinessDetailView />} /> */}
      <Route path="/readiness" element={<Navigate to="/" replace />} />
      <Route path="/recovery" element={<Navigate to="/" replace />} />
      <Route path="/challenges" element={<ChallengesView />} />
      <Route path="/assistant" element={<AiAssistantView />} />
      <Route path="/ai" element={<Navigate to="/assistant" replace />} />
      <Route path="/marketplace" element={<AddonsMarketplaceView />} />
      <Route path="/addons" element={<AddonsMarketplaceView />} />
      <Route path="/addons/:addonId" element={<AddonDetailView />} />
      <Route path="/articles" element={<ArticlesView />} />
      <Route path="/articles/:id" element={<ArticleDetailView />} />
      <Route path="/blog" element={<Navigate to="/articles" replace />} />
      <Route path="/knowledge" element={<Navigate to="/articles" replace />} />
      <Route path="/subscription" element={<Navigate to="/settings/subscription" replace />} />
      <Route path="/subscription/plans" element={<SubscriptionPlansView />} />
      <Route path="/settings/subscription/plans" element={<SubscriptionPlansView />} />
      <Route path="/settings/marketplace" element={<AddonsMarketplaceView />} />
      <Route path="/settings/addons" element={<AddonsMarketplaceView />} />
      <Route path="/coaches" element={<CoachesListView />} />
      <Route path="/coaches/:id" element={<CoachProfileView />} />
      <Route path="/settings/coaches" element={<CoachesListView />} />
      <Route path="/settings" element={<SettingsRoute />} />
      <Route path="/settings/:page" element={<SettingsRoute />} />
      {/* The Coach screens gate themselves on the instance config; the routes exist
          unconditionally so a deep link from a notification lands somewhere sane
          rather than on the catch-all. */}
      <Route path="/coach/trainees" element={<CoachTraineesView />} />
      <Route path="/trainer" element={<Navigate to="/coach/trainees" replace />} />
      <Route path="/settings/trainees" element={<Navigate to="/coach/trainees" replace />} />
      <Route path="/coach" element={<CoachChat />} />
      <Route path="/coach/intake" element={<CoachIntake />} />
      <Route path="/coach/proposal" element={<Navigate to="/coach" replace />} />
      <Route path="/coach/setup" element={<CoachSetup />} />
      <Route path="/admin" element={<AdminGuard />} />
      <Route path="/gym-portal" element={<GymPortalView />} />
      <Route path="/gym/dashboard" element={<Navigate to="/gym-portal" replace />} />
      <Route path="/gym/manage" element={<Navigate to="/gym-portal" replace />} />
      <Route path="/companion/onboarding" element={<CharacterOnboardingView />} />
      <Route path="/character-onboarding" element={<CharacterOnboardingView />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  )
}
