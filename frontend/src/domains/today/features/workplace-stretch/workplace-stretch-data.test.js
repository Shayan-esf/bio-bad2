import { describe, it, expect } from 'vitest'
import {
  STRETCH_BANK,
  STRETCH_PROGRAMS,
  buildStretchRoutines,
  selectStretchExercises,
  selectStretchPrograms,
  focusLabelOf,
  getRecommendedProgramId,
  isStretchCardTime,
} from './workplace-stretch-data.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'

const STRETCH_CATEGORIES = ['stretching', 'mobility', 'yoga', 'pilates', 'rehab']
const ALL_ZONES = ['shoulder', 'elbow', 'wrist', 'knee', 'ankle', 'lower_back', 'neck', 'pelvis']

describe('stretch bank', () => {
  it('resolves every bank movement against the real catalogue', () => {
    const missing = STRETCH_BANK.filter(ex => !EXIDX[ex.exerciseId]).map(ex => ex.exerciseId)
    expect(missing).toEqual([])
  })

  it('keeps the bank to bodyweight-friendly stretch work', () => {
    const offCategory = STRETCH_BANK
      .filter(ex => !STRETCH_CATEGORIES.includes(EXIDX[ex.exerciseId].cat))
      .map(ex => `${ex.exerciseId}:${EXIDX[ex.exerciseId].cat}`)
    expect(offCategory).toEqual([])
  })

  it('lists each movement once', () => {
    const ids = STRETCH_BANK.map(ex => ex.exerciseId)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('stretch programs', () => {
  it('offers four desk breaks plus the morning wake-up', () => {
    const desk = STRETCH_PROGRAMS.filter(p => p.kind === 'desk')
    expect(desk.map(p => p.id)).toEqual(['neck-shoulder', 'wrist-forearm', 'back-hip', 'full-reset'])
    expect(STRETCH_PROGRAMS.map(p => p.id)).toContain('morning-stretch')
  })

  it('gives every program a distinct id and a focus the bank can serve', () => {
    const ids = STRETCH_PROGRAMS.map(p => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    STRETCH_PROGRAMS.forEach(p => {
      expect(p.focus.length).toBeGreaterThan(0)
      expect(p.size).toBeGreaterThan(0)
    })
  })

  it('can fill each program from the bank alone, with no user context', () => {
    STRETCH_PROGRAMS.forEach(p => {
      const picked = selectStretchExercises(p.id, { hour: 13, dayIndex: 20000 })
      expect(picked.length).toBe(p.size)
    })
  })

  it('describes each program\'s focus in the same spellings the bank and injuries use', () => {
    // A focus zone written `lowerBack` while the injury step says `lower_back` never collides, so
    // the program survives an injury that should have cancelled it. Keeping every focus zone a
    // spelling the bank already uses is what makes that collision possible at all.
    const bankZones = new Set(STRETCH_BANK.map(ex => ex.zone))
    STRETCH_PROGRAMS.forEach(p => {
      p.focus.forEach(zone => {
        expect(bankZones.has(zone), `${p.id} focus "${zone}" is not a bank zone`).toBe(true)
      })
    })
  })

  it('draws every namesake zone from the program\'s own focus', () => {
    // `primary` is what cancellation is decided on, so a typo there silently disables the injury
    // guard for that program while every other test still passes.
    STRETCH_PROGRAMS.forEach(p => {
      p.primary.forEach(zone => {
        expect(p.focus, `${p.id} primary "${zone}" is not in its focus`).toContain(zone)
      })
    })
  })
})

describe('selectStretchPrograms', () => {
  it('always returns exactly as many rows as the card has', () => {
    for (let h = 0; h < 24; h += 1) {
      expect(selectStretchPrograms({ hour: h, dayIndex: 20000 })).toHaveLength(2)
    }
  })

  it('keeps both rows at every hour, for every single injury', () => {
    // The card is built for two rows and reads as broken with one. An injury may change which
    // programs appear and how full each session is, but never how many rows the card renders.
    for (let h = 0; h < 24; h += 1) {
      for (const zone of ALL_ZONES) {
        const rows = selectStretchPrograms({ hour: h, injuries: [zone], dayIndex: 20000 })
        expect(rows, `hour ${h}, injured ${zone}`).toHaveLength(2)
      }
    }
  })

  it('cancels a program only for the zone it is named for', () => {
    // An injured neck must not cancel the wrist session, which merely opens with a neck stretch.
    // Only the namesake zone cancels, so `primary` — not the wider `focus` — is the test.
    const rows = selectStretchPrograms({ hour: 15, injuries: ['neck'], dayIndex: 20000 })
    expect(rows.map(p => p.id)).not.toContain('neck-shoulder')
    expect(rows.map(p => p.id)).toContain('wrist-forearm')
  })

  it('never cancels a program that is named for no single zone', () => {
    const rows = selectStretchPrograms({ hour: 15, injuries: ALL_ZONES, dayIndex: 20000 })
    expect(rows.length).toBeGreaterThan(0)
    rows.forEach(p => expect(p.primary).toEqual([]))
  })

  it('leads with the program the hour calls for', () => {
    for (let h = 0; h < 24; h += 1) {
      const rows = selectStretchPrograms({ hour: h, dayIndex: 20000 })
      expect(rows[0].id).toBe(getRecommendedProgramId(h))
    }
  })

  it('leads with the best remaining fit when an injury cancels the hour\'s program', () => {
    // 22:00 calls for back-hip; an injured low back cancels it, and something must take the row.
    const rows = selectStretchPrograms({ hour: 22, injuries: ['lower_back'], dayIndex: 20000 })
    expect(rows).toHaveLength(2)
    expect(rows.map(p => p.id)).not.toContain('back-hip')
  })

  it('never picks the same program twice', () => {
    for (let d = 20000; d < 20040; d += 1) {
      const ids = selectStretchPrograms({ hour: 13, dayIndex: d }).map(p => p.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })

  it('skews toward the desk worker\'s problem areas during a work day', () => {
    const picks = new Set()
    for (let d = 20000; d < 20060; d += 1) {
      selectStretchPrograms({ hour: 15, occupation: 'desk_job', dailyActivityLevel: 'mostly_sitting', dayIndex: d })
        .forEach(p => picks.add(p.id))
    }
    expect(picks.has('wrist-forearm')).toBe(true)
  })

  it('drops a program whose whole focus the user\'s injury rules out', () => {
    const rows = selectStretchPrograms({ hour: 15, injuries: ['lower_back'], dayIndex: 20000 })
    expect(rows.map(p => p.id)).not.toContain('back-hip')
    rows.forEach(p => expect(p.focus).not.toContain('lower_back'))
  })

  it('drops the low-back program at the hours it would otherwise be picked', () => {
    // 22:00 biases toward back-hip, so this is the case the 15:00 assertion above can miss.
    const rows = selectStretchPrograms({ hour: 22, injuries: ['lower_back'], dayIndex: 20000 })
    expect(rows.map(p => p.id)).not.toContain('back-hip')
  })

  it('speaks the same zone vocabulary as the injury step', () => {
    // The injury step offers these ids verbatim (StepInjury's INJURY_ZONES). `contra` is matched
    // against them, so a `contra` spelled any other way silently stops filtering that injury —
    // which is how camelCase `lowerBack` once let the low-back program through. `focus` is free to
    // name descriptive zones (chest, calf) that no injury maps to.
    const INJURY_ZONE_IDS = ['shoulder', 'elbow', 'wrist', 'knee', 'ankle', 'lower_back', 'neck', 'pelvis']
    const unrecognised = [...new Set(STRETCH_BANK.flatMap(ex => ex.contra))]
      .filter(zone => !INJURY_ZONE_IDS.includes(zone))
    expect(unrecognised).toEqual([])
  })

  it('is stable for one day and turns over between days', () => {
    const at = d => selectStretchPrograms({ hour: 13, dayIndex: d }).map(p => p.id).join(',')
    expect(at(20500)).toBe(at(20500))
    const distinct = new Set(Array.from({ length: 20 }, (_, i) => at(20500 + i)))
    expect(distinct.size).toBeGreaterThan(1)
  })
})

describe('selectStretchExercises', () => {
  it.each(ALL_ZONES)('never picks a movement that loads an injured %s', zone => {
    const programIds = selectStretchPrograms({ hour: 13, dayIndex: 20000 }).map(p => p.id)
    programIds.forEach(id => {
      selectStretchExercises(id, { injuries: [zone], hour: 13, dayIndex: 20000 }).forEach(ex => {
        const bank = STRETCH_BANK.find(b => b.exerciseId === ex.exerciseId)
        expect(bank.contra).not.toContain(zone)
      })
    })
  })

  it('still fills a session when every zone is injured, using only unrestricted movements', () => {
    const picked = selectStretchExercises('full-reset', { injuries: ALL_ZONES, hour: 13, dayIndex: 20000 })
    expect(picked.length).toBeGreaterThan(0)
    picked.forEach(ex => {
      const bank = STRETCH_BANK.find(b => b.exerciseId === ex.exerciseId)
      expect(bank.contra).toEqual([])
    })
  })

  it('ignores the "none" sentinel rather than treating it as a zone', () => {
    const clean = selectStretchExercises('back-hip', { injuries: [], hour: 13, dayIndex: 20000 })
    const none = selectStretchExercises('back-hip', { injuries: ['none'], hour: 13, dayIndex: 20000 })
    expect(none.map(e => e.exerciseId)).toEqual(clean.map(e => e.exerciseId))
  })

  it('returns nothing for an unknown program rather than inventing a session', () => {
    expect(selectStretchExercises('no-such-program', { hour: 13 })).toEqual([])
  })

  it('is stable for the same day and turns over between days', () => {
    const at = dayIndex => selectStretchExercises('neck-shoulder', { hour: 13, dayIndex })
      .map(e => e.exerciseId).join(',')
    expect(at(20500)).toBe(at(20500))
    const distinct = new Set(Array.from({ length: 20 }, (_, i) => at(20500 + i)))
    expect(distinct.size).toBeGreaterThan(1)
  })

  it('draws most of the bank across a month of one context', () => {
    const seen = new Set()
    for (let d = 20000; d < 20030; d += 1) {
      selectStretchExercises('neck-shoulder', { hour: 13, occupation: 'desk_job', dailyActivityLevel: 'mostly_sitting', dayIndex: d })
        .forEach(e => seen.add(e.exerciseId))
    }
    expect(seen.size).toBeGreaterThan(STRETCH_BANK.length * 0.5)
  })
})

describe('getRecommendedProgramId', () => {
  it('names a program for every hour of the day', () => {
    const ids = STRETCH_PROGRAMS.map(p => p.id)
    for (let h = 0; h < 24; h += 1) {
      expect(ids).toContain(getRecommendedProgramId(h))
    }
  })

  it('calls for the morning session early and a desk break the rest of the day', () => {
    expect(getRecommendedProgramId(6)).toBe('morning-stretch')
    expect(STRETCH_PROGRAMS.find(p => p.id === getRecommendedProgramId(13)).kind).toBe('desk')
    expect(STRETCH_PROGRAMS.find(p => p.id === getRecommendedProgramId(2)).kind).toBe('desk')
  })
})

describe('buildStretchRoutines', () => {
  it('returns exactly the card\'s rows, each with a filled session and summed duration', () => {
    const routines = buildStretchRoutines({ hour: 13, dayIndex: 20000 })
    expect(routines).toHaveLength(2)
    routines.forEach(r => {
      expect(r.exercises.length).toBeGreaterThan(0)
      const totalSec = r.exercises.reduce((sum, ex) => sum + ex.durationSec, 0)
      expect(r.durationMin).toBe(Math.max(1, Math.round(totalSec / 60)))
    })
  })

  it('marks exactly one row as the current one, and it is the first', () => {
    for (let h = 0; h < 24; h += 1) {
      const routines = buildStretchRoutines({ hour: h, dayIndex: 20000 })
      expect(routines.filter(r => r.isNow)).toHaveLength(1)
      expect(routines[0].isNow).toBe(true)
    }
  })

  it('badges a row at every hour whatever the user is injured in', () => {
    // When an injury cancels the hour's program the badge used to disappear, leaving a card with
    // no "الان" on it at all. It now follows the row that took the first slot.
    for (let h = 0; h < 24; h += 1) {
      for (const zone of ALL_ZONES) {
        const routines = buildStretchRoutines({ hour: h, injuries: [zone], dayIndex: 20000 })
        expect(routines.filter(r => r.isNow), `hour ${h}, injured ${zone}`).toHaveLength(1)
        expect(routines[0].isNow).toBe(true)
      }
    }
  })

  it('names the zones the session actually lands on', () => {
    buildStretchRoutines({ hour: 13, dayIndex: 20000 }).forEach(r => {
      expect(r.subtitle).toContain('تمرکز روی')
      expect(r.subtitle).toContain(focusLabelOf(r.exercises))
    })
  })

  it('carries every field the card and the sheet render', () => {
    buildStretchRoutines({ hour: 13, dayIndex: 20000 }).forEach(r => {
      ;['id', 'title', 'subtitle', 'avatarType', 'accentColor', 'suitableTimeLabel', 'desc', 'durationMin', 'exercises']
        .forEach(key => expect(r[key]).toBeDefined())
      expect(r.exercises[0]).toMatchObject({
        exerciseId: expect.any(String),
        durationSec: expect.any(Number),
      })
    })
  })

  it('shows two different desk breaks, never the same one twice', () => {
    for (let d = 20000; d < 20030; d += 1) {
      const ids = buildStretchRoutines({ hour: 13, dayIndex: d }).map(r => r.id)
      expect(new Set(ids).size).toBe(ids.length)
    }
  })
})

describe('isStretchCardTime', () => {
  it('shows the card only inside the 07:00–21:00 window', () => {
    for (let h = 0; h < 24; h += 1) {
      expect(isStretchCardTime(h)).toBe(h >= 7 && h < 21)
    }
  })

  it('includes the start edge and excludes the end edge', () => {
    expect(isStretchCardTime(7)).toBe(true)
    expect(isStretchCardTime(20)).toBe(true)
    expect(isStretchCardTime(21)).toBe(false)
    expect(isStretchCardTime(6)).toBe(false)
  })
})
