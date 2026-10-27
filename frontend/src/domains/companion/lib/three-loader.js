/**
 * Safe, zero-bundler-interception Three.js dynamic loader
 * Loads via standard script tag from trusted CDNs or uses window.THREE.
 * Never uses bare 'three' import so Vite's static analyzer cannot break the build.
 */
let cachedThree = null
let pendingPromise = null

function loadScript(url) {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(null)
    if (window.THREE) return resolve(window.THREE)

    const script = document.createElement('script')
    script.src = url
    script.async = true
    script.onload = () => resolve(window.THREE || null)
    script.onerror = () => resolve(null)
    document.head.appendChild(script)
  })
}

export async function getThree() {
  if (cachedThree) return cachedThree
  if (typeof window !== 'undefined' && window.THREE) {
    cachedThree = window.THREE
    return cachedThree
  }
  if (pendingPromise) return pendingPromise

  pendingPromise = (async () => {
    if (typeof window === 'undefined') return null

    // 1. Check existing window.THREE
    if (window.THREE) {
      cachedThree = window.THREE
      return cachedThree
    }

    // 2. Load from CDNJS (reliable high-speed CDN)
    let three = await loadScript(
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
    )
    if (three) {
      cachedThree = three
      return three
    }

    // 3. Fallback to jsdelivr CDN
    three = await loadScript(
      'https://cdn.jsdelivr.net/npm/three@0.174.0/build/three.min.js'
    )
    if (three) {
      cachedThree = three
      return three
    }

    return null
  })()

  return pendingPromise
}
