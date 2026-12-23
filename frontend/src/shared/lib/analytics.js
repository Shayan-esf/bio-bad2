/* Lazy-loaded PostHog product analytics wrapper.
   Zero domain coupling; dynamically imports `posthog-js` only when a project key is configured
   so unconfigured/self-hosted builds stay telemetry-free and startup bundle budgets stay intact. */

const MAX_PENDING_QUEUE = 50
const DEFAULT_UI_HOST = 'https://us.posthog.com'

let client = null
let initPromise = null
let activeKey = ''
let identifiedId = null
const pendingQueue = []

function enqueue(fn) {
  if (client) {
    try { fn(client) } catch { /* analytics must never break app flow */ }
    return
  }
  if (pendingQueue.length >= MAX_PENDING_QUEUE) pendingQueue.shift()
  pendingQueue.push(fn)
}

function flushQueue(ph) {
  while (pendingQueue.length) {
    const fn = pendingQueue.shift()
    try { fn(ph) } catch { /* ignore individual analytics errors */ }
  }
}

/** Resolve the PostHog ingest host for web subpath or Capacitor mobile builds. */
export function resolveAnalyticsHost(rawHost, { appBase = '/', serverUrl = '', mobile = false } = {}) {
  const host = String(rawHost || '/api/analytics').trim()
  if (/^https?:\/\//i.test(host)) return host.replace(/\/+$/, '')
  const normalizedPath = host.startsWith('/') ? host : `/${host}`
  if (mobile) {
    const base = String(serverUrl || '').trim().replace(/\/+$/, '')
    return base ? `${base}${normalizedPath}` : 'https://us.i.posthog.com'
  }
  const base = String(appBase || '/').replace(/\/+$/, '')
  return `${base}${normalizedPath}`
}

/** Initialize PostHog once with lazy SDK loading. Safe to call multiple times. */
export function initAnalytics({ key, host, uiHost, platform = 'web' } = {}) {
  const cleanKey = String(key || '').trim()
  if (!cleanKey) return Promise.resolve(false)
  if (activeKey === cleanKey && (client || initPromise)) return initPromise || Promise.resolve(true)

  activeKey = cleanKey
  initPromise = import('posthog-js')
    .then(mod => {
      const ph = mod.default || mod
      if (!ph || typeof ph.init !== 'function') return false
      ph.init(cleanKey, {
        api_host: host || '/api/analytics',
        ui_host: uiHost || DEFAULT_UI_HOST,
        capture_pageview: false,
        capture_pageleave: true,
        autocapture: true,
        person_profiles: 'identified_only',
        persistence: 'localStorage+cookie',
        loaded: instance => {
          instance.register({ platform })
        },
      })
      client = ph
      flushQueue(ph)
      return true
    })
    .catch(() => {
      activeKey = ''
      initPromise = null
      return false
    })
  return initPromise
}

/** Whether PostHog has been initialized (or is currently loading). */
export function isAnalyticsEnabled() {
  return Boolean(activeKey)
}

/** Capture a custom product event. No-ops safely when analytics is disabled. */
export function trackEvent(eventName, properties) {
  if (!activeKey || typeof eventName !== 'string' || !eventName.trim()) return
  const props = properties && typeof properties === 'object' ? properties : undefined
  enqueue(ph => ph.capture(eventName.trim(), props))
}

/** Capture a route-level pageview (works cleanly with HashRouter). */
export function trackPageView(pathname, extra) {
  if (!activeKey) return
  const route = String(pathname || '/').trim() || '/'
  const origin = typeof window !== 'undefined' && window.location ? window.location.origin : ''
  const currentUrl = origin ? `${origin}/#${route}` : route
  enqueue(ph => ph.capture('$pageview', {
    $current_url: currentUrl,
    route,
    ...(extra && typeof extra === 'object' ? extra : {}),
  }))
}

/** Identify a signed-in user with non-PII traits only. */
export function identifyUser(user, traits = {}) {
  if (!activeKey || !user?.id) return
  const uid = String(user.id)
  if (identifiedId === uid) return
  identifiedId = uid
  const safeTraits = {
    role: user.role || (user.admin ? 'admin' : 'member'),
    is_admin: Boolean(user.admin),
    ...(traits && typeof traits === 'object' ? traits : {}),
  }
  enqueue(ph => ph.identify(uid, safeTraits))
}

/** Reset identity on sign-out so subsequent anonymous events are not tied to the previous user. */
export function resetAnalytics() {
  if (!activeKey) return
  identifiedId = null
  enqueue(ph => ph.reset())
}

/** Test-only reset helper to clear module state between unit tests. */
export function _resetAnalyticsStateForTest() {
  client = null
  initPromise = null
  activeKey = ''
  identifiedId = null
  pendingQueue.length = 0
}
