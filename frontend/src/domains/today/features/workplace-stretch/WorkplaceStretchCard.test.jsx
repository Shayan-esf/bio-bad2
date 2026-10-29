import { describe, it, expect } from 'vitest'
import { buildStretchRoutines, STRETCH_PROGRAMS } from './workplace-stretch-data.js'

/**
 * The card renders buildStretchRoutines() straight into its two rows, so that function's contract
 * is what this file pins down. The rendered markup is not asserted here: the repo has no
 * @testing-library/react installed, so a render test could not run. Add it (plus a vitest
 * `environment`) and the DOM assertions can come back.
 */
describe('WorkplaceStretchCard data contract', () => {
  it('gives the card exactly two rows to map', () => {
    expect(buildStretchRoutines({ hour: 13, dayIndex: 20000 })).toHaveLength(2)
  })

  it('gives every row a title and subtitle to render', () => {
    buildStretchRoutines({ hour: 13, dayIndex: 20000 }).forEach(routine => {
      expect(routine.title).toBeTruthy()
      expect(routine.subtitle).toBeTruthy()
    })
  })

  it('badges one row only', () => {
    const routines = buildStretchRoutines({ hour: 13, dayIndex: 20000 })
    expect(routines.filter(r => r.isNow)).toHaveLength(1)
  })

  it('titles every row from the program registry', () => {
    const titles = new Set(STRETCH_PROGRAMS.map(p => p.title))
    buildStretchRoutines({ hour: 13, dayIndex: 20000 }).forEach(routine => {
      expect(titles.has(routine.title)).toBe(true)
    })
  })

  it('never offers the same program in both rows', () => {
    const ids = buildStretchRoutines({ hour: 9, dayIndex: 20000 }).map(r => r.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
