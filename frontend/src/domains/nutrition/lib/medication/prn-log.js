/* Pure PRN (As-Needed) Medication Quick-Log & 24h Ceiling Guard.
 * Persists timestamped PRN entries in localStorage and warns when approaching
 * or exceeding safe 24-hour dose ceilings (e.g., Acetaminophen, Ibuprofen).
 */

const PRN_STORAGE_KEY = 'opengym_med_prn_v1'
const DAY_MS = 24 * 60 * 60 * 1000
let memoryFallback = []

export const PRN_PRESETS = [
  { id: 'acetaminophen_500', nameFa: 'استامینوفن ۵۰۰', maxPer24h: 8, noteFa: 'حداکثر ۸ قرص (۴ گرم) در ۲۴ ساعت' },
  { id: 'ibuprofen_400', nameFa: 'ایبوپروفن / ژلوفن ۴۰۰', maxPer24h: 3, noteFa: 'حداکثر ۳ عدد در ۲۴ ساعت (با غذا)' },
  { id: 'cetirizine_10', nameFa: 'سیتریزین ۱۰', maxPer24h: 1, noteFa: 'حداکثر ۱ قرص در ۲۴ ساعت' },
  { id: 'ondansetron_4', nameFa: 'اندانسترون ۴ (ضدتهوع)', maxPer24h: 3, noteFa: 'حداکثر ۳ عدد در ۲۴ ساعت' },
]

export function loadPrnEntries(now = Date.now()) {
  const cutoff = now - 14 * DAY_MS
  if (typeof localStorage === 'undefined') {
    return memoryFallback.filter(e => e && typeof e.ts === 'number' && e.ts >= cutoff)
  }
  try {
    const raw = JSON.parse(localStorage.getItem(PRN_STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw.filter(e => e && typeof e.ts === 'number' && e.ts >= cutoff)
  } catch {
    return []
  }
}

function savePrnEntries(next) {
  memoryFallback = next
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(PRN_STORAGE_KEY, JSON.stringify(next))
  } catch { /* ignore */ }
}

export function getPrn24hCount(entries = [], presetId, now = Date.now()) {
  const cutoff = now - DAY_MS
  return (Array.isArray(entries) ? entries : [])
    .filter(e => e && e.presetId === presetId && e.ts >= cutoff)
    .length
}

export function logPrnIntake({ presetId, nameFa, maxPer24h = null }, now = Date.now()) {
  const entries = loadPrnEntries(now)
  const count24h = getPrn24hCount(entries, presetId, now)
  const overLimit = maxPer24h != null && count24h >= maxPer24h

  const entry = {
    id: `prn_${now}_${Math.random().toString(36).slice(2, 6)}`,
    presetId,
    nameFa: String(nameFa || '').trim(),
    ts: now,
  }
  const next = [entry, ...entries].slice(0, 120)
  savePrnEntries(next)

  return {
    entries: next,
    count24h: count24h + 1,
    overLimit,
    atLimit: maxPer24h != null && (count24h + 1) >= maxPer24h,
  }
}

export function removePrnEntry(entryId, now = Date.now()) {
  const next = loadPrnEntries(now).filter(e => e.id !== entryId)
  savePrnEntries(next)
  return next
}
