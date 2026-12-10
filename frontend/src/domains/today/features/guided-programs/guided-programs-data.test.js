import { describe, it, expect } from 'vitest'
import {
  GUIDED_PROGRAM_COLLECTIONS,
  getGuidedProgramCollection,
  groupGuidedPrograms,
} from './guided-programs-data.js'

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

  it('splits hero items and grouped sections cleanly', () => {
    const home = getGuidedProgramCollection('home-stretch')
    const { hero, sections } = groupGuidedPrograms(home.programs)

    expect(hero.length).toBe(1)
    expect(sections.length).toBeGreaterThanOrEqual(2)
    expect(sections.every(s => s.title && s.items.length > 0)).toBe(true)
  })
})
