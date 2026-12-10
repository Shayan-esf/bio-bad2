import { describe, it, expect, afterEach } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { findRoutineSubstitution, formatSubstitutedDate, computePlannedSessionsPerWeek, isDayPlanOverridden } from './routine-substitution.js'

afterEach(() => _setLangState('en', null, null, null))

describe('routine-substitution', () => {
  const S = {
    routines: [
      { id: 'r1', name: 'روز سوم: سرشانه، جلو بازو و هوازی' },
      { id: 'r2', name: 'روز اول: سینه و پشت بازو' },
    ],
    week: {
      // Monday = 1
      1: ['r1'],
      // Tuesday = 2
      2: ['r2'],
    },
    workouts: [
      {
        id: 'w1',
        d: '2026-11-03', // Tuesday
        routineIds: ['r1'], // User did Routine 1 on Tuesday instead of Monday
        name: 'روز سوم: سرشانه، جلو بازو و هوازی',
      },
    ],
  }

  it('detects routine done on Tuesday instead of planned Monday', () => {
    const mondayIso = '2026-11-02'
    const result = findRoutineSubstitution({ S, iso: mondayIso })

    expect(result).not.toBeNull()
    expect(result.isSubstituted).toBe(true)
    expect(result.routine.id).toBe('r1')
    expect(result.substitutedIso).toBe('2026-11-03')
    expect(result.workout.id).toBe('w1')
  })

  it('returns null if workout was completed on the planned day itself', () => {
    const tuesdayIso = '2026-11-03'
    const stateWithDirectWorkout = {
      ...S,
      workouts: [
        {
          id: 'w2',
          d: tuesdayIso,
          routineIds: ['r2'],
          name: 'روز اول: سینه و پشت بازو',
        },
      ],
    }
    const result = findRoutineSubstitution({ S: stateWithDirectWorkout, iso: tuesdayIso })
    expect(result).toBeNull()
  })

  it('returns null if routine was not performed anywhere', () => {
    const stateNoWorkouts = { ...S, workouts: [] }
    const mondayIso = '2026-11-02'
    const result = findRoutineSubstitution({ S: stateNoWorkouts, iso: mondayIso })
    expect(result).toBeNull()
  })

  it('detects session done on Monday instead of planned Tuesday', () => {
    const tuesdayIso = '2026-11-03'
    const mondayWorkoutState = {
      routines: [
        { id: 'r3', name: 'جلسه سوم: سرشانه و کول' },
      ],
      week: {
        2: ['r3'], // Tuesday
      },
      workouts: [
        {
          id: 'w3',
          d: '2026-11-02', // Monday
          routineIds: ['r3'],
          name: 'جلسه سوم: سرشانه و کول',
        },
      ],
    }

    const result = findRoutineSubstitution({ S: mondayWorkoutState, iso: tuesdayIso })
    expect(result).not.toBeNull()
    expect(result.isSubstituted).toBe(true)
    expect(result.routine.id).toBe('r3')
    expect(result.substitutedIso).toBe('2026-11-02')
  })

  it('detects substitution with Persian digit/ordinal normalization', () => {
    const tuesdayIso = '2026-11-03'
    const ordinalState = {
      routines: [
        { id: 'r3', name: 'جلسه سوم' },
      ],
      week: {
        2: ['r3'],
      },
      workouts: [
        {
          id: 'w3',
          d: '2026-11-02',
          name: 'جلسه ۳',
        },
      ],
    }

    const result = findRoutineSubstitution({ S: ordinalState, iso: tuesdayIso })
    expect(result).not.toBeNull()
    expect(result.isSubstituted).toBe(true)
  })

  it('formats substituted date properly', () => {
    const formatted = formatSubstitutedDate('2026-11-03')
    expect(formatted).toBeTruthy()
    expect(typeof formatted).toBe('string')
  })

  it('prevents double-counting a substituted session in weekly planned target', () => {
    // 4 planned sessions: Sat (6), Sun (0), Tue (2), Thu (4)
    // Routine 3 planned for Tuesday was completed on Monday instead
    const S4 = {
      week: {
        6: ['r1'],
        0: ['r2'],
        2: ['r3'],
        4: ['r4'],
      },
      routines: [
        { id: 'r1', name: 'جلسه اول' },
        { id: 'r2', name: 'جلسه دوم' },
        { id: 'r3', name: 'جلسه سوم' },
        { id: 'r4', name: 'جلسه چهارم' },
      ],
      workouts: [
        { d: '2026-10-31', routineIds: ['r1'], name: 'جلسه اول' },
        { d: '2026-11-01', routineIds: ['r2'], name: 'جلسه دوم' },
        { d: '2026-11-02', routineIds: ['r3'], name: 'جلسه سوم' }, // Done on Monday
      ],
    }

    // Tuesday (2026-11-03) is recognized as substituted
    const sub = findRoutineSubstitution({ S: S4, iso: '2026-11-03' })
    expect(sub).not.toBeNull()
    expect(sub.isSubstituted).toBe(true)

    // ownDays reflects the user's fixed 4-session plan
    const ownDays = Object.values(S4.week || {}).filter(ids => [].concat(ids || []).filter(id => (S4.routines || []).some(r => r.id === id)).length).length
    expect(ownDays).toBe(4)

    // computePlannedSessionsPerWeek strictly preserves the 4-session target
    const planned = computePlannedSessionsPerWeek(S4, new Date('2026-10-31T12:00:00'))
    expect(planned).toBe(4)
  })

  it('computes 4 planned sessions from S.routines even if S.week is empty or in rotation mode', () => {
    const S_no_week = {
      week: {},
      routines: [
        { id: 'r1', name: 'جلسه ۱', ex: [{ id: '0025' }] },
        { id: 'r2', name: 'جلسه ۲', ex: [{ id: '0025' }] },
        { id: 'r3', name: 'جلسه ۳', ex: [{ id: '0025' }] },
        { id: 'r4', name: 'جلسه ۴', ex: [{ id: '0025' }] },
      ],
      workouts: [],
    }
    const planned = computePlannedSessionsPerWeek(S_no_week)
    expect(planned).toBe(4)
  })

  it('computes 4 planned sessions when rotation sequence has 4 sessions', () => {
    const S_rotation = {
      week: {},
      routines: [],
      rotation: {
        sequence: ['r1', 'r2', 'r3', 'r4'],
      },
      workouts: [],
    }
    const planned = computePlannedSessionsPerWeek(S_rotation)
    expect(planned).toBe(4)
  })

  it('calculates 75% progress (3 of 4 sessions) when 3 sessions done with 1 substituted', () => {
    const S4 = {
      week: {
        6: ['r1'], // Sat
        0: ['r2'], // Sun
        2: ['r3'], // Tue
        4: ['r4'], // Thu
      },
      routines: [
        { id: 'r1', name: 'جلسه اول', ex: [{ id: '0025' }] },
        { id: 'r2', name: 'جلسه دوم', ex: [{ id: '0025' }] },
        { id: 'r3', name: 'جلسه سوم', ex: [{ id: '0025' }] },
        { id: 'r4', name: 'جلسه چهارم', ex: [{ id: '0025' }] },
      ],
      workouts: [
        { d: '2026-10-31', routineIds: ['r1'] },
        { d: '2026-11-01', routineIds: ['r2'] },
        { d: '2026-11-02', routineIds: ['r3'] }, // Done Monday instead of Tue
      ],
    }

    const plannedPerWeek = computePlannedSessionsPerWeek(S4, new Date('2026-10-31T12:00:00'))
    const doneThisWeek = S4.workouts.length
    const weekGoalPct = Math.round((doneThisWeek / plannedPerWeek) * 100)

    expect(plannedPerWeek).toBe(4)
    expect(doneThisWeek).toBe(3)
    expect(weekGoalPct).toBe(75)
  })

  it('uses scheduled days in S.week rather than extra unscheduled routines in S.routines', () => {
    const S_extraRoutines = {
      week: {
        6: ['r1'],
        0: ['r2'],
        2: ['r3'],
        4: ['r4'],
      },
      routines: [
        { id: 'r1', name: 'جلسه ۱', ex: [{ id: '0025' }] },
        { id: 'r2', name: 'جلسه ۲', ex: [{ id: '0025' }] },
        { id: 'r3', name: 'جلسه ۳', ex: [{ id: '0025' }] },
        { id: 'r4', name: 'جلسه ۴', ex: [{ id: '0025' }] },
        { id: 'r5', name: 'تمرین ذخیره ۱', ex: [{ id: '0025' }] },
        { id: 'r6', name: 'تمرین ذخیره ۲', ex: [{ id: '0025' }] },
      ],
      workouts: [],
    }
    expect(computePlannedSessionsPerWeek(S_extraRoutines)).toBe(4)
  })

  it('uses active rotation/queue length in rotation mode even when S.routines has more items', () => {
    const S_rot = {
      scheduleMode: 'rotation',
      week: {},
      queue: { ids: ['r1', 'r2', 'r3'], since: 0, startsOn: '2026-10-31' },
      rotation: { id: 'rot1', sequence: ['r1', 'r2', 'r3'] },
      routines: [
        { id: 'r1', name: 'جلسه ۱', ex: [{ id: '0025' }] },
        { id: 'r2', name: 'جلسه ۲', ex: [{ id: '0025' }] },
        { id: 'r3', name: 'جلسه ۳', ex: [{ id: '0025' }] },
        { id: 'r4', name: 'تمرین ذخیره ۱', ex: [{ id: '0025' }] },
        { id: 'r5', name: 'تمرین ذخیره ۲', ex: [{ id: '0025' }] },
        { id: 'r6', name: 'تمرین ذخیره ۳', ex: [{ id: '0025' }] },
      ],
      workouts: [],
    }
    expect(computePlannedSessionsPerWeek(S_rot)).toBe(3)
  })

  describe('week scoping', () => {
    const plannedSaturday = {
      week: { 6: ['r1'] },
      routines: [{ id: 'r1', name: 'جلسه اول' }],
    }

    it('a workout on a rest day of the week is not a substitute unless it matches the routine', () => {
      const S = {
        ...plannedSaturday,
        // Wednesday of the same Monday-start week, an unrelated free session
        workouts: [{ id: 'extra', d: '2026-10-28', routineIds: ['other'], name: 'تمرین آزاد' }],
      }
      expect(findRoutineSubstitution({ S, iso: '2026-10-31' })).toBeNull()
    })

    it('the same routine done in an earlier week is history, not a substitute', () => {
      const S = {
        ...plannedSaturday,
        // Saturday a week before
        workouts: [{ id: 'old', d: '2026-10-24', routineIds: ['r1'], name: 'جلسه اول' }],
      }
      expect(findRoutineSubstitution({ S, iso: '2026-10-31' })).toBeNull()
    })

    it('follows a Saturday-first week: Sunday inside that week counts, the week before does not', () => {
      _setLangState('fa', null, null, null)
      const S = {
        ...plannedSaturday,
        workouts: [{ id: 'sun', d: '2026-11-01', routineIds: ['r1'], name: 'جلسه اول' }],
      }
      // Saturday 2026-10-31 opens a Sat–Fri week, so Sunday 11-01 is inside it
      expect(findRoutineSubstitution({ S, iso: '2026-10-31' })?.substitutedIso).toBe('2026-11-01')

      const earlier = { ...S, workouts: [{ id: 'old', d: '2026-10-25', routineIds: ['r1'], name: 'جلسه اول' }] }
      expect(findRoutineSubstitution({ S: earlier, iso: '2026-10-31' })).toBeNull()
    })
  })

  describe('isDayPlanOverridden', () => {
    const basePlanState = {
      week: {
        3: ['r4'], // Wednesday is default for Session 4
        4: [],     // Thursday is default rest
      },
      routines: [
        { id: 'r4', name: 'جلسه چهارم' },
      ],
      dayPlan: {},
    }

    it('returns false when no dayPlan override exists for Wednesday', () => {
      const wedIso = '2026-11-04' // Wednesday
      expect(isDayPlanOverridden(basePlanState, wedIso)).toBe(false)
    })

    it('returns false when dayPlan assigns the routine that is ALREADY default for Wednesday', () => {
      const wedIso = '2026-11-04'
      const stateWithMatchingDayPlan = {
        ...basePlanState,
        dayPlan: {
          [wedIso]: 'r4', // same as S.week[3]
        },
      }
      expect(isDayPlanOverridden(stateWithMatchingDayPlan, wedIso)).toBe(false)
    })

    it('returns true when dayPlan changes Wednesday from scheduled to rest', () => {
      const wedIso = '2026-11-04'
      const stateWithRestOverride = {
        ...basePlanState,
        dayPlan: {
          [wedIso]: 'rest',
        },
      }
      expect(isDayPlanOverridden(stateWithRestOverride, wedIso)).toBe(true)
    })

    it('returns true when dayPlan assigns a routine to Thursday (which was default rest)', () => {
      const thuIso = '2026-11-05' // Thursday
      const stateWithThuOverride = {
        ...basePlanState,
        dayPlan: {
          [thuIso]: 'r4',
        },
      }
      expect(isDayPlanOverridden(stateWithThuOverride, thuIso)).toBe(true)
    })
  })
})
