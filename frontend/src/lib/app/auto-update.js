import { MOBILE } from './mobile.js'

const RELOAD_KEY = 'opengym_last_auto_update_reload'
const MIN_RELOAD_INTERVAL_MS = 15_000
const POLL_INTERVAL_MS = 3 * 60 * 1000 // Check every 3 minutes

/**
 * Triggers a page reload while preventing reload loops.
 */
export function triggerAutoReload(reason = 'update') {
  if (typeof window === 'undefined') return false
  try {
    const last = parseInt(sessionStorage.getItem(RELOAD_KEY) || '0', 10)
    const now = Date.now()
    if (now - last < MIN_RELOAD_INTERVAL_MS) {
      console.warn(`[AutoUpdate] Reload throttled (${reason})`)
      return false
    }
    sessionStorage.setItem(RELOAD_KEY, String(now))
  } catch {
    // sessionStorage disabled or unavailable
  }

  console.info(`[AutoUpdate] Reloading app for new version (${reason})`)
  window.location.reload()
  return true
}

/**
 * Fetches the deployed version metadata from version.json.
 */
export async function fetchRemoteVersion() {
  if (typeof window === 'undefined') return null
  try {
    const res = await fetch(`version.json?_t=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' }
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}

/**
 * Checks if deployed version differs from current running version.
 */
export async function checkAndApplyWebUpdate() {
  const remote = await fetchRemoteVersion()
  if (!remote) return false

  const currentVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : null
  if (!currentVersion) return false

  // Version changed
  if (remote.version && remote.version !== currentVersion) {
    return triggerAutoReload(`version-bump:${currentVersion}->${remote.version}`)
  }

  return false
}

/**
 * Initializes automatic update listeners for Web & PWA:
 * 1. Service Worker controller change (skipWaiting + clients.claim)
 * 2. Vite dynamic import failure (vite:preloadError on stale chunks)
 * 3. Tab visibility change check
 * 4. Periodic background polling
 */
let initialized = false
export function initWebAutoUpdate() {
  if (MOBILE || initialized || typeof window === 'undefined') return
  initialized = true

  // 1. Service Worker update event
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      triggerAutoReload('sw-controllerchange')
    })
  }

  // 2. Vite chunk preload failure handling (happens when deploy replaces hashed chunks)
  window.addEventListener('vite:preloadError', (event) => {
    console.warn('[AutoUpdate] Dynamic import failed on stale chunk. Reloading page...', event)
    triggerAutoReload('vite:preloadError')
  })

  // 3. Tab visibility change check
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkAndApplyWebUpdate()
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistration().then(reg => reg?.update()).catch(() => {})
      }
    }
  })

  // 4. Initial delayed check and periodic polling
  setTimeout(checkAndApplyWebUpdate, 10_000)
  setInterval(() => {
    checkAndApplyWebUpdate()
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then(reg => reg?.update()).catch(() => {})
    }
  }, POLL_INTERVAL_MS)
}
