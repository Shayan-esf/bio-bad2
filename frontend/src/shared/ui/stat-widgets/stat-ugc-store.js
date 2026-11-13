// User-written achievement entries: a note, a stamp and an optional photo, kept on the device
// beside the rest of the local state. Photos are the only heavy part, so they are downscaled
// before they are ever written and dropped first if the browser refuses the quota.
export const UGC_STORAGE_KEY = 'gym_stat_ugc_v1'
export const UGC_MAX_ENTRIES = 40
export const UGC_MAX_PHOTOS = 8
export const UGC_NOTE_MAX = 240
export const UGC_PHOTO_MAX_BYTES = 12 * 1024 * 1024

export const UGC_STAMPS = [
  { id: 'fire', emoji: '🔥', labelFa: 'پرقدرت', labelEn: 'On fire' },
  { id: 'gem', emoji: '💎', labelFa: 'بی‌نقص', labelEn: 'Flawless' },
  { id: 'trophy', emoji: '🏆', labelFa: 'رکورد', labelEn: 'Record' },
  { id: 'moon', emoji: '🌙', labelFa: 'ریکاوری', labelEn: 'Recovery' },
  { id: 'muscle', emoji: '💪', labelFa: 'قدرت', labelEn: 'Strength' },
]

const isEntry = (e) => e && typeof e.id === 'string' && typeof e.statKey === 'string'

export function trimUgcEntries(entries) {
  const list = [...entries].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, UGC_MAX_ENTRIES)
  let photos = 0
  return list.map((entry) => {
    if (!entry.photo) return entry
    photos += 1
    return photos <= UGC_MAX_PHOTOS ? entry : { ...entry, photo: null }
  })
}

export function loadUgcEntries() {
  try {
    const raw = localStorage.getItem(UGC_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isEntry) : []
  } catch {
    return []
  }
}

export function saveUgcEntries(entries) {
  const list = trimUgcEntries(entries)
  try {
    localStorage.setItem(UGC_STORAGE_KEY, JSON.stringify(list))
    return { ok: true, entries: list, photoDropped: false }
  } catch {
    // A full quota is almost always the photos: keep the words, lose the images.
    const lighter = list.map((entry) => ({ ...entry, photo: null }))
    try {
      localStorage.setItem(UGC_STORAGE_KEY, JSON.stringify(lighter))
      return { ok: true, entries: lighter, photoDropped: true }
    } catch {
      return { ok: false, entries: list, photoDropped: false }
    }
  }
}

export function addUgcEntry(entry) {
  const entries = loadUgcEntries()
  const next = [entry, ...entries.filter((e) => e.id !== entry.id)]
  return saveUgcEntries(next)
}

export function removeUgcEntry(id) {
  const next = loadUgcEntries().filter((e) => e.id !== id)
  return saveUgcEntries(next)
}

export function entriesFor(entries, scope, statKey) {
  return entries.filter((e) => e.scope === scope && e.statKey === statKey)
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    const done = (value) => {
      clearTimeout(timer)
      resolve(value)
    }
    const timer = setTimeout(() => done(null), 5000)
    img.onload = () => done(img)
    img.onerror = () => done(null)
    img.src = src
  })
}

/** Downscales a picked photo to a data URL small enough to live in localStorage. */
export async function compressUgcPhoto(file, { maxSize = 640, quality = 0.72 } = {}) {
  if (!file || !String(file.type || '').startsWith('image/')) return null
  if (file.size > UGC_PHOTO_MAX_BYTES) return null
  let url = null
  try {
    url = URL.createObjectURL(file)
    const img = await loadImage(url)
    if (!img || !img.width || !img.height) return null
    const ratio = Math.min(1, maxSize / Math.max(img.width, img.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(img.width * ratio))
    canvas.height = Math.max(1, Math.round(img.height * ratio))
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', quality)
  } catch {
    return null
  } finally {
    if (url) URL.revokeObjectURL(url)
  }
}

export { loadImage }