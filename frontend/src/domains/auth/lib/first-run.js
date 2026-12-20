// First run of a new account: the app tour is owed once, before the profile questionnaire is
// filled in. The marker lives on the device (like every other first-run choice here), so a
// reload, a back button or a closed tab cannot skip the tour, and a tour finished once is never
// forced again. `Settings → مدیریت و کنترل سرور` reopens it as a preview; that is a plain route
// (`/welcome?replay=1`) and never touches these keys.
const PENDING = 'biopod_intro_pending_'
const SEEN = 'biopod_intro_seen_'
// Written by the first version of the sheet modal, before this module existed. Read only.
const LEGACY_SEEN = 'biopod_intro_seen'
const QUESTIONNAIRE_PENDING = 'biopod_questionnaire_pending_'
const CHECKLIST_ACTIVE = 'biopod_onboarding_checklist_active_'
const CHECKLIST_DONE = 'biopod_onboarding_checklist_done_'

const storage = () => {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

const read = key => {
  try {
    const store = storage()
    return store ? store.getItem(key) : null
  } catch {
    return null
  }
}

const write = (key, value) => {
  try {
    const store = storage()
    if (!store) return
    if (value == null) store.removeItem(key)
    else store.setItem(key, value)
  } catch {
    // Private mode or a full quota: the tour simply is not remembered here.
  }
}

/** A profile was just created on this device: the tour is owed until it is finished. */
export function markAppIntroPending(userId) {
  if (!userId) return
  write(PENDING + userId, '1')
  write(QUESTIONNAIRE_PENDING + userId, '1')
  write(CHECKLIST_ACTIVE + userId, '1')
}

export function markQuestionnairePending(userId) {
  if (!userId) return
  write(QUESTIONNAIRE_PENDING + userId, '1')
}

export function clearQuestionnairePending(userId) {
  if (!userId) return
  write(QUESTIONNAIRE_PENDING + userId, null)
}

export function isQuestionnairePending(userId) {
  if (!userId) return false
  return read(QUESTIONNAIRE_PENDING + userId) === '1'
}

/** Marks first-login tour + mandatory questionnaire if this account has never completed onboarding. */
export function markFirstLoginOnboardingIfNeeded(userId, S) {
  if (!userId) return false
  if (hasSeenAppIntro(userId) || isAppIntroPending(userId)) return false
  const p = S?.profile
  const hasProfileProgress = Boolean(
    p?.quickAnalysisDone ||
    p?.fullAnalysisDone ||
    p?.deepProfileDone ||
    p?.onboardingDone ||
    (S?.workouts?.length || 0) > 0 ||
    (S?.routines?.length || 0) > 0
  )
  if (hasProfileProgress) return false
  markAppIntroPending(userId)
  return true
}

export function isAppIntroPending(userId) {
  if (!userId) return false
  return read(PENDING + userId) === '1'
}

export function markAppIntroSeen(userId) {
  if (!userId) return
  write(PENDING + userId, null)
  write(SEEN + userId, 'true')
  write(LEGACY_SEEN, 'true')
}

export function hasSeenAppIntro(userId) {
  if (!userId) return false
  return read(SEEN + userId) === 'true' || read(LEGACY_SEEN) === 'true'
}

export function isOnboardingChecklistActive(userId) {
  if (!userId) return false
  return read(CHECKLIST_ACTIVE + userId) === '1'
}

export function isOnboardingChecklistDone(userId) {
  if (!userId) return false
  return read(CHECKLIST_DONE + userId) === 'true'
}

export function markOnboardingChecklistDone(userId) {
  if (!userId) return
  write(CHECKLIST_ACTIVE + userId, null)
  write(CHECKLIST_DONE + userId, 'true')
}
