// The gym the demo pass is built from, chosen in Admin → باشگاه‌های همکار.
// Kept outside the synced state (S) on purpose: the server owns this choice, and writing it
// into a profile would mark every device dirty for a value nobody edited there.
const KEY = 'biopod_sample_gym_v1'

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

let current = read()
const listeners = new Set()

export function getSampleGym() {
  return current
}

export function setSampleGym(gym) {
  const next = gym && typeof gym === 'object' ? gym : null
  if (next === current) return
  current = next
  try {
    if (next) localStorage.setItem(KEY, JSON.stringify(next))
    else localStorage.removeItem(KEY)
  } catch {
    /* storage can be unavailable (private mode, tests) — the in-memory copy still works */
  }
  listeners.forEach(fn => fn())
}

export function subscribeSampleGym(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export async function loadSampleGym() {
  try {
    const { api } = await import('@shared/api/api.js')
    const res = await api('/api/gyms/sample')
    setSampleGym(res?.sample || null)
  } catch {
    /* older server or offline: the shipped demo stays */
  }
}
