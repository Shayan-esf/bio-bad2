import { describe, expect, it } from 'vitest'
import {
  healthRecords,
  planSync,
  recordKey,
  sessionRecord,
  sessionType,
  SESSION_TYPES,
  TEXT_MAX,
  weightRecord,
  writtenIds,
  mapSleepRecordToDomain,
  mapVitalsToDomain,
  nutritionRecords,
  hydrationRecords,
  downsampleHeartRate,
  mergeOverlappingSleep
} from './health-connect.js'

// #200: what the Android app writes to Health Connect, worked out from the state alone.
const nameOf = e => ({ '0025': 'barbell bench press', '3666': 'walking on incline treadmill', '2138': 'stationary bike run v. 3' })[e.id] || e.id
const at = (h, m = 0) => new Date(2026, 8, 17, h, m).getTime()
const strength = { id: '0025', target: { mode: 'reps' }, sets: [{ w: 60, r: 8, done: true }, { w: 60, r: 8, done: true }] }
const treadmill = { id: '3666', target: { mode: 'cardio' }, sets: [{ min: 20, speed: 5, done: true }] }
const bike = { id: '2138', target: { mode: 'cardio' }, sets: [{ min: 15, speed: 20, done: true }] }
const workout = (entries, extra = {}) => ({ id: 'w1', d: '2026-09-17', start: at(18), end: at(19), name: 'Push', entries, ...extra })

describe('sessionType', () => {
  it('is strength training as soon as one exercise is not cardio', () => {
    expect(sessionType(workout([treadmill, strength]))).toBe('strength_training')
  })
  it('takes the machine of an all-cardio workout from the catalogue', () => {
    expect(sessionType(workout([treadmill]))).toBe('walking')
    expect(sessionType(workout([bike]))).toBe('biking_stationary')
  })
  it('is "other" for cardio on two machines, or on one the catalogue does not place', () => {
    expect(sessionType(workout([treadmill, bike]))).toBe('other_workout')
    expect(sessionType(workout([{ ...treadmill, id: 'custom-rower' }]))).toBe('other_workout')
  })
  it('ignores exercises with no set done', () => {
    const skipped = { ...strength, sets: [{ w: 60, r: 8, done: false }] }
    expect(sessionType(workout([treadmill, skipped]))).toBe('walking')
  })
  it('only ever answers a type the native side knows', () => {
    for (const w of [workout([]), workout([strength]), workout([treadmill]), workout([bike, treadmill])]) {
      expect(SESSION_TYPES).toContain(sessionType(w))
    }
  })
})

describe('sessionRecord', () => {
  it('carries the workout id, its times, the name and the sets as text', () => {
    const rec = sessionRecord(workout([strength], { note: 'Felt strong.' }), { unit: 'kg', nameOf })
    expect(rec).toEqual({
      id: 'opengym-w-w1', start: at(18), end: at(19), type: 'strength_training', title: 'Push',
      notes: 'Barbell Bench Press\n60×8, 60×8\n\nFelt strong.',
    })
  })
  it('leaves out a workout without real times instead of inventing them', () => {
    expect(sessionRecord(workout([strength], { start: undefined }), { unit: 'kg', nameOf })).toBeNull()
    expect(sessionRecord(workout([strength], { end: at(18) }), { unit: 'kg', nameOf })).toBeNull()
    expect(sessionRecord(workout([strength], { id: undefined }), { unit: 'kg', nameOf })).toBeNull()
  })
  it('keeps title and notes within what Health Connect accepts', () => {
    const long = 'x'.repeat(3000)
    const rec = sessionRecord(workout([strength], { name: long, note: long }), { unit: 'kg', nameOf })
    expect(rec.title.length).toBe(TEXT_MAX)
    expect(rec.notes.length).toBe(TEXT_MAX)
  })
})

describe('weightRecord', () => {
  it('is in kilograms whatever the profile unit', () => {
    expect(weightRecord({ d: '2026-09-17', w: 80, t: at(7) }, 'kg').kg).toBe(80)
    expect(weightRecord({ d: '2026-09-17', w: 176.4, t: at(7) }, 'lb').kg).toBeCloseTo(80.014, 3)
  })
  it('is at the time it was typed when that was on its own day', () => {
    expect(weightRecord({ d: '2026-09-17', w: 80, t: at(7, 12) }, 'kg')).toEqual({ id: 'opengym-bw-2026-09-17', time: at(7, 12), kg: 80 })
  })
  it('is at 08:00 on its day when it was added to that day later, or carries no time', () => {
    const morning = new Date(2026, 8, 10, 8).getTime()
    expect(weightRecord({ d: '2026-09-10', w: 80, t: at(7) }, 'kg').time).toBe(morning)
    expect(weightRecord({ d: '2026-09-10', w: 80 }, 'kg').time).toBe(morning)
  })
  it('skips a weigh-in with no day or no weight', () => {
    expect(weightRecord({ w: 80 }, 'kg')).toBeNull()
    expect(weightRecord({ d: '2026-09-17', w: 0 }, 'kg')).toBeNull()
  })
})

describe('healthRecords', () => {
  it('turns the state into sessions and weights, dropping what cannot be written', () => {
    const S = {
      unit: 'kg',
      workouts: [workout([strength]), workout([strength], { id: 'w2', start: undefined })],
      bodyweight: [{ d: '2026-09-17', w: 80, t: at(7) }, { d: '2026-09-18', w: null }],
    }
    const r = healthRecords(S, { nameOf })
    expect(r.sessions.map(s => s.id)).toEqual(['opengym-w-w1'])
    expect(r.weights.map(s => s.id)).toEqual(['opengym-bw-2026-09-17'])
  })
  it('copes with a state that has neither', () => {
    expect(healthRecords({}, { nameOf })).toEqual({ sessions: [], weights: [] })
  })
})

describe('planSync', () => {
  const S = { unit: 'kg', workouts: [workout([strength])], bodyweight: [{ d: '2026-09-17', w: 80, t: at(7) }] }
  const records = () => healthRecords(S, { nameOf })

  it('writes everything the first time', () => {
    const plan = planSync(records(), {})
    expect(plan.sessions).toHaveLength(1)
    expect(plan.weights).toHaveLength(1)
    expect(plan.remove).toEqual({ sessions: [], weights: [] })
    expect(Object.keys(plan.written)).toEqual(['opengym-w-w1', 'opengym-bw-2026-09-17'])
  })
  it('writes nothing again when nothing changed', () => {
    const { written } = planSync(records(), {})
    const again = planSync(records(), written)
    expect(again.sessions).toEqual([])
    expect(again.weights).toEqual([])
    expect(again.written).toEqual(written)
  })
  it('writes a record again when it was edited', () => {
    const { written } = planSync(records(), {})
    const edited = healthRecords({ ...S, bodyweight: [{ d: '2026-09-17', w: 79.5, t: at(7) }] }, { nameOf })
    const plan = planSync(edited, written)
    expect(plan.weights.map(w => w.kg)).toEqual([79.5])
    expect(plan.sessions).toEqual([])
  })
  it('removes what was deleted from openGym, and only what this phone wrote', () => {
    const { written } = planSync(records(), {})
    const plan = planSync({ sessions: [], weights: [] }, written)
    expect(plan.remove).toEqual({ sessions: ['opengym-w-w1'], weights: ['opengym-bw-2026-09-17'] })
    expect(plan.written).toEqual({})
  })
  it('writes one record for two workouts that share an id', () => {
    const twice = { sessions: [...records().sessions, { ...records().sessions[0], title: 'Copy' }], weights: [] }
    expect(planSync(twice, {}).sessions.map(s => s.title)).toEqual(['Push'])
  })
})

describe('recordKey', () => {
  it('is the same for the same record and differs for a changed one', () => {
    const rec = { id: 'opengym-bw-2026-09-17', time: at(7), kg: 80 }
    expect(recordKey({ ...rec })).toBe(recordKey(rec))
    expect(recordKey({ ...rec, kg: 80.1 })).not.toBe(recordKey(rec))
  })
})

describe('writtenIds', () => {
  it('lists what this phone wrote, by type', () => {
    expect(writtenIds({ a: { k: 'session', h: '1' }, b: { k: 'weight', h: '2' }, c: { k: 'other' } }))
      .toEqual({ sessions: ['a'], weights: ['b'] })
  })
})

describe('mapSleepRecordToDomain', () => {
  it('maps a health connect session to S.sleep compatible object', () => {
    const start = new Date(2026, 9, 16, 23, 30).getTime()
    const end = new Date(2026, 9, 17, 7, 30).getTime()
    const res = mapSleepRecordToDomain({ start, end })

    expect(res).not.toBeNull()
    expect(res.iso).toBe('2026-10-17')
    expect(res.entry.recorded).toBe(true)
    expect(res.entry.totalMinutes).toBe(480)
    expect(res.entry.quality).toBe('excellent')
  })

  it('handles null session safely', () => {
    expect(mapSleepRecordToDomain(null)).toBeNull()
    expect(mapSleepRecordToDomain({ start: null, end: 123 })).toBeNull()
  })
})

describe('mapVitalsToDomain', () => {
  it('extracts and cleans vitals numbers', () => {
    const raw = {
      restingHeartRate: 58.4,
      hrvRmssd: 65.2,
      steps: 8900.8,
      activeCalories: 340.2,
      weightKg: 74.256
    }
    const mapped = mapVitalsToDomain(raw)
    expect(mapped).toEqual({
      restingHeartRate: 58,
      hrvRmssd: 65,
      steps: 8901,
      activeCalories: 340,
      weightKg: 74.26
    })
  })
})

describe('nutritionRecords', () => {
  it('extracts meals with macros and assigns opengym-nut- ids', () => {
    const S = {
      calories: {
        days: {
          '2026-10-17': {
            breakfast: [
              { name: 'Oats & Milk', kcal: 450, protein: 25, carbs: 60, fat: 12, consumed: true }
            ],
            lunch: [
              { name: 'Chicken & Rice', kcal: 650, protein: 50, carbs: 75, fat: 15, consumed: true },
              { name: 'Skipped snack', kcal: 200, consumed: false }
            ]
          }
        }
      }
    }
    const recs = nutritionRecords(S)
    expect(recs).toHaveLength(2)
    expect(recs[0].id).toBe('opengym-nut-2026-10-17-breakfast')
    expect(recs[0].calories).toBe(450)
    expect(recs[0].protein).toBe(25)
    expect(recs[1].id).toBe('opengym-nut-2026-10-17-lunch')
    expect(recs[1].calories).toBe(650)
  })
})

describe('hydrationRecords', () => {
  it('extracts water volume in liters with opengym-hyd- ids', () => {
    const S = {
      calories: {
        days: {
          '2026-10-17': { waterMl: 2500 },
          '2026-10-18': { water: 8 } // 8 glasses * 250ml = 2000ml = 2.0L
        }
      }
    }
    const recs = hydrationRecords(S)
    expect(recs).toHaveLength(2)
    expect(recs[0].id).toBe('opengym-hyd-2026-10-17')
    expect(recs[0].liters).toBe(2.5)
    expect(recs[1].id).toBe('opengym-hyd-2026-10-18')
    expect(recs[1].liters).toBe(2)
  })
})

describe('downsampleHeartRate', () => {
  it('filters noise (<30 or >230 bpm) and buckets into 1-minute intervals', () => {
    const base = 1773960000000
    const raw = [
      { t: base + 1000, bpm: 60 },
      { t: base + 5000, bpm: 70 },
      { t: base + 10000, bpm: 15 }, // sensor disconnect glitch (< 30)
      { t: base + 15000, bpm: 255 }, // sensor glitch (> 230)
      { t: base + 65000, bpm: 80 } // next bucket
    ]

    const downsampled = downsampleHeartRate(raw, 1)
    expect(downsampled).toHaveLength(2)
    expect(downsampled[0].bpm).toBe(65) // avg of 60 and 70
    expect(downsampled[0].min).toBe(60)
    expect(downsampled[0].max).toBe(70)
    expect(downsampled[1].bpm).toBe(80)
  })

  it('handles empty or invalid samples', () => {
    expect(downsampleHeartRate([])).toEqual([])
    expect(downsampleHeartRate(null)).toEqual([])
  })
})

describe('mergeOverlappingSleep', () => {
  it('merges overlapping sleep sessions from multiple watches into unified intervals', () => {
    const sessions = [
      { id: 'watch_a', start: 1000, end: 5000, title: 'Watch A', stages: ['light'] },
      { id: 'watch_b', start: 4000, end: 8000, title: 'Watch B', stages: ['deep'] },
      { id: 'watch_c', start: 10000, end: 15000, title: 'Nap' }
    ]

    const merged = mergeOverlappingSleep(sessions)
    expect(merged).toHaveLength(2)
    expect(merged[0].start).toBe(1000)
    expect(merged[0].end).toBe(8000)
    expect(merged[0].stages).toEqual(['light', 'deep'])
    expect(merged[1].start).toBe(10000)
    expect(merged[1].end).toBe(15000)
  })
})
