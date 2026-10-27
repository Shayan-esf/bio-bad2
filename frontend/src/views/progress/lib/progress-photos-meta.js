// Progress Photos Metadata & Coach Sync Domain Logic
import { todayISO } from '../../../lib/i18n/format.js'
export { progressPhotosOf, groupByDate, todaysWorkout } from '../ProgressPhotos.jsx'

/** Whole days between two ISO dates, always ≥ 0 regardless of which comes first. */
export function daysBetween(a, b) {
  if (!a || !b) return 0
  const ms = new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')
  return Math.abs(Math.round(ms / 86400000))
}

export const POSE_ANGLES = [
  { id: 'all', labelFa: 'همه', labelEn: 'All', icon: 'person' },
  { id: 'front', labelFa: 'روبرو', labelEn: 'Front', icon: 'person' },
  { id: 'back', labelFa: 'پشت', labelEn: 'Back', icon: 'figureStrength' },
  { id: 'side', labelFa: 'پهلو', labelEn: 'Side', icon: 'figureRun' },
  { id: 'detail', labelFa: 'عضلات', labelEn: 'Detail', icon: 'sparkles' },
]

export const COACH_SHARING_FILTERS = [
  { id: 'all', labelFa: 'همه', labelEn: 'All' },
  { id: 'shared', labelFa: 'مربی', labelEn: 'Coach', icon: 'share' },
  { id: 'private', labelFa: 'شخصی', labelEn: 'Private', icon: 'lock' },
]

export const SOURCE_FILTERS = [
  { id: 'all', labelFa: 'همه', labelEn: 'All' },
  { id: 'workout', labelFa: 'تمرین', labelEn: 'Workout', icon: 'dumbbell' },
  { id: 'checkin', labelFa: 'چک‌این', labelEn: 'Check-in', icon: 'camera' },
]

/**
 * Returns the meta record for a specific photo key, with fallback defaults.
 */
export function getPhotoMeta(S, photoKey) {
  if (!S || !photoKey) {
    return {
      pose: 'front',
      shareWithCoach: false,
      tags: [],
      notes: '',
      weightKg: null,
      updatedAt: 0,
    }
  }
  const metaMap = S.progressPhotosMeta || {}
  const raw = metaMap[photoKey] || {}
  return {
    pose: raw.pose || 'front',
    shareWithCoach: Boolean(raw.shareWithCoach),
    tags: Array.isArray(raw.tags) ? raw.tags : [],
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    weightKg: typeof raw.weightKg === 'number' ? raw.weightKg : null,
    updatedAt: raw.updatedAt || 0,
  }
}

/**
 * Mutates state to update metadata for a photoKey inside useStore.update()
 */
export function setPhotoMeta(state, photoKey, patch) {
  if (!state || !photoKey) return
  if (!state.progressPhotosMeta || typeof state.progressPhotosMeta !== 'object') {
    state.progressPhotosMeta = {}
  }
  const current = state.progressPhotosMeta[photoKey] || {}
  state.progressPhotosMeta[photoKey] = {
    ...current,
    ...patch,
    updatedAt: Date.now(),
  }
}

/**
 * Toggles coach sharing status for a photo key
 */
export function toggleCoachShare(state, photoKey) {
  const current = getPhotoMeta(state, photoKey)
  setPhotoMeta(state, photoKey, { shareWithCoach: !current.shareWithCoach })
  return !current.shareWithCoach
}

/**
 * Batch sets coach sharing for multiple photos
 */
export function batchSetCoachShare(state, photoKeys, shareWithCoach) {
  if (!Array.isArray(photoKeys)) return
  for (const k of photoKeys) {
    setPhotoMeta(state, k, { shareWithCoach: Boolean(shareWithCoach) })
  }
}

/**
 * Filter photos array based on active filters
 */
export function filterProgressPhotos(photos, { pose = 'all', coach = 'all', source = 'all', search = '' }, S) {
  if (!Array.isArray(photos)) return []
  const q = search.trim().toLowerCase()

  return photos.filter(p => {
    const meta = getPhotoMeta(S, p.key)

    // Pose filter
    if (pose !== 'all' && meta.pose !== pose) {
      return false
    }

    // Coach filter
    if (coach === 'shared' && !meta.shareWithCoach) {
      return false
    }
    if (coach === 'private' && meta.shareWithCoach) {
      return false
    }

    // Source filter (workout vs standalone checkin)
    const isCheckin = p.w?.name?.includes('پایش') || p.w?.name?.includes('Check-in') || !p.w?.exercises?.length
    if (source === 'workout' && isCheckin) {
      return false
    }
    if (source === 'checkin' && !isCheckin) {
      return false
    }

    // Search query matching notes, workout name, or date
    if (q) {
      const notesMatch = meta.notes.toLowerCase().includes(q)
      const workoutNameMatch = (p.w?.name || '').toLowerCase().includes(q)
      const dateMatch = (p.d || '').includes(q)
      const tagMatch = meta.tags.some(t => t.toLowerCase().includes(q))
      if (!notesMatch && !workoutNameMatch && !dateMatch && !tagMatch) {
        return false
      }
    }

    return true
  })
}

/**
 * Creates or retrieves today's workout for standalone photo check-ins
 */
export function ensureCheckinWorkoutForToday(state, isFa = true) {
  const today = todayISO()
  const existing = (state.workouts || []).filter(w => w.d === today)
  if (existing.length > 0) {
    const target = existing.reduce((a, b) => ((b.start || 0) > (a.start || 0) ? b : a))
    if (!Array.isArray(target.entries)) target.entries = []
    if (!Array.isArray(target.media)) target.media = []
    return target
  }

  const newWorkout = {
    id: 'w_checkin_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    d: today,
    start: Date.now(),
    name: isFa ? 'ثبت تصویر و پایش بدنی' : 'Body Progress Check-in',
    entries: [],
    media: [],
  }

  if (!Array.isArray(state.workouts)) {
    state.workouts = []
  }
  state.workouts.unshift(newWorkout)
  return newWorkout
}
