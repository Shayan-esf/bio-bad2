// Generic Keystore/Keychain wrapper for sensitive device secrets on native Capacitor builds.
// Never returns the Capacitor plugin Proxy directly from a Promise (its `then` property would
// make Promise resolution hang calling native `.then()`).

const NATIVE_TIMEOUT_MS = 4000

const withTimeout = (promise, ms = NATIVE_TIMEOUT_MS) => new Promise((resolve, reject) => {
  const tm = setTimeout(() => reject(new Error('secure storage timed out')), ms)
  promise.then(v => { clearTimeout(tm); resolve(v) }, e => { clearTimeout(tm); reject(e) })
})

let pluginPromise = null
function loadNativeStore() {
  if (!pluginPromise) {
    pluginPromise = Promise.all([
      import('@capacitor/core').catch(() => null),
      import('@aparajita/capacitor-secure-storage').catch(() => null),
    ]).then(([cap, mod]) => {
      const native = Boolean(cap?.Capacitor?.isNativePlatform?.())
      const store = native && mod?.SecureStorage && typeof mod.SecureStorage.get === 'function'
        ? mod.SecureStorage
        : null
      return { store }
    })
  }
  return pluginPromise
}

export function resetSecureStorageCache() {
  pluginPromise = null
}

export async function isSecureStorageAvailable() {
  const { store } = await loadNativeStore()
  return Boolean(store)
}

export async function secureGet(key) {
  const { store } = await loadNativeStore()
  if (!store) return null
  try {
    const v = await withTimeout(store.get(key))
    return typeof v === 'string' && v ? v : null
  } catch {
    return null
  }
}

export async function secureSet(key, value) {
  const v = String(value || '').trim()
  if (!v) return secureRemove(key)
  const { store } = await loadNativeStore()
  if (!store) return false
  try {
    await withTimeout(store.set(key, v))
    return true
  } catch {
    return false
  }
}

export async function secureRemove(key) {
  const { store } = await loadNativeStore()
  if (!store) return false
  try {
    await withTimeout(store.remove(key))
    return true
  } catch {
    return false
  }
}
