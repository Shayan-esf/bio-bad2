import { describe, it, expect } from 'vitest'
import {
  GUIDED_PROGRAM_COLLECTIONS,
  getGuidedProgramCollection,
  groupGuidedPrograms,
} from './guided-programs-data.js'
import { EXDB } from '../../../exercises/lib/exercises-data.js'
import { buildGuidedTimeline } from './lower-back-routine.js'

describe('guided-programs-data', () => {
  it('defines both home-stretch and pain-relief collections with no-equipment programs', () => {
    const home = getGuidedProgramCollection('home-stretch')
    const relief = getGuidedProgramCollection('pain-relief')

    expect(home.id).toBe('home-stretch')
    expect(relief.id).toBe('pain-relief')
    expect(home.programs.length).toBeGreaterThanOrEqual(5)
    expect(relief.programs.length).toBeGreaterThanOrEqual(5)

    for (const col of Object.values(GUIDED_PROGRAM_COLLECTIONS)) {
      for (const p of col.programs) {
        expect(p.id).toBeTruthy()
        expect(p.title).toBeTruthy()
        expect(p.minutes).toBeGreaterThan(0)
        expect(p.exerciseCount).toBeGreaterThan(0)
        expect(Array.isArray(p.exercises)).toBe(true)
      }
    }
  })

  it('provides complete, timed home routines using equipment-free catalogue movements', () => {
    const catalogue = new Map(EXDB.map(exercise => [exercise.id, exercise]))
    for (const program of getGuidedProgramCollection('home-stretch').programs) {
      expect(program.exercises.length).toBeGreaterThan(0)
      expect(program.exerciseCount).toBe(program.exercises.length)
      expect(buildGuidedTimeline(program).reduce((sum, step) => sum + step.seconds, 0)).toBe(program.minutes * 60)
      for (const exercise of program.exercises) {
        expect(catalogue.get(exercise.exerciseId)?.eq).toBe('body weight')
        expect(exercise.cue).toBeTruthy()
        expect(['light', 'medium', 'hard']).toContain(exercise.difficulty)
        expect(Number.isInteger(exercise.seconds)).toBe(true)
      }
    }
  })

  it('splits hero items and grouped sections cleanly', () => {
    const home = getGuidedProgramCollection('home-stretch')
    const { hero, sections } = groupGuidedPrograms(home.programs)

    expect(hero.length).toBe(1)
    expect(sections.length).toBeGreaterThanOrEqual(2)
    expect(sections.every(s => s.title && s.items.length > 0)).toBe(true)
  })

  it('provides timed, equipment-free catalogue movements for every pain relief program', () => {
    const catalogue = new Map(EXDB.map(exercise => [exercise.id, exercise]))
    for (const program of getGuidedProgramCollection('pain-relief').programs) {
      expect(program.exercises.length).toBeGreaterThan(0)
      expect(program.exerciseCount).toBe(program.exercises.length)
      expect(buildGuidedTimeline(program).reduce((sum, step) => sum + step.seconds, 0)).toBe(program.minutes * 60)
      for (const exercise of program.exercises) {
        expect(catalogue.get(exercise.exerciseId)?.eq).toBe('body weight')
        expect(exercise.cue).toBeTruthy()
        expect(['light', 'medium', 'hard']).toContain(exercise.difficulty)
      }
    }
  })
})
