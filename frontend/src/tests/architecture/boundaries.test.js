// The layer contract, held to by a test rather than by memory. src/ is split into layers:
//
//   app/      the shell: entry point, router, providers, styles, platform glue (app/lib)
//   shared/   reusable primitives, api client, hooks, i18n — no business domain
//   domains/  one folder per business domain, each with its own lib/, components/, features/
//   views/    route pages and the wiring that mounts them
//   data/     static data (locales, instructions, exercise json) — imported, never importing
//   store/    the client state stores
//
// The rules below are the ones the tree holds today. Where a dependency contradicts the
// intended direction it is pinned by file and specifier, so it can be paid off one at a time
// but a new one cannot sneak in. Every pinned entry says why it exists.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'

const LAYERS = ['app', 'shared', 'domains', 'views', 'data', 'store']
const here = new URL('../../', import.meta.url)

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = new URL(e.name + (e.isDirectory() ? '/' : ''), dir)
    if (e.isDirectory()) walk(p, out)
    else if (/\.(js|jsx|mjs)$/.test(e.name)) out.push(p)
  }
  return out
}

const files = LAYERS.flatMap(layer => walk(new URL(layer + '/', here)))
const rel = url => decodeURIComponent(url.pathname).replace(/^\/?.*?\/src\//, 'src/')

// import … from 'x', import('x'), plus the vitest mocks that must name the same module.
const SPEC_RE = /\bfrom\s+'([^']+)'|\bimport\s*\(\s*'([^']+)'\s*\)|\bvi\.(?:mock|doMock|unmock|importActual|importMock)\(\s*'([^']+)'/g

function importsOf(url) {
  const text = readFileSync(url, 'utf8')
  return [...text.matchAll(SPEC_RE)].map(m => m[1] || m[2] || m[3])
}

const layerOf = file => file.split('/')[1]
const aliasLayer = spec => (spec.startsWith('@') ? spec.slice(1).split('/')[0] : null)

// A relative specifier that leaves its own layer, in its normalised form.
function relativeTarget(file, spec) {
  if (!spec.startsWith('.')) return null
  const dir = file.slice(0, file.lastIndexOf('/'))
  const parts = dir.split('/')
  for (const p of spec.split('/')) {
    if (p === '..') parts.pop()
    else if (p !== '.') parts.push(p)
  }
  return parts.join('/')
}

const edges = files.map(url => {
  const file = rel(url)
  return { file, from: layerOf(file), specs: importsOf(url) }
})

const offenders = predicate => edges.flatMap(e => e.specs.filter(spec => predicate(e, spec)).map(spec => `${e.file} :: ${spec}`))

const isAlias = (spec, name) => spec === `@${name}` || spec.startsWith(`@${name}/`)

describe('layer boundaries', () => {
  it('never reaches another layer through a relative path — that is what the aliases are for', () => {
    const bad = edges.flatMap(e => e.specs
      .map(spec => ({ spec, target: relativeTarget(e.file, spec) }))
      // scripts/ and the repo root are tooling, not a layer.
      .filter(({ target }) => target && target.startsWith('src/') && layerOf(target) !== e.from)
      .map(({ spec }) => `${e.file} :: ${spec}`))
    expect(bad).toEqual([])
  })

  // The locale packs inherit from one another (pt-BR from pt), so data/ may import its own.
  it('keeps data/ a leaf: static data imports nothing from outside data/', () => {
    const bad = offenders((e, spec) => e.from === 'data' && !isAlias(spec, 'data') && !spec.startsWith('.'))
    expect(bad).toEqual([])
  })

  // shared/ is the bottom of the app: it may not know about a domain, a view or the shell.
  // Platform glue (sound, haptics, keyboard, camera) is the one thing it may call, because that
  // glue is itself the bottom — app/lib is the phone, not the app.
  it('shared/ imports app/lib glue only, and a pinned set of domain values', () => {
    const PINNED = new Set([
      // i18n needs the language catalogue list to know which packs to load.
      'src/shared/lib/i18n/i18n-core.js :: @domains/exercises/lib/catalogue-langs.js',
      // The Persian format helpers name plan tiers and the Coach's secrets need the API base.
      'src/shared/lib/i18n/format.js :: @domains/subscription/lib/subscription.js',
      'src/shared/api/cf-access.js :: @domains/coaching/lib/coach/coach-secrets.js',
      // The calorie dataset is seeded from the calorie feature's food table.
      'src/shared/lib/nutrition/calorie-dataset.js :: @domains/nutrition/features/calories/high_protein_foods.json',
      // The stored profile carries the companion's choices.
      'src/shared/lib/profile/profile-sync.js :: @domains/companion/store/companion-store.js',
      // Shared widgets that read a workout day / badge / body map value.
      'src/shared/ui/CalendarMonthModal.jsx :: @domains/workout/lib/day-notes.js',
      'src/shared/ui/DateStrip.jsx :: @domains/workout/lib/day-notes.js',
      'src/shared/ui/DurationWheel.jsx :: @domains/workout/lib/progression/duration.js',
      'src/shared/ui/ChangelogModal.jsx :: @domains/subscription/lib/subscription.js',
      'src/shared/ui/UserExclusiveBadge.jsx :: @domains/badges/lib/exclusiveBadges.js',
      'src/shared/ui/charts/BodyMap.jsx :: @domains/exercises/lib/body-paths.js',
      'src/shared/ui/charts/BodyMap.jsx :: @domains/exercises/lib/muscles.js',
      'src/shared/ui/charts/Heatmap.jsx :: @domains/workout/lib/day-notes.js',
      'src/shared/ui/charts/Heatmap.jsx :: @domains/workout/lib/history/history.js',
      // Tests that read the catalogue itself.
      'src/shared/api/cf-access.test.js :: @domains/sync/lib/remote.js',
      'src/shared/lib/i18n/i18n-core.test.js :: @domains/exercises/lib/exercises-data.js',
      'src/shared/lib/i18n/locale-coverage.test.js :: @domains/exercises/lib/exercises.js',
      'src/shared/lib/i18n/pt-br-instructions.test.js :: @domains/exercises/lib/exercises-data.js',
      'src/shared/lib/i18n/zh-tw-instructions.test.js :: @domains/exercises/lib/exercises-data.js',
      'src/shared/lib/nutrition/calorie-dataset.test.js :: @domains/nutrition/features/calories/calorie-model.js',
      'src/shared/lib/nutrition/calorie-dataset.test.js :: @domains/nutrition/lib/diet/diet-service.js',
      'src/shared/ui/charts/BodyMap.test.jsx :: @domains/exercises/lib/body-paths.js',
      'src/shared/ui/charts/Heatmap.test.jsx :: @domains/workout/lib/history/history.js',
    ])
    const bad = offenders((e, spec) => {
      if (e.from !== 'shared') return false
      if (isAlias(spec, 'views')) return true
      if (isAlias(spec, 'app')) return !spec.startsWith('@app/lib/')
      if (isAlias(spec, 'domains')) return !PINNED.has(`${e.file} :: ${spec}`)
      return false
    })
    expect(bad).toEqual([])
  })

  // store/ holds the persisted schema, so it knows domain lib code (defaults, merge rules) and
  // the shell it lives in (sheets, sound, platform). It must not know a domain's UI or a view.
  it('store/ imports domain lib/platform modules, never components or views', () => {
    const bad = offenders((e, spec) => {
      if (e.from !== 'store') return false
      if (isAlias(spec, 'views')) return true
      if (isAlias(spec, 'app')) return !(spec.startsWith('@app/lib/') || spec === '@app/sheets.jsx')
      if (isAlias(spec, 'domains')) return !/^@domains\/[a-z-]+\/(lib|platform)\//.test(spec)
      return false
    })
    expect(bad).toEqual([])
  })

  it('domain code imports domain libs and app/lib glue, but never a view', () => {
    // Two pages are still rendered from inside a domain: the connection sheets are exported by
    // the sign-in page, and the trial card embeds the onboarding questionnaire.
    const PINNED = new Set([
      'src/domains/sync/components/ServerSync.jsx :: @views/auth/MobileOnboarding.jsx',
      'src/domains/sync/components/ServerSync.leave.test.jsx :: @views/auth/MobileOnboarding.jsx',
      'src/domains/sync/components/ServerSync.media.test.jsx :: @views/auth/MobileOnboarding.jsx',
      'src/domains/sync/components/SyncBanner.test.jsx :: @views/auth/MobileOnboarding.jsx',
      'src/domains/today/features/trial-program/TodayTrialProgramCard.jsx :: @views/auth/OnboardingQuestionnaireView.jsx',
    ])
    const bad = offenders((e, spec) => {
      if (e.from !== 'domains') return false
      if (isAlias(spec, 'views')) return !PINNED.has(`${e.file} :: ${spec}`)
      if (isAlias(spec, 'app')) return !(spec.startsWith('@app/lib/') || spec === '@app/sheets.jsx')
      return false
    })
    expect(bad).toEqual([])
  })

  // The UI of a domain is public only through its barrel: another domain that wants a card, a
  // sheet or a screen goes to `@domains/<x>/index.js`, so those files can be moved or split
  // inside their own folder. Pure `.js` modules (lib/, platform/, models) stay directly
  // importable: routing them through a barrel would fold every domain into one module cycle, and
  // a cycle around a top-level `const` is a runtime TDZ, not a style question.
  it('reaches another domain’s UI through its index.js, never a deep .jsx', () => {
    // Pinned by resolved target, not by spelling: a relative path and an alias name the same
    // file, and the codemod is allowed to rewrite one into the other.
    const PINNED = new Set()
    const MOCK_RE = /\bvi\.(?:mock|doMock|unmock|importActual|importMock)\(\s*'([^']+)'/g
    const mockTargets = new Map(edges.map(e => {
      const text = readFileSync(new URL(e.file.slice('src/'.length), here), 'utf8')
      return [e.file, new Set([...text.matchAll(MOCK_RE)].map(m => m[1]))]
    }))
    const bad = offenders((e, spec) => {
      if (e.from !== 'domains') return false
      if (mockTargets.get(e.file)?.has(spec)) return false
      const own = e.file.split('/')[2]
      const target = spec.startsWith('@domains/')
        ? 'src/domains/' + spec.slice('@domains/'.length)
        : relativeTarget(e.file, spec)
      if (!target) return false
      const other = target.match(/^src\/domains\/([^/]+)/)?.[1]
      if (!other || other === own) return false
      if (target === `src/domains/${other}/index.js`) return false
      if (!target.endsWith('.jsx')) return false
      return !PINNED.has(`${e.file} :: ${target}`)
    })
    expect(bad).toEqual([])
  })

  it('views/ mount the shell only through @app/sheets and app/lib glue', () => {
    // The sheet host owns the scroll-restore handshake the workout screen must wait on.
    const PINNED = new Set([
      'src/views/workout/Workout.jsx :: @app/components/Modals.jsx',
      'src/views/workout/Workout.sheet-scroll.test.jsx :: @app/components/Modals.jsx',
      'src/views/progress/Stats.recovery.test.jsx :: @app/components/Modals.jsx',
      'src/views/workout/Workout.superset-scroll.test.jsx :: @app/components/Modals.jsx',
    ])
    const bad = offenders((e, spec) => {
      if (e.from !== 'views') return false
      if (!isAlias(spec, 'app')) return false
      return !(spec.startsWith('@app/lib/') || spec.startsWith('@app/styles/') || spec === '@app/sheets.jsx' || PINNED.has(`${e.file} :: ${spec}`))
    })
    expect(bad).toEqual([])
  })

  // sheets.jsx is one 316 KB module on purpose (until it is split): a second module instance
  // would mean a second sheet host, so every importer outside app/ must name the alias.
  it('reaches the sheet host through @app/sheets.jsx, never a path', () => {
    const bad = offenders((e, spec) => {
      const namesSheets = /(^|\/)sheets\.jsx$/.test(spec)
      if (!namesSheets) return false
      return !(spec === '@app/sheets.jsx' || (e.from === 'app' && relativeTarget(e.file, spec) === 'src/app/sheets.jsx'))
    })
    expect(bad).toEqual([])
  })
})
