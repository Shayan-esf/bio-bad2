// Pure helpers for time-limited content expiry.

const PRESET_MS = {
  '24h': 24 * 3600 * 1000,
  '3d': 3 * 24 * 3600 * 1000,
  '7d': 7 * 24 * 3600 * 1000,
}

export function computeExpiresAt(preset, customValue, now = Date.now()) {
  if (PRESET_MS[preset]) return new Date(now + PRESET_MS[preset]).toISOString()
  if (preset === 'custom' && customValue) {
    const d = new Date(customValue)
    if (!isNaN(d.getTime())) return d.toISOString()
  }
  return null
}
