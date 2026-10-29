// @vitest-environment happy-dom
// Each <domain>/components folder publishes one barrel — its public API. Files inside a
// components/ folder import each other directly and never through a barrel (that is what keeps
// the barrels free of cycles), so nothing else holds them to their exports: this does. The
// shared primitives, charts and QR widgets live in shared/ui, pinned by its own barrels test.
import { describe, expect, it } from 'vitest'

import * as app from '../../app/components/index.js'
import * as media from '../../domains/media/components/index.js'
import * as sync from '../../domains/sync/components/index.js'
import * as auth from '../../domains/auth/components/index.js'
import * as workout from '../../domains/workout/components/index.js'
import * as exercises from '../../domains/exercises/components/index.js'
import * as plan from '../../domains/plan/components/index.js'

const barrels = { app, media, sync, auth, workout, exercises, plan }

// What the screens outside components/ actually reach for, module by module. A rename here is a
// breaking change for every importer, so it has to be a deliberate one.
const WANTED = {
  app: ['TabBar', 'Toast', 'TimerFlash', 'Modals', 'ErrorBoundary', 'afterScrollRestore', 'scrollRestorePending'],
  media: [
    'Media', 'Thumb', 'autoplayMuted', 'CustomMedia', 'CustomThumb', 'MediaView', 'LinkCard',
    'useMediaUrl', 'openExternal', 'CustomMediaField', 'useMediaPicker', 'mediaErrorText',
    'WorkoutMediaSection', 'workoutMediaCount', 'serverTakesWorkoutMedia', 'openWorkoutMediaViewer',
    'WorkoutMediaViewer', 'WorkoutThumb', 'hasWorkoutMedia',
  ],
  sync: [
    'SyncBanner', 'PENDING_GRACE_MS', 'useConnectionTrouble', 'showsConnection', 'showsLocalLine',
    'hostOf', 'connectionView', 'actionLabel', 'syncNowWithToast', 'pairAgain', 'connectServer',
    'signInAgain', 'passkeySignIn', 'leaveServer', 'OwedSheet', 'ServerSyncSection', 'KeptChangesRows',
    'BackupFolderRow', 'useBackupFolder', 'autoBackupSubtitle',
  ],
  auth: [
    'MIN_PASSWORD', 'passwordOn', 'foldEmail', 'looksLikeEmail', 'passwordError',
    'PasswordSignInSheet', 'openPasswordSignIn', 'PasswordRegisterForm', 'openPasswordRegister',
    'ProveOwner', 'notReached', 'useAgainOnceReached', 'PasswordRow', 'PasswordSheet',
    'EmailRow', 'EmailSheet',
    'passkeyError', 'usePasskeys', 'PasskeysRow', 'DeviceLinkRow', 'PasskeysSheet',
    'DeviceLinkSheet', 'DeviceLinkRedeemSheet', 'openDeviceLinkRedeem',
  ],
  workout: ['RestTimer', 'adjustRestSheet', 'applyRestLeft', 'WorkoutChips', 'WorkoutScrollAnchor', 'WorkoutSettings', 'workoutSettingsSheet'],
  exercises: ['MuscleExplorer', 'ExerciseViewToggle', 'ExerciseFilterSheet', 'openExerciseFilterSheet', 'bodyPartIcon', 'equipmentIcon'],
  plan: ['PlanImportModal', 'QueueRow'],
}

describe('the components barrels', () => {
  for (const [name, wanted] of Object.entries(WANTED)) {
    it(`${name}/ publishes what the screens import`, () => {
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
