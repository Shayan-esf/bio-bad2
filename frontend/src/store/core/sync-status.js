// Pure sync-status & error classification helpers extracted from useStore.js.
import { SYNCED_FP_KEY } from './state.js'

export const statusOf = (x, user) =>
  x.auth ? 'auth'
    : !user ? 'local'
      : x.offline ? 'offline'
        : x.lastError ? 'error'
          : x.held ? 'held'
            : x.pending ? 'pending'
              : 'ok'

export const sameError = (a, b) => (a && b ? a.status === b.status && a.code === b.code : a === b)
export const isNetworkError = e => Boolean(e && e.status == null)
export const refused = e => e?.status === 401 || e?.code === 'not-paired'

export function readFingerprint() {
  try { return JSON.parse(localStorage.getItem(SYNCED_FP_KEY)) } catch { return null }
}
