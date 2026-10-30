// P5 ratchet: view pages stay decomposed. A view file over the cap must be listed in ALLOWED
// with the date and the reason; the list only ever shrinks. New pages start under the cap.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..')

const CAP = 800

// Split in P5 (2026-10-30). These are the pre-P5 pages minus what has been extracted since;
// each entry is a known debt, not a target size. Remove an entry only by splitting the file.
const ALLOWED = new Set([
  'src/views/settings/Settings.jsx',          // account/settings pages; SettingsRoot split out, rest is page matrix
  'src/views/assistant/AiAssistantView.jsx',  // chat screen; message/card renderers split out
  'src/views/coaching/CoachTraineesView.jsx', // trainees/classes screen; demo data split out
  'src/views/workout/WorkoutActive.jsx',      // the live session screen itself (one coherent component)
  'src/views/membership/GymMembershipView.jsx',
  'src/views/admin/tabs/AdminArticlesTab.jsx',
  'src/views/admin/tabs/ExerciseFormModal.jsx', // the admin exercise form (moved out of the tab)
  'src/views/admin/tabs/AdminAnnouncementsTab.jsx',
  'src/views/admin/tabs/AdminCoachesTab.jsx',
  'src/views/settings/components/ProfileFieldEditSheet.jsx',
  'src/views/admin/Admin.jsx',
  'src/views/admin/tabs/AdminRoutinesTab.jsx',
  'src/views/admin/AdminSubscription.jsx',
  'src/views/auth/OnboardingQuestionnaireView.jsx',
  'src/views/admin/tabs/AdminExercisesTab.jsx',
  'src/views/subscription/SubscriptionPlansView.jsx',
  'src/views/settings/SettingsRoot.jsx',
  'src/views/admin/tabs/AdminInAppCardsTab.jsx',
  'src/views/admin/tabs/AdminCouponsTab.jsx',
  'src/views/workout/WorkoutBlock.jsx',
  'src/views/admin/tabs/AdminAdminsTab.jsx',
  'src/views/admin/tabs/AdminAnalyticsTab.jsx',
])

const files = []
const walk = dir => {
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name)
    if (ent.isDirectory()) walk(p)
    else if (ent.name.endsWith('.jsx') && !ent.name.includes('.test.')) files.push(path.relative(ROOT, p).split(path.sep).join('/'))
  }
}
walk(path.join(ROOT, 'src/views'))

describe('view file size ratchet', () => {
  it('no view page exceeds the cap unless explicitly allowed', () => {
    const bad = []
    for (const rel of files) {
      if (rel.includes('.test.')) continue
      const lines = readFileSync(path.join(ROOT, rel), 'utf8').split('\n').length
      if (lines > CAP && !ALLOWED.has(rel)) bad.push(`${rel} (${lines} > ${CAP})`)
    }
    expect(bad).toEqual([])
  })
  it('the allow-list names files that still exist', () => {
    const missing = [...ALLOWED].filter(rel => !files.includes(rel))
    expect(missing).toEqual([])
  })
})
