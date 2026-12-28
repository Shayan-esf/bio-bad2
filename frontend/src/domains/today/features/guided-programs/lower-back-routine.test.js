import { describe, expect, it } from 'vitest'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { getGuidedProgramCollection } from './guided-programs-data.js'
import { buildGuidedTimeline } from './lower-back-routine.js'
import { getProgramCover } from './program-covers.js'

describe('lower-back guided routine', () => {
  const program = getGuidedProgramCollection('pain-relief').programs.find(item => item.id === 'pr-lower-back-12')

  it('uses existing no-equipment catalogue movements with instructions for both legs', () => {
    expect(program.exerciseCount).toBe(program.exercises.length)
    for (const step of program.exercises) {
      expect(EXIDX[step.exerciseId]?.eq).toBe('body weight')
      expect(step.cue).toBeTruthy()
      expect(step.seconds).toBeGreaterThan(0)
    }
    expect(program.exercises.filter(step => step.exerciseId === '0559')).toHaveLength(2)
    expect(new Set(program.exercises.map(step => step.id)).size).toBe(program.exercises.length)
  })

  it('totals exactly twelve minutes including all transitions and final recovery', () => {
    const timeline = buildGuidedTimeline(program)
    expect(timeline.reduce((sum, step) => sum + step.seconds, 0)).toBe(program.minutes * 60)
    expect(timeline.filter(step => step.kind === 'exercise')).toHaveLength(12)
    expect(timeline.at(-1)).toMatchObject({ kind: 'rest', round: 2, seconds: 15 })
    expect(getProgramCover(program)).toBe('/img/pain-relief-banners-v2/lower-back-blue.webp')
  })

  it('supports exercises with multiple sets and per-set rest intervals', () => {
    const timeline = buildGuidedTimeline({
      rounds: 1,
      restSeconds: 15,
      exercises: [
        { id: 'stretch-a', exerciseId: '7294', title: 'کشش الف', seconds: 30, sets: 3, setRestSeconds: 10 },
        { id: 'stretch-b', exerciseId: '4580', title: 'کشش ب', seconds: 40 },
      ],
    })
    const exerciseSteps = timeline.filter(step => step.kind === 'exercise')
    expect(exerciseSteps).toHaveLength(4)
    expect(exerciseSteps.slice(0, 3).map(s => [s.set, s.totalSets])).toEqual([[1, 3], [2, 3], [3, 3]])
    expect(timeline[1]).toMatchObject({ kind: 'rest', set: 1, totalSets: 3, seconds: 10 })
    expect(timeline[5]).toMatchObject({ kind: 'rest', set: 3, totalSets: 3, seconds: 15 })
  })
})
