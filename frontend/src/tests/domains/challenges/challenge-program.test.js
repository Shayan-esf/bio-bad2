import { describe, expect, it } from 'vitest'
import { generateChallengeDayPlan } from '@domains/challenges/lib/challenge-day-generator.js'
import { buildChallengeWorkoutEntries } from '@domains/challenges/lib/challenge-workout.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { findClientVisionRule } from '@domains/workout/lib/vision/rules.js'
import { DEF } from '@store/core/state.js'
import { THIRTY_DAY_CHALLENGES } from '@domains/challenges/lib/thirty-day-challenges-data.js'

const challenge = {
  id: 'ch30_test',
  title: 'چالش تست',
  category: 'fat_loss',
  durationDays: 30,
  program: {
    notes: 'روزی دو لیتر آب',
    days: [
      {
        id: 'd1',
        title: 'سینه و پشت',
        targetMuscles: 'سینه، زیربغل',
        rounds: 3,
        exercises: [
          { exId: '0025', name: 'پرس سینه', type: 'reps', reps: 10, timeSec: 30 }
        ]
      },
      { id: 'd2', title: 'ریکاوری', rest: true, note: 'کشش سبک', exercises: [] }
    ]
  }
}

describe('generateChallengeDayPlan with a coach programme', () => {
  it('updates exercise difficulty with the selected intensity', () => {
    for (const [intensity, expected] of [['lighter', 'light'], ['normal', 'medium'], ['harder', 'hard']]) {
      const plan = generateChallengeDayPlan(challenge, 1, intensity)
      expect(plan.mainExercises.length).toBeGreaterThan(0)
      expect(plan.mainExercises.every(exercise => exercise.difficulty === expected)).toBe(true)
    }
  })
  it('uses the coach exercises and rounds instead of the category pool', () => {
    const plan = generateChallengeDayPlan(challenge, 1)

    expect(plan.isRestDay).toBe(false)
    expect(plan.roundsCount).toBe(3)
    expect(plan.mainExercises).toHaveLength(1)
    expect(plan.mainExercises[0].exId).toBe('0025')
    expect(plan.mainExercises[0].reps).toBe(10)
    expect(plan.dayTitle).toBe('سینه و پشت')
    expect(plan.quote).toBe('روزی دو لیتر آب')
  })

  it('marks rest days and repeats the weekly cycle', () => {
    const rest = generateChallengeDayPlan(challenge, 2)
    expect(rest.isRestDay).toBe(true)
    expect(rest.mainExercises).toHaveLength(0)

    const cycle = generateChallengeDayPlan(challenge, 3)
    expect(cycle.isRestDay).toBe(false)
    expect(cycle.dayTitle).toBe('سینه و پشت')
  })

  it('scales reps for the in-day intensity switch but keeps the coach structure', () => {
    const harder = generateChallengeDayPlan(challenge, 1, 'harder')
    expect(harder.mainExercises[0].reps).toBe(13)

    const lighter = generateChallengeDayPlan(challenge, 1, 'lighter')
    expect(lighter.mainExercises[0].reps).toBe(8)
  })

  it('falls back to the generated pool when the package has no programme', () => {
    const plan = generateChallengeDayPlan({ ...challenge, program: null }, 3)
    expect(plan.dayTitle).toBeUndefined()
    expect(plan.mainExercises.length).toBeGreaterThan(0)
    expect(plan.mainExercises[0].exId).not.toBe('0025')
  })
})

it('uses the correct catalogue movements for challenge exercises with similar display labels', () => {
  const plan = generateChallengeDayPlan({ category: 'core' }, 1)
  expect(EXIDX[plan.warmupExercises[0].exId].n).toBe('jumping jack')
  expect(EXIDX[plan.warmupExercises[1].exId].n).toBe('high knee run')
  expect(EXIDX[plan.warmupExercises[2].exId].n).toBe('glute bridge two legs on floor')
  const exercises = [1, 2, 3].flatMap(day => generateChallengeDayPlan({ category: 'core' }, day).mainExercises)
  expect(exercises.find(exercise => exercise.name === 'پلانک ساعد')?.exId).toBe('0463')
  expect(findClientVisionRule('0514', EXIDX['0514'].n)).toBeNull()
  expect(findClientVisionRule('3948', EXIDX['3948'].n)?.id).toBe('squat')
})

it('starts the challenge with the selected exercises and prescriptions in round order', () => {
  const plan = generateChallengeDayPlan(challenge, 1)
  plan.mainExercises.push({ exId: '0463', type: 'time', timeSec: 25 })
  const entries = buildChallengeWorkoutEntries(DEF, plan, { warmupEnabled: false, cooldownEnabled: true })
  expect(entries.map(entry => entry.id)).toEqual([
    '0025', '0463', '0025', '0463', '0025', '0463', ...plan.cooldownExercises.map(exercise => exercise.exId),
  ])
  expect(entries[0].sets[0].r).toBe(10)
  expect(entries[1].target.mode).toBe('time')
  expect(entries[1].sets[0].sec).toBe(25)
})

it('provides complete calendars and executable exercises for the official challenges', () => {
  expect(THIRTY_DAY_CHALLENGES).toHaveLength(11)
  for (const official of THIRTY_DAY_CHALLENGES) {
    expect(official.program.days).toHaveLength(30)
    expect(official.program.days.filter(day => !day.rest)).toHaveLength(official.totalSessions)
    expect(official.program.days.filter(day => day.rest)).toHaveLength(30 - official.totalSessions)
    for (let day = 1; day <= 30; day++) {
      const plan = generateChallengeDayPlan(official, day)
      if (plan.isRestDay) continue
      const all = [...plan.warmupExercises, ...plan.mainExercises, ...plan.cooldownExercises]
      expect(all.every(item => EXIDX[item.exId])).toBe(true)
      expect(all.every(item => EXIDX[item.exId]?.gif)).toBe(true)
      expect(buildChallengeWorkoutEntries(DEF, plan, { warmupEnabled: true, cooldownEnabled: true })).toHaveLength(
        plan.warmupExercises.length + (plan.layout === 'sets' ? 1 : plan.roundsCount) * plan.mainExercises.length + plan.cooldownExercises.length,
      )
    }
  }
})

it('keeps gym movements grouped into separate sets with the prescribed progression', () => {
  for (const challenge of THIRTY_DAY_CHALLENGES.filter(ch => ch.locations.includes('gym'))) {
    expect(challenge.locations).toEqual(['gym'])
    const plan = generateChallengeDayPlan(challenge, 15)
    expect(plan.layout).toBe('sets')
    expect(plan.mainExercises.filter(ex => ex.setCount === 4)).toHaveLength(2)
    const entries = buildChallengeWorkoutEntries(DEF, plan, { warmupEnabled: false, cooldownEnabled: false })
    expect(entries).toHaveLength(plan.mainExercises.length)
    expect(entries.map(entry => entry.sets.length)).toEqual(plan.mainExercises.map(ex => ex.setCount))
  }
})

it('resolves exercises in challenge runs saved before the catalogue migration', () => {
  const plan = generateChallengeDayPlan({ durationDays: 30, program: { days: [
    { title: 'old', exercises: [{ exId: 'bp_ch_005', name: 'old', type: 'reps', reps: 10 }] },
  ] } }, 1)
  expect(plan.mainExercises[0].exId).toBe('0659')
  expect(EXIDX[plan.mainExercises[0].exId].gif).toBeTruthy()
})

it('uses each new challenge’s own calendar and progression', () => {
  const byId = Object.fromEntries(THIRTY_DAY_CHALLENGES.map(ch => [ch.id, ch]))
  const glutes = byId.home_glutes_legs_beginner_30
  expect(generateChallengeDayPlan(glutes, 2).isRestDay).toBe(true)
  expect(generateChallengeDayPlan(glutes, 15).roundsCount).toBe(3)
  const flexibility = byId.home_flexibility_mobility_30
  expect(generateChallengeDayPlan(flexibility, 4).isRestDay).toBe(false)
  expect(generateChallengeDayPlan(flexibility, 6).roundsCount).toBe(1)
  expect(generateChallengeDayPlan(flexibility, 15).roundsCount).toBe(2)
  const fatburn = byId.home_fatburn_intermediate_30
  expect(generateChallengeDayPlan(fatburn, 1).roundsCount).toBe(3)
  expect(generateChallengeDayPlan(fatburn, 15).roundsCount).toBe(4)
  expect(generateChallengeDayPlan(fatburn, 15).restBetweenRounds).toBe(45)
})
