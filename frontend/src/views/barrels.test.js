// @vitest-environment happy-dom
// Each folder under views/ publishes one barrel — its public API; `app/routes.jsx` mounts the
// pages through it. Files inside views/ import each other directly and never through a barrel
// (that is what keeps the barrels free of cycles), and this test pins every export a barrel
// claims to publish, so dropping one is a deliberate change rather than a silent one.
import { describe, expect, it } from 'vitest'

import * as admin from './admin/index.js'
import * as articles from './articles/index.js'
import * as assistant from './assistant/index.js'
import * as auth from './auth/index.js'
import * as challenges from './challenges/index.js'
import * as coaching from './coaching/index.js'
import * as companion from './companion/index.js'
import * as exercises from './exercises/index.js'
import * as health from './health/index.js'
import * as membership from './membership/index.js'
import * as nutrition from './nutrition/index.js'
import * as plan from './plan/index.js'
import * as progress from './progress/index.js'
import * as settings from './settings/index.js'
import * as subscription from './subscription/index.js'
import * as today from './today/index.js'
import * as workout from './workout/index.js'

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
  health: ['HealthView', 'SleepTrackerView', 'ReadinessDetailView'],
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
