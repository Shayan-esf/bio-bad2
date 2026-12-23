import { artBucket } from './art-bucket.js'

const cache = new Map()
const inflight = new Map()
const retry = new Map()
const maxWeight = 4 * 1024 * 1024
let weight = 0

function keep(key, map) {
  const bytes = JSON.stringify(map).length * 2
  if (bytes > maxWeight) return
  while (cache.size >= 8 || weight + bytes > maxWeight) {
    const oldest = cache.keys().next().value
    weight -= cache.get(oldest).bytes
    cache.delete(oldest)
  }
  cache.set(key, { map, bytes })
  weight += bytes
}

/** Share each bucket's in-flight request. Retry metadata has at most 128 keys. */
export function loadArtFallback({ exerciseId = '', now = Date.now, online = false } = {}) {
  const key = artBucket(exerciseId)
  if (cache.has(key)) {
    const entry = cache.get(key)
    cache.delete(key)
    cache.set(key, entry)
    return Promise.resolve({ ok: true, map: entry.map })
  }
  if (inflight.has(key)) return inflight.get(key)
  const previous = retry.get(key)
  if (!online && previous?.until > now()) {
    return Promise.resolve({ ok: false, throttled: true, delay: previous.until - now() })
  }
  const request = Promise.resolve().then(async () => {
    const response = await fetch('models/exercise-art/' + key + '.json')
    if (!response.ok) throw new Error('Exercise artwork unavailable')
    const { art } = await response.json()
    if (!art || typeof art !== 'object' || Array.isArray(art)) throw new Error('Invalid exercise artwork')
    if (inflight.get(key) === request) {
      retry.delete(key)
      keep(key, art)
    }
    return { ok: true, map: art }
  }).catch(() => {
    const delay = Math.min(30000, (previous?.delay || 1000) * 2)
    if (inflight.get(key) === request) retry.set(key, { until: now() + delay, delay })
    return { ok: false, delay }
  }).finally(() => {
    if (inflight.get(key) === request) inflight.delete(key)
  })
  inflight.set(key, request)
  return request
}

export function resetArtFallbackCache() {
  cache.clear()
  inflight.clear()
  retry.clear()
  weight = 0
}

if (typeof window !== 'undefined') window.addEventListener('online', () => retry.clear())
