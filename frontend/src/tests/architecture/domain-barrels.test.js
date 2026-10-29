// One barrel per domain, and it is the only door out. Nothing else in the tree holds a domain
// to its public names, so this does: every folder under domains/ must publish an index.js, the
// barrel must not default-export (a default invites binding the wrong module), and it must not
// reach into another domain — a domain that needs a neighbour goes through the neighbour's
// barrel, and the neighbour is the one that decides what that means.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'

const dir = new URL('../../domains/', import.meta.url)
const names = readdirSync(dir).filter(n => statSync(new URL(n + '/', dir)).isDirectory())
const sourceOf = name => readFileSync(new URL(`${name}/index.js`, dir), 'utf8')
// `export *` hides the names one level down, so the promised names are looked up in the
// barrel and in the sub-barrels it star-re-exports from.
const exportsTextOf = name => {
  const root = sourceOf(name)
  const sub = [...root.matchAll(/export \* from '([^']+)'/g)]
    .map(([, spec]) => readFileSync(new URL(`${name}/${spec.slice(2)}`, dir), 'utf8'))
  return [root, ...sub].join('\n')
}

describe('the domain barrels', () => {
  it('every domain publishes one', () => {
    expect(names.length).toBeGreaterThanOrEqual(20)
    for (const name of names) {
      expect(() => sourceOf(name), `domains/${name}/ has no index.js`).not.toThrow()
    }
  })

  it('never re-exports a default, so no module can accidentally bind the wrong one', () => {
    for (const name of names) {
      const src = sourceOf(name)
      expect(src, `domains/${name}/index.js default-exports`).not.toMatch(/^\s*export\s+default\b/m)
      expect(src, `domains/${name}/index.js re-exports a default`).not.toMatch(/export\s*\{[^}]*\bdefault\s*(?:,|\})/)
    }
  })

  it('spells its public surface out instead of star-re-exporting', () => {
    // `export *` lets a second provider of the same name silently take over (or, with two, hide
    // it as ambiguous). The root barrel lists names; the feature sub-barrels may still star.
    for (const name of names) {
      expect(sourceOf(name), `domains/${name}/index.js uses export *`).not.toMatch(/^\s*export\s*\*\s+from/m)
    }
  })

  it('reaches only into its own folder', () => {
    const escapes = []
    for (const name of names) {
      for (const [, spec] of sourceOf(name).matchAll(/\bfrom\s+'([^']+)'/g)) {
        if (spec.startsWith('@domains/') && !spec.startsWith(`@domains/${name}/`)) escapes.push(`${name}/index.js :: ${spec}`)
        if (spec.startsWith('..') && !spec.startsWith(`../../../${name}/`)) escapes.push(`${name}/index.js :: ${spec}`)
      }
    }
    expect(escapes).toEqual([])
  })

  // The names the shell and the other layers actually reach for, held to by name. Pages
  // live in views/ and are published by the views barrels, not from here.
  const WANTED = {
    today: ['WaterTrackerCard', 'NutritionTodayCard'],
    plan: ['deleteRoutineWithUndo', 'takeOutOfLoop'],
    stats: ['ActivityHeatmapCard', 'ProgressPhotoUploadModal'],
    exercises: ['ExerciseCatalogList'],
    health: ['HealthSyncCard'],
    weight: ['WeightHeroCard'],
    coaching: ['CoachChallengeCreatorModal'],
    challenges: ['CHALLENGE_CATEGORIES'],
    companion: ['CompanionBadge'],
    nutrition: ['DEFAULT_DIET_PLAN', 'DEFAULT_NUTRITION_TARGETS'],
  }

  for (const [name, wanted] of Object.entries(WANTED)) {
    it(`${name}/ publishes every name it claims to`, () => {
      const src = exportsTextOf(name)
      for (const key of wanted) {
        expect(src, `domains/${name}/index.js is missing \`${key}\``).toMatch(new RegExp(`\\b${key}\\b`))
      }
    })
  }
})
