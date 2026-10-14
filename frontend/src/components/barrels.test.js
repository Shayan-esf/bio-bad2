// @vitest-environment happy-dom
// Each folder under components/ publishes one barrel — its public API. Files inside
// components/ import each other directly and never through a barrel (that is what keeps the
// barrels free of cycles), so nothing else holds them to their exports: this does.
import { describe, expect, it } from 'vitest'

import * as ui from './ui/index.js'
import * as app from './app/index.js'
import * as media from './media/index.js'
import * as charts from './charts/index.js'
import * as sync from './sync/index.js'
import * as auth from './auth/index.js'
import * as workout from './workout/index.js'
import * as exercises from './exercises/index.js'
import * as qr from './qr/index.js'
import * as plan from './plan/index.js'

const barrels = { ui, app, media, charts, sync, auth, workout, exercises, qr, plan }

// What the screens outside components/ actually reach for, module by module. A rename here is a
// breaking change for every importer, so it has to be a deliberate one.
const WANTED = {
  ui: [
    'Icon', 'ICON_NAMES', 'Button', 'Row', 'Section', 'Switch', 'Segmented', 'SelectRow',
    'MultiSelectRow', 'TextField', 'TextArea', 'SearchField', 'NumberField', 'Stepper', 'Slider',
    'Check', 'bindUI', 'numWidthCh', 'SLIDER_GRAB_PX',
    'Elapsed', 'DurationWheel', 'durationSheet', 'WHEEL_ITEM', 'SETTLE_MS',
    'SwipeRow', 'SwipeCards', 'cardAxis', 'cardCommits',
  ],
  app: ['TabBar', 'Toast', 'TimerFlash', 'Modals', 'ErrorBoundary', 'afterScrollRestore', 'scrollRestorePending'],
  media: [
    'Media', 'Thumb', 'autoplayMuted', 'CustomMedia', 'CustomThumb', 'MediaView', 'LinkCard',
    'useMediaUrl', 'openExternal', 'CustomMediaField', 'useMediaPicker', 'mediaErrorText',
    'WorkoutMediaSection', 'workoutMediaCount', 'serverTakesWorkoutMedia', 'openWorkoutMediaViewer',
    'WorkoutMediaViewer', 'WorkoutThumb', 'hasWorkoutMedia',
  ],
  charts: ['LineChart', 'Heatmap', 'BodyMap', 'BodyMapLegend'],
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
  qr: ['QrCanvas', 'CameraScan'],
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
