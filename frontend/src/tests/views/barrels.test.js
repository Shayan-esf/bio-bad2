// @vitest-environment happy-dom
// Each folder under views/ publishes one barrel — its public API; `app/routes.jsx` mounts the
// pages through it. Files inside views/ import each other directly and never through a barrel
// (that is what keeps the barrels free of cycles), and this test pins every export a barrel
// claims to publish, so dropping one is a deliberate change rather than a silent one.
import { describe, expect, it } from 'vitest'

import * as admin from '../../views/admin/index.js'
import * as articles from '../../views/articles/index.js'
import * as assistant from '../../views/assistant/index.js'
import * as auth from '../../views/auth/index.js'
import * as challenges from '../../views/challenges/index.js'
import * as coaching from '../../views/coaching/index.js'
import * as companion from '../../views/companion/index.js'
import * as exercises from '../../views/exercises/index.js'
import * as health from '../../views/health/index.js'
import * as membership from '../../views/membership/index.js'
import * as nutrition from '../../views/nutrition/index.js'
import * as plan from '../../views/plan/index.js'
import * as progress from '../../views/progress/index.js'
import * as settings from '../../views/settings/index.js'
import * as subscription from '../../views/subscription/index.js'
import * as today from '../../views/today/index.js'
import * as workout from '../../views/workout/index.js'

const barrels = {
  admin, articles, assistant, auth, challenges, coaching, companion, exercises, health,
  membership, nutrition, plan, progress, settings, subscription, today, workout,
}

// What each barrel publishes, name by name. A rename here is a breaking change for any
// importer, so it has to be a deliberate one.
const WANTED = {
  admin: ['Admin', 'AdminCoach', 'headersToText', 'parseHeadersText'],
  articles: ['ArticlesView', 'ArticleDetailView'],
  assistant: ['AiAssistantView'],
  auth: ['Login', 'MobileOnboarding', 'ConnectSheet', 'CfAccessSheet', 'plainHttp'],
  challenges: ['ChallengesView'],
  coaching: ['CoachChat', 'CoachIntake', 'CoachSetup', 'CoachTraineesView'],
  companion: ['CharacterOnboardingView'],
  exercises: ['Library', 'Muscles'],
  health: [
    'HealthView',
    'SleepTrackerView',
    'HealthConnectSleepView',
    'ReadinessDetailView',
    'HeartRateDetailsView',
    'BloodOxygenDetailView',
    'WomensHealthDetailView',
    'SkinTemperatureDetailsView',
    'SleepMetricDetailView',
    'StepsDetailsView',
    'FatBurnAnalyticsView',
  ],
  membership: ['GymMembershipView'],
  nutrition: [
    'NutritionAnalyticsView', 'NutritionView', 'DietPlanView',
    'CalorieCounterView', 'HydrationView', 'CaffeineView',
  ],
  plan: [
    'Plan', 'deleteRoutineWithUndo', 'undoDeleteRoutine',
    'RoutineEdit', 'ROUTINE_LONG_PRESS_MS', 'ROUTINE_DRAG_SLOP',
    'reorderRoutineUnit', 'removeRoutineExercise', 'undoRemoveRoutineExercise',
  ],
  progress: [
    'Stats', 'History', 'historyRows',
    'Measurements', 'measurementLogSheet', 'manageMeasurementsSheet',
    'ProgressPhotos', 'progressPhotosOf', 'groupByDate', 'daysBetween',
    'todaysWorkout', 'openProgressCompare',
    'StructuralBalance', 'WeightTrend',
  ],
  settings: [
    'Settings', 'SettingsRoute', 'RestSoundSheet', 'pickRestSound',
    'PAGES', 'PAGE_IDS', 'ROOT_GROUPS', 'SEARCH',
    'pageVisible', 'searchSettings', 'pageTrail', 'fold',
  ],
  today: ['Home', 'CheckIn', 'DailyNotesView', 'moveGymCard', 'openAddCard', 'openEditCard'],
  subscription: ['SubscriptionManagementView', 'SubscriptionPlansView'],
  workout: [
    'Workout', 'setNumberAt', 'deleteActiveSet', 'undoDeleteSet',
    'copyActiveSet', 'removeActiveExercise',
    'FocusView',
  ],
}

describe('the views barrels', () => {
  for (const [name, wanted] of Object.entries(WANTED)) {
    it(`${name}/ publishes every name it claims to`, () => {
      for (const key of wanted) {
        expect(barrels[name][key], `${name}/index.js is missing \`${key}\``).toBeDefined()
      }
    })
  }

  it('never re-exports a default, so no module can accidentally bind the wrong one', () => {
    for (const [name, mod] of Object.entries(barrels)) {
      expect(mod.default, `${name}/index.js has a default export`).toBeUndefined()
    }
  })
})
