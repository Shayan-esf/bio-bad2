// First run of a new account: the app tour is owed once, before the profile questionnaire is
// filled in. The marker lives on the device (like every other first-run choice here), so a
// reload, a back button or a closed tab cannot skip the tour, and a tour finished once is never
// forced again. `Settings → مدیریت و کنترل سرور` reopens it as a preview; that is a plain route
// (`/welcome?replay=1`) and never touches these keys.
const PENDING = 'biopod_intro_pending_'
const SEEN = 'biopod_intro_seen_'
// Written by the first version of the sheet modal, before this module existed. Read only.
const LEGACY_SEEN = 'biopod_intro_seen'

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
