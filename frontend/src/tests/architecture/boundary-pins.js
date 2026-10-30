// The pinned boundary exceptions, shared between boundaries.test.js (the enforceable contract)
// and eslint.config.js (the editor-time mirror). One source of truth so the two cannot drift.
// Each entry is "src/file :: specifier" (or a resolved target for the deep-jsx rule) and carries
// its reason in boundaries.test.js.

// shared/ may import these domain values (i18n catalogues, subscription tiers, profile seed…).
export const SHARED_DOMAIN_PINS = [
  'src/shared/lib/i18n/i18n-core.js :: @domains/exercises/lib/catalogue-langs.js',
  'src/shared/lib/i18n/format.js :: @domains/subscription/lib/subscription.js',
  'src/shared/api/cf-access.js :: @domains/coaching/lib/coach/coach-secrets.js',
  'src/shared/lib/nutrition/calorie-dataset.js :: @domains/nutrition/features/calories/high_protein_foods.json',
  'src/shared/lib/profile/profile-sync.js :: @domains/companion/store/companion-store.js',
  'src/shared/ui/CalendarMonthModal.jsx :: @domains/workout/lib/day-notes.js',
  'src/shared/ui/DateStrip.jsx :: @domains/workout/lib/day-notes.js',
  'src/shared/ui/DurationWheel.jsx :: @domains/workout/lib/progression/duration.js',
  'src/shared/ui/ChangelogModal.jsx :: @domains/subscription/lib/subscription.js',
  'src/shared/ui/UserExclusiveBadge.jsx :: @domains/badges/lib/exclusiveBadges.js',
  'src/shared/ui/charts/BodyMap.jsx :: @domains/exercises/lib/body-paths.js',
  'src/shared/ui/charts/BodyMap.jsx :: @domains/exercises/lib/muscles.js',
  'src/shared/ui/charts/Heatmap.jsx :: @domains/workout/lib/day-notes.js',
  'src/shared/ui/charts/Heatmap.jsx :: @domains/workout/lib/history/history.js',
  'src/shared/api/cf-access.test.js :: @domains/sync/lib/remote.js',
  'src/shared/lib/i18n/i18n-core.test.js :: @domains/exercises/lib/exercises-data.js',
  'src/shared/lib/i18n/locale-coverage.test.js :: @domains/exercises/lib/exercises.js',
  'src/shared/lib/i18n/pt-br-instructions.test.js :: @domains/exercises/lib/exercises-data.js',
  'src/shared/lib/i18n/zh-tw-instructions.test.js :: @domains/exercises/lib/exercises-data.js',
  'src/shared/lib/nutrition/calorie-dataset.test.js :: @domains/nutrition/features/calories/calorie-model.js',
  'src/shared/lib/nutrition/calorie-dataset.test.js :: @domains/nutrition/lib/diet/diet-service.js',
  'src/shared/ui/charts/BodyMap.test.jsx :: @domains/exercises/lib/body-paths.js',
  'src/shared/ui/charts/Heatmap.test.jsx :: @domains/workout/lib/history/history.js',
]

// A domain may render these views (connection sheets from the sign-in page, trial onboarding).
export const DOMAIN_VIEW_PINS = [
  'src/domains/sync/components/ServerSync.jsx :: @views/auth/MobileOnboarding.jsx',
  'src/domains/sync/components/ServerSync.leave.test.jsx :: @views/auth/MobileOnboarding.jsx',
  'src/domains/sync/components/ServerSync.media.test.jsx :: @views/auth/MobileOnboarding.jsx',
  'src/domains/sync/components/SyncBanner.test.jsx :: @views/auth/MobileOnboarding.jsx',
  'src/domains/today/features/trial-program/TodayTrialProgramCard.jsx :: @views/auth/OnboardingQuestionnaireView.jsx',
]

// views/ may import these app modules outside @app/lib glue (the scroll-restore handshake).
export const VIEW_APP_PINS = [
  'src/views/workout/WorkoutActive.jsx :: @app/components/Modals.jsx',
  'src/views/workout/Workout.sheet-scroll.test.jsx :: @app/components/Modals.jsx',
  'src/views/progress/Stats.recovery.test.jsx :: @app/components/Modals.jsx',
  'src/views/workout/Workout.superset-scroll.test.jsx :: @app/components/Modals.jsx',
]
