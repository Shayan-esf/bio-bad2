// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest'
import { progressPhotosOf, groupByDate, daysBetween, todaysWorkout } from '../../../views/progress/ProgressPhotos.jsx'
import { todayISO } from '../../../shared/lib/i18n/format.js'

// normalizeMediaRef (lib/media/media-refs.js) only accepts a 64-hex-char hash — workoutMediaOf drops
// anything else, so the fixtures need real ones. A short label maps to a stable fake hash.
let n = 0
const labels = {}
const hashOf = label => labels[label] || (labels[label] = (++n).toString(16).padStart(64, '0'))

const img = label => ({ kind: 'image', hash: hashOf(label), mime: 'image/jpeg', size: 1000, width: 10, height: 10 })
const gif = label => ({ kind: 'gif', hash: hashOf(label), mime: 'image/gif', size: 1000, width: 10, height: 10 })
const video = label => ({ kind: 'video', hash: hashOf(label), mime: 'video/mp4', size: 1000, width: 10, height: 10, dur: 5 })
const hashes = photos => photos.map(p => Object.keys(labels).find(l => labels[l] === p.m.hash))

describe('progressPhotosOf', () => {
  it('collects every still across every workout, newest first', () => {
    const S = {
      workouts: [
        { d: '2026-01-01', start: 100, media: [img('a')] },
        { d: '2026-02-01', start: 100, media: [img('b'), img('c')] },
      ],
    }
    const out = progressPhotosOf(S)
    expect(hashes(out)).toEqual(['b', 'c', 'a'])
    expect(out[0].d).toBe('2026-02-01')
  })

  it('leaves videos out — the comparator wants two stills, not two clips', () => {
    const S = { workouts: [{ d: '2026-01-01', start: 0, media: [img('still'), video('clip')] }] }
    expect(hashes(progressPhotosOf(S))).toEqual(['still'])
  })

  it('keeps a gif — it is a still image plus motion, not a clip', () => {
    const S = { workouts: [{ d: '2026-01-01', start: 0, media: [gif('animated')] }] }
    expect(hashes(progressPhotosOf(S))).toEqual(['animated'])
  })

  it('breaks a same-day tie by the later workout, most recent first', () => {
    const S = {
      workouts: [
        { d: '2026-01-01', start: 100, media: [img('morning')] },
        { d: '2026-01-01', start: 200, media: [img('evening')] },
      ],
    }
    expect(hashes(progressPhotosOf(S))).toEqual(['evening', 'morning'])
  })

  it('is empty for no workouts, and for workouts with no media', () => {
    expect(progressPhotosOf({ workouts: [] })).toEqual([])
    expect(progressPhotosOf({ workouts: [{ d: '2026-01-01', start: 0 }] })).toEqual([])
    expect(progressPhotosOf(null)).toEqual([])
  })
})

describe('groupByDate', () => {
  it('runs consecutive same-date entries into one group, in the order given', () => {
    const photos = [
      { d: '2026-02-01', m: { hash: hashOf('b') } }, { d: '2026-02-01', m: { hash: hashOf('c') } },
      { d: '2026-01-01', m: { hash: hashOf('a') } },
    ]
    expect(groupByDate(photos)).toEqual([
      { d: '2026-02-01', items: [photos[0], photos[1]] },
      { d: '2026-01-01', items: [photos[2]] },
    ])
  })

  it('is empty for an empty list', () => {
    expect(groupByDate([])).toEqual([])
  })
})

describe('todaysWorkout', () => {
  it('is null with no workout logged today', () => {
    expect(todaysWorkout({ workouts: [{ d: '2020-01-01', start: 0 }] })).toBeNull()
    expect(todaysWorkout({ workouts: [] })).toBeNull()
  })

  it('finds today\'s workout among others', () => {
    const w = { id: 'today-one', d: todayISO(), start: 100 }
    expect(todaysWorkout({ workouts: [{ d: '2020-01-01', start: 0 }, w] })).toBe(w)
  })

  it('picks the latest of two logged today (e.g. a morning and an evening session)', () => {
    const early = { id: 'a', d: todayISO(), start: 100 }
    const late = { id: 'b', d: todayISO(), start: 200 }
    expect(todaysWorkout({ workouts: [early, late] })).toBe(late)
    expect(todaysWorkout({ workouts: [late, early] })).toBe(late)
  })
})

describe('daysBetween', () => {
  it('counts whole days regardless of which date comes first', () => {
    expect(daysBetween('2026-01-01', '2026-01-15')).toBe(14)
    expect(daysBetween('2026-01-15', '2026-01-01')).toBe(14)
  })

  it('is zero for the same day', () => {
    expect(daysBetween('2026-01-01', '2026-01-01')).toBe(0)
  })
})

describe('progressPhotosOf — one file on two workouts', () => {
  it('keeps them apart, so the grid and the comparison can tell them apart', () => {
    const m = img('shared')
    const S = { workouts: [{ id: 'w1', d: '2026-09-01', start: 1, media: [m] }, { id: 'w2', d: '2026-09-08', start: 2, media: [m] }] }
    const keys = progressPhotosOf(S).map(p => p.key)
    expect(keys).toHaveLength(2)
    expect(new Set(keys).size).toBe(2)
  })
})

describe('progress-photos-meta logic & filtering', () => {
  it('correctly manages photo metadata and coach sharing toggle', async () => {
    const { getPhotoMeta, setPhotoMeta, toggleCoachShare } = await import('../../../domains/stats/lib/progress-photos-meta.js')
    const state = {}
    expect(getPhotoMeta(state, 'p1').shareWithCoach).toBe(false)
    expect(getPhotoMeta(state, 'p1').pose).toBe('front')

    setPhotoMeta(state, 'p1', { pose: 'back', shareWithCoach: true, notes: 'Fasted' })
    expect(getPhotoMeta(state, 'p1').pose).toBe('back')
    expect(getPhotoMeta(state, 'p1').shareWithCoach).toBe(true)

    const nowShared = toggleCoachShare(state, 'p1')
    expect(nowShared).toBe(false)
    expect(getPhotoMeta(state, 'p1').shareWithCoach).toBe(false)
  })

  it('filters photos accurately by pose, coach sharing status and search query', async () => {
    const { filterProgressPhotos, setPhotoMeta } = await import('../../../domains/stats/lib/progress-photos-meta.js')
    const S = { progressPhotosMeta: {} }
    const p1 = { key: 'k1', d: '2026-01-01', w: { name: 'تمرین سینه' } }
    const p2 = { key: 'k2', d: '2026-01-02', w: { name: 'تمرین پشت' } }
    const p3 = { key: 'k3', d: '2026-01-03', w: { name: 'پایش دوره‌ای' } }

    setPhotoMeta(S, 'k1', { pose: 'front', shareWithCoach: true, tags: ['سینه'] })
    setPhotoMeta(S, 'k2', { pose: 'back', shareWithCoach: false, tags: ['پشت'] })
    setPhotoMeta(S, 'k3', { pose: 'side', shareWithCoach: true, tags: ['شکم'] })

    const list = [p1, p2, p3]

    // Pose filter
    expect(filterProgressPhotos(list, { pose: 'front' }, S)).toEqual([p1])
    expect(filterProgressPhotos(list, { pose: 'back' }, S)).toEqual([p2])

    // Coach share filter
    expect(filterProgressPhotos(list, { coach: 'shared' }, S)).toEqual([p1, p3])
    expect(filterProgressPhotos(list, { coach: 'private' }, S)).toEqual([p2])

    // Search filter
    expect(filterProgressPhotos(list, { search: 'سینه' }, S)).toEqual([p1])
  })

  it('ensures checkin workout for today seamlessly when no workout exists', async () => {
    const { ensureCheckinWorkoutForToday } = await import('../../../domains/stats/lib/progress-photos-meta.js')
    const state = { workouts: [] }
    const w = ensureCheckinWorkoutForToday(state, true)
    expect(w).toBeDefined()
    expect(w.d).toBe(todayISO())
    expect(state.workouts).toHaveLength(1)
  })
})
