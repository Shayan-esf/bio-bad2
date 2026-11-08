import { describe, expect, it } from 'vitest'
import { GYM_CLASSES } from '@data/coaching/trainer-defaults.js'
import { ensureTrainerState, normalizeClass, getTrainerExerciseAlias, setTrainerExerciseAlias } from './trainer.js'

describe('normalizeClass', () => {
  it('maps legacy time/days/venue onto schedule/location and derives status', () => {
    const legacy = {
      id: 'cls_legacy',
      time: '۰۸:۰۰ الی ۰۹:۳۰',
      days: ['شنبه', 'دوشنبه'],
      venue: 'سالن وزنه‌های آزاد',
      booked: 4,
      capacity: 6,
    }

    normalizeClass(legacy)

    expect(legacy.schedule).toBe('۰۸:۰۰ الی ۰۹:۳۰ • شنبه، دوشنبه')
    expect(legacy.location).toBe('سالن وزنه‌های آزاد')
    expect(legacy.status).toBe('available')
  })

  it('keeps canonical fields and marks a booked-out class as full', () => {
    const canonical = {
      id: 'cls_new',
      schedule: 'روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰',
      location: 'سالن شماره ۱',
      booked: 8,
      capacity: 8,
      status: 'available',
    }

    normalizeClass(canonical)

    expect(canonical.schedule).toBe('روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰')
    expect(canonical.location).toBe('سالن شماره ۱')
    expect(canonical.status).toBe('full')
  })

  it('normalizes classes already persisted in the store', () => {
    const S = {
      trainer: {
        trainees: [],
        templates: [],
        attendance: {},
        classes: [
          { id: 'cls_old', time: '۱۹:۰۰ الی ۲۰:۰۰', days: ['شنبه'], venue: 'استودیو VIP', booked: 1, capacity: 1 },
        ],
      },
    }

    ensureTrainerState(S)

    const [cls] = S.trainer.classes
    expect(cls.schedule).toBe('۱۹:۰۰ الی ۲۰:۰۰ • شنبه')
    expect(cls.location).toBe('استودیو VIP')
    expect(cls.status).toBe('full')
  })

  it('ships every seeded class with the canonical fields', () => {
    for (const cls of GYM_CLASSES) {
      expect(cls.schedule).toBeTruthy()
      expect(cls.location).toBeTruthy()
      expect(['available', 'full']).toContain(cls.status)
    }
  })
})

describe('trainer exerciseAliases', () => {
  it('ensures exerciseAliases object exists in trainer state', () => {
    const S = {}
    ensureTrainerState(S)
    expect(S.trainer.exerciseAliases).toEqual({})
  })

  it('sets and retrieves trainer custom exercise alias', () => {
    const trainer = { exerciseAliases: {} }
    setTrainerExerciseAlias(trainer, 'bench-press', 'پرس سینه تخصصی مربی')
    expect(getTrainerExerciseAlias(trainer, 'bench-press')).toBe('پرس سینه تخصصی مربی')

    // Empty alias deletes the custom alias
    setTrainerExerciseAlias(trainer, 'bench-press', '   ')
    expect(getTrainerExerciseAlias(trainer, 'bench-press')).toBeNull()
  })
})