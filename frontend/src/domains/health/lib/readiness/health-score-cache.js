const MEMORY_CACHE = new Map()
const IN_FLIGHT = new Map()
const STORAGE_PREFIX = 'biopod_health_swr_v1:'

export const HEALTH_CACHE_TTL_MS = 2 * 60 * 1000

function storageKey(key) {
  return `${STORAGE_PREFIX}${key}`
}

export function makeHealthCacheKey(kind, account, iso) {
  return `${kind}:${account || 'guest'}:${iso || ''}`
}

export function readHealthCache(key) {
  if (!key) return null
  if (MEMORY_CACHE.has(key)) return MEMORY_CACHE.get(key)
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(storageKey(key))
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && typeof parsed.updatedAt === 'number' && 'value' in parsed) {
      MEMORY_CACHE.set(key, parsed)
      return parsed
    }
  } catch {
    // Ignore storage read / JSON errors
  }
  return null
}

export function writeHealthCache(key, value) {
  if (!key) return null
  const entry = { value, updatedAt: Date.now() }
  MEMORY_CACHE.set(key, entry)
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(storageKey(key), JSON.stringify(entry))
    }
  } catch {
    // Ignore quota / unavailable storage errors
  }
  return entry
}

export function isHealthCacheFresh(entry, ttlMs = HEALTH_CACHE_TTL_MS) {
  return Boolean(entry && typeof entry.updatedAt === 'number' && (Date.now() - entry.updatedAt) < ttlMs)
}

/** Deduplicate concurrent requests for the same cache key. */
export function runDedupedHealthFetch(key, fetcher) {
  if (IN_FLIGHT.has(key)) return IN_FLIGHT.get(key)
  const promise = Promise.resolve()
    .then(fetcher)
    .finally(() => {
      if (IN_FLIGHT.get(key) === promise) IN_FLIGHT.delete(key)
    })
  IN_FLIGHT.set(key, promise)
  return promise
}

export function clearHealthCache(keyPrefix = '') {
  for (const key of [...MEMORY_CACHE.keys()]) {
    if (!keyPrefix || key.includes(keyPrefix)) MEMORY_CACHE.delete(key)
  }
  try {
    if (typeof localStorage === 'undefined') return
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i)
      if (k && k.startsWith(STORAGE_PREFIX) && (!keyPrefix || k.includes(keyPrefix))) {
        localStorage.removeItem(k)
      }
    }
  } catch {
    // Ignore storage errors
  }
}
