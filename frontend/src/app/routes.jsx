import { Suspense, lazy } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import RouteLoadingFallback from './components/RouteLoadingFallback.jsx'

// Route screens load independently from the sign-in and navigation shell.
const lazyDefault = p => lazy(() => p())
const lazyNamed = (name, p) => lazy(() => p().then(m => ({ default: m[name] })))

const CORE_ROUTE_LOADERS = {
  '/home': () => import('@views/today/Home.jsx'),
  '/plan': () => import('@views/plan/Plan.jsx'),
  '/health': () => import('@views/health/HealthView.jsx'),
  '/stats': () => import('@views/progress/Stats.jsx'),
  '/library': () => import('@views/exercises/Library.jsx'),
  '/assistant': () => import('@domains/assistant/components/AiAssistantView.jsx'),
}

const preloadedRoutes = new Set()

/**
 * Triggers a one-time prefetch for a core tab route chunk.
 * Safe to call repeatedly on hover, touch, focus, or idle.
 */
export function preloadRoute(path) {
  const loader = CORE_ROUTE_LOADERS[path]
  if (!loader || preloadedRoutes.has(path)) return
  preloadedRoutes.add(path)
  loader().catch(() => {
    // Allow retry if the network request failed transiently.
    preloadedRoutes.delete(path)
  })
}

/**
 * Silently warms core bottom-tab route chunks during browser idle time.
 */
export function preloadCoreRoutes() {
  if (typeof window === 'undefined') return () => {}
  if (navigator?.connection?.saveData) return () => {}
  const run = () => {
    Object.keys(CORE_ROUTE_LOADERS).forEach(preloadRoute)
  }
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(run, { timeout: 2500 })
    return () => window.cancelIdleCallback?.(id)
  }
  const timer = window.setTimeout(run, 1500)
  return () => window.clearTimeout(timer)
}

const Home = lazyDefault(CORE_ROUTE_LOADERS['/home'])
const Plan = lazyDefault(CORE_ROUTE_LOADERS['/plan'])
const Workout = lazyDefault(() => import('@views/workout/Workout.jsx'))
const Stats = lazyDefault(CORE_ROUTE_LOADERS['/stats'])
const Library = lazyDefault(CORE_ROUTE_LOADERS['/library'])
const HealthView = lazyDefault(CORE_ROUTE_LOADERS['/health'])

const OnboardingQuestionnaireView = lazyDefault(() => import('@views/auth/OnboardingQuestionnaireView.jsx'))
const IntroOnboardingView = lazyDefault(() => import('@views/auth/IntroOnboardingView.jsx'))
const DailyNotesView = lazyDefault(() => import('@views/today/DailyNotesView.jsx'))
const CheckIn = lazyDefault(() => import('@views/today/CheckIn.jsx'))
const RoutineEdit = lazyDefault(() => import('@views/plan/RoutineEdit.jsx'))
const WeightTrend = lazyDefault(() => import('@views/progress/WeightTrend.jsx'))
const WorkoutBurnDetail = lazyDefault(() => import('@views/progress/WorkoutBurnDetail.jsx'))
const History = lazyDefault(() => import('@views/progress/History.jsx'))
const Measurements = lazyDefault(() => import('@views/progress/Measurements.jsx'))
const StructuralBalance = lazyDefault(() => import('@views/progress/StructuralBalance.jsx'))
const ProgressPhotos = lazyDefault(() => import('@views/progress/ProgressPhotos.jsx'))
const Muscles = lazyDefault(() => import('@views/exercises/Muscles.jsx'))
const SettingsRoute = lazyNamed('SettingsRoute', () => import('@views/settings/Settings.jsx'))
const AdminGuard = lazyDefault(() => import('@views/admin/AdminGuard.jsx'))
const GymPortalView = lazyDefault(() => import('@views/gym-portal/GymPortalView.jsx'))
const CoachChat = lazyDefault(() => import('@views/coaching/CoachChat.jsx'))
const CoachIntake = lazyDefault(() => import('@views/coaching/CoachIntake.jsx'))
const CoachProfileView = lazyDefault(() => import('@views/coaching/CoachProfileView.jsx'))
const CoachCaseStudiesView = lazyDefault(() => import('@views/coaching/CoachCaseStudiesView.jsx'))
const CoachChallengesView = lazyDefault(() => import('@views/coaching/CoachChallengesView.jsx'))
const CoachSetup = lazyDefault(() => import('@views/coaching/CoachSetup.jsx'))
const CoachTraineesView = lazyDefault(() => import('@views/coaching/CoachTraineesView.jsx'))
const ReferralView = lazyDefault(() => import('@views/referral/ReferralView.jsx'))
const CoachesListView = lazyDefault(() => import('@views/coaching/CoachesListView.jsx'))
const GymMembershipView = lazyDefault(() => import('@views/membership/GymMembershipView.jsx'))
const ReadinessDetailView = lazyDefault(() => import('@views/health/ReadinessDetailView.jsx'))
const SleepTrackerView = lazyDefault(() => import('@views/health/SleepTrackerView.jsx'))
const HealthConnectSleepView = lazyDefault(() => import('@views/health/HealthConnectSleepView.jsx'))
const SleepMetricDetailView = lazyDefault(() => import('@views/health/SleepMetricDetailView.jsx'))
const StepsDetailsView = lazyDefault(() => import('@views/health/StepsDetailsView.jsx'))
const HeartRateDetailsView = lazyDefault(() => import('@views/health/HeartRateDetailsView.jsx'))
const BloodOxygenDetailView = lazyDefault(() => import('@views/health/BloodOxygenDetailView.jsx'))
const SkinTemperatureDetailsView = lazyDefault(() => import('@views/health/SkinTemperatureDetailsView.jsx'))
const HealthRecordsDetailView = lazyDefault(() => import('@views/health/HealthRecordsDetailView.jsx'))
const FatBurnAnalyticsView = lazyDefault(() => import('@views/health/FatBurnAnalyticsView.jsx'))
const WomensHealthDetailView = lazyDefault(() => import('@views/health/WomensHealthDetailView.jsx'))
const WorkoutReportView = lazyDefault(() => import('@views/workout/WorkoutReportView.jsx'))
const AiAssistantView = lazyDefault(CORE_ROUTE_LOADERS['/assistant'])
const AddonsMarketplaceView = lazyDefault(() => import('@domains/addons/components/AddonsMarketplaceView.jsx'))
const AddonDetailView = lazyDefault(() => import('@domains/addons/components/AddonDetailView.jsx'))
const SubscriptionPlansView = lazyDefault(() => import('@domains/subscription/components/SubscriptionPlansView.jsx'))
const ArticlesView = lazyDefault(() => import('@domains/articles/components/ArticlesView.jsx'))
const ArticleDetailView = lazyDefault(() => import('@domains/articles/components/ArticleDetailView.jsx'))
const ChallengesView = lazyDefault(() => import('@views/challenges/ChallengesView.jsx'))
const ThirtyDayChallengesView = lazyDefault(() => import('@views/today/ThirtyDayChallengesView.jsx'))
const VideoCoursesView = lazyDefault(() => import('@views/courses/VideoCoursesView.jsx'))
const VideoCourseDetailView = lazyDefault(() => import('@views/courses/VideoCourseDetailView.jsx'))
const CoachVideoCoursesView = lazyDefault(() => import('@views/courses/CoachVideoCoursesView.jsx'))
const ShopListingView = lazyDefault(() => import('@views/shop/ShopListingView.jsx'))
const ProductDetailView = lazyDefault(() => import('@views/shop/ProductDetailView.jsx'))
const ShopOrdersView = lazyDefault(() => import('@views/shop/ShopOrdersView.jsx'))
const CoachShopView = lazyDefault(() => import('@views/shop/CoachShopView.jsx'))
const CharacterOnboardingView = lazyDefault(() => import('@views/companion/CharacterOnboardingView.jsx'))
const NutritionView = lazyDefault(() => import('@views/nutrition/NutritionView.jsx'))
const NutritionCareView = lazyDefault(() => import('@views/nutrition/NutritionCareView.jsx'))
const GuidedProgramsView = lazyDefault(() => import('@views/today/GuidedProgramsView.jsx'))
const GuidedProgramDetailView = lazyDefault(() => import('@views/today/GuidedProgramDetailView.jsx'))
const ToolsView = lazyDefault(() => import('@views/tools/ToolsView.jsx'))
const ToolDetailView = lazyDefault(() => import('@views/tools/ToolDetailView.jsx'))
const NutritionAnalyticsView = lazyDefault(() => import('@views/nutrition/NutritionAnalyticsView.jsx'))
const DietPlanView = lazyDefault(() => import('@views/nutrition/DietPlanView.jsx'))
const CalorieCounterView = lazyDefault(() => import('@views/nutrition/CalorieCounterView.jsx'))
const RecipesView = lazyDefault(() => import('@views/nutrition/RecipesView.jsx'))
const RecipeDetailView = lazyDefault(() => import('@views/nutrition/RecipeDetailView.jsx'))
const HydrationView = lazyDefault(() => import('@views/nutrition/HydrationView.jsx'))
const CaffeineView = lazyDefault(() => import('@views/nutrition/CaffeineView.jsx'))
const FastingView = lazyDefault(() => import('@views/nutrition/FastingView.jsx'))
const TemptationsView = lazyDefault(() => import('@views/nutrition/TemptationsView.jsx'))
const Glp1View = lazyDefault(() => import('@views/nutrition/Glp1View.jsx'))
const StravaView = lazyDefault(() => import('@views/addons/StravaView.jsx'))
const SolarView = lazyDefault(() => import('@domains/solar/components/SolarView.jsx'))
const SolarDirectoryView = lazyDefault(() => import('@views/solar/SolarDirectoryView.jsx'))
const SolarCoachDetailView = lazyDefault(() => import('@views/solar/SolarCoachDetailView.jsx'))
const NotificationsView = lazyDefault(() => import('@views/notifications/NotificationsView.jsx'))
const SocialProfileView = lazyDefault(() => import('@views/profile/SocialProfileView.jsx'))
const StreakMilestonesView = lazyDefault(() => import('@views/today/StreakMilestonesView.jsx'))

/** Everything behind the sign-in and onboarding gates: one place for the route table. */
export default function AppRoutes() {
  const navigate = useNavigate()
  const goHome = () => navigate('/home')
  const checkIn = useStore(s => s.checkIn)
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />
        <Route path="/welcome" element={<IntroOnboardingView />} />
        <Route path="/onboarding" element={<OnboardingQuestionnaireView onComplete={goHome} onSkip={goHome} />} />
        <Route path="/home" element={<Home />} />
        <Route path="/streak" element={<StreakMilestonesView />} />
        <Route path="/milestones" element={<Navigate to="/streak" replace />} />
        <Route path="/profile" element={<SocialProfileView />} />
        <Route path="/notifications" element={<NotificationsView />} />
        {/* Gym check-in — switched off in Settings, the route falls through to the
            catch-all redirect below. */}
        {checkIn !== false && <Route path="/checkin" element={<CheckIn />} />}
        <Route path="/membership" element={<GymMembershipView />} />
        <Route path="/plan" element={<Plan />} />
        <Route path="/plan/r/:id" element={<RoutineEdit />} />
        <Route path="/workout" element={<Workout />} />
        <Route path="/workout/detail/:id" element={<WorkoutReportView />} />
        <Route path="/workout/report/:id" element={<WorkoutReportView />} />
        <Route path="/stats" element={<Stats />} />
        <Route path="/history" element={<History />} />
        <Route path="/history/:id" element={<WorkoutReportView />} />
        <Route path="/library" element={<Library />} />
        <Route path="/muscles" element={<Muscles />} />
        <Route path="/structural-balance" element={<StructuralBalance />} />
        <Route path="/progress-photos" element={<ProgressPhotos />} />
        <Route path="/measurements" element={<Measurements />} />
        <Route path="/weight-trend" element={<WeightTrend />} />
        <Route path="/weight" element={<Navigate to="/weight-trend" replace />} />
        <Route path="/workout-burn" element={<WorkoutBurnDetail />} />
        <Route path="/calorie-burn" element={<Navigate to="/workout-burn" replace />} />
        <Route path="/daily-note" element={<DailyNotesView />} />
        <Route path="/nutrition" element={<NutritionView />} />
        <Route path="/nutrition-care" element={<NutritionCareView />} />
        <Route path="/home-programs" element={<GuidedProgramsView collectionId="home-stretch" />} />
        <Route path="/pain-relief" element={<GuidedProgramsView collectionId="pain-relief" />} />
        <Route path="/pain-relief/:programId" element={<GuidedProgramDetailView collectionId="pain-relief" />} />
        <Route path="/home-programs/:programId" element={<GuidedProgramDetailView collectionId="home-stretch" />} />
        <Route path="/tools" element={<ToolsView />} />
        <Route path="/tools/:toolId" element={<ToolDetailView />} />
        <Route path="/diet-plan" element={<DietPlanView />} />
        <Route path="/diet" element={<Navigate to="/diet-plan" replace />} />
        <Route path="/health" element={<HealthView />} />
        <Route path="/health/scores" element={<HealthView scoreDetails />} />
        <Route path="/health/records/:metric" element={<HealthRecordsDetailView />} />
        <Route path="/calories" element={<CalorieCounterView />} />
        <Route path="/recipes" element={<RecipesView />} />
        <Route path="/recipes/:id" element={<RecipeDetailView />} />
        <Route path="/nutrition-analytics" element={<NutritionAnalyticsView />} />
        <Route path="/hydration" element={<HydrationView />} />
        <Route path="/water" element={<Navigate to="/hydration" replace />} />
        <Route path="/caffeine" element={<CaffeineView />} />
        <Route path="/fasting" element={<FastingView />} />
        <Route path="/temptations" element={<TemptationsView />} />
        <Route path="/glp1" element={<Glp1View />} />
        <Route path="/strava" element={<StravaView />} />
        <Route path="/nutrition/temptations" element={<Navigate to="/temptations" replace />} />
        <Route path="/solar" element={<SolarView />} />
        <Route path="/solar/services" element={<SolarDirectoryView />} />
        <Route path="/solar/services/:id" element={<SolarCoachDetailView />} />
        <Route path="/sleep" element={<HealthConnectSleepView />} />
        <Route path="/sleep/manual" element={<SleepTrackerView />} />
        <Route path="/sleep/tracker" element={<SleepTrackerView />} />
        <Route path="/sleep/metric/:metricId" element={<SleepMetricDetailView />} />
        <Route path="/sleep/duration" element={<SleepMetricDetailView />} />
        <Route path="/sleep/continuity" element={<SleepMetricDetailView />} />
        <Route path="/sleep/timing" element={<SleepMetricDetailView />} />
        <Route path="/sleep/need" element={<SleepMetricDetailView />} />
        <Route path="/sleep/stress" element={<SleepMetricDetailView />} />
        <Route path="/sleep/recovery" element={<SleepMetricDetailView />} />
        <Route path="/steps" element={<StepsDetailsView />} />
        <Route path="/activity" element={<Navigate to="/steps" replace />} />
        <Route path="/heart" element={<HeartRateDetailsView />} />
        <Route path="/hrv" element={<Navigate to="/heart" replace />} />
        <Route path="/blood-oxygen" element={<BloodOxygenDetailView />} />
        <Route path="/oxygen" element={<Navigate to="/blood-oxygen" replace />} />
        <Route path="/spo2" element={<Navigate to="/blood-oxygen" replace />} />
        <Route path="/skin-temperature" element={<SkinTemperatureDetailsView />} />
        <Route path="/temperature" element={<Navigate to="/skin-temperature" replace />} />
        <Route path="/fat-burn" element={<FatBurnAnalyticsView />} />
        <Route path="/fatburn" element={<Navigate to="/fat-burn" replace />} />
        <Route path="/womens" element={<WomensHealthDetailView />} />
        <Route path="/womens-health" element={<Navigate to="/womens" replace />} />
        <Route path="/cycle" element={<Navigate to="/womens" replace />} />
        <Route path="/readiness" element={<ReadinessDetailView />} />
        <Route path="/recovery" element={<Navigate to="/readiness" replace />} />
        <Route path="/challenges" element={<ChallengesView />} />
        <Route path="/thirty-day-challenges" element={<ThirtyDayChallengesView />} />
        <Route path="/video-courses" element={<VideoCoursesView />} />
        <Route path="/video-courses/:id" element={<VideoCourseDetailView />} />
        <Route path="/shop" element={<ShopListingView />} />
        <Route path="/shop/orders" element={<ShopOrdersView />} />
        <Route path="/shop/:id" element={<ProductDetailView />} />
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
        <Route path="/coaches/:id/case-studies" element={<CoachCaseStudiesView />} />
        <Route path="/coaches/:id/challenges" element={<CoachChallengesView />} />
        <Route path="/coaches/:id/courses" element={<CoachVideoCoursesView />} />
        <Route path="/settings/coaches" element={<CoachesListView />} />
        <Route path="/referral" element={<ReferralView />} />
        <Route path="/settings/referral" element={<ReferralView />} />
        <Route path="/settings" element={<SettingsRoute />} />
        <Route path="/settings/:page" element={<SettingsRoute />} />
        {/* The Coach screens gate themselves on the instance config; the routes exist
            unconditionally so a deep link from a notification lands somewhere sane
            rather than on the catch-all. */}
        <Route path="/coach/trainees" element={<CoachTraineesView />} />
        <Route path="/coach/shop" element={<CoachShopView />} />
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
    </Suspense>
  )
}
