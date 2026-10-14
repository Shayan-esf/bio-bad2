// @vitest-environment happy-dom
// Each folder under views/ publishes one barrel — its public API. Files inside views/ import
// each other directly and never through a barrel (that is what keeps the barrels free of
// cycles), and nothing outside views/ imports them yet; this is the contract for the day
// something does, and it pins every export the barrels claim to publish.
import { describe, expect, it } from 'vitest'

import * as admin from './admin/index.js'
import * as auth from './auth/index.js'
import * as coach from './coach/index.js'
import * as exercises from './exercises/index.js'
import * as plan from './plan/index.js'
import * as progress from './progress/index.js'
import * as settings from './settings/index.js'
import * as today from './today/index.js'
import * as workout from './workout/index.js'

const barrels = { admin, auth, coach, exercises, plan, progress, settings, today, workout }

// What each barrel publishes, name by name. A rename here is a breaking change for any
// importer, so it has to be a deliberate one.
const WANTED = {
  admin: ['Admin', 'AdminCoach', 'headersToText', 'parseHeadersText'],
  auth: ['Login', 'MobileOnboarding', 'ConnectSheet', 'CfAccessSheet', 'plainHttp'],
  coach: ['CoachChat', 'CoachIntake', 'CoachSetup'],
  exercises: ['Library', 'Muscles'],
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
    'StructuralBalance',
  ],
  settings: [
    'Settings', 'SettingsRoute', 'RestSoundSheet', 'pickRestSound',
    'PAGES', 'PAGE_IDS', 'ROOT_GROUPS', 'SEARCH',
    'pageVisible', 'searchSettings', 'pageTrail', 'fold',
  ],
  today: ['Home', 'CheckIn', 'moveGymCard', 'openAddCard', 'openEditCard'],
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
