// The codemod is what every wave moves the tree with, so its rules are pinned here: a specifier
// crossing a layer becomes an alias, one staying inside a layer stays relative, and the paths the
// lexer cannot see (glob patterns, the pack keys those globs are indexed with, vi.mock ids) move
// with the file that holds them.
import { describe, expect, it } from 'vitest'
import { mapPath, emit, resolveToRel, planRewrites, normalizeMoves } from './codemod.mjs'

const moves = normalizeMoves([
  { from: 'src/lib/api', to: 'src/shared/api' },
  { from: 'src/lib/app/mobile.js', to: 'src/app/lib/mobile.js' },
  { from: 'src/store/core/useStore.js', to: 'src/store/core/useStore.js' },
])

const tree = new Set([
  'src/store/core/useStore.js',
  'src/shared/api/api.js',
  'src/app/lib/mobile.js',
  'src/lib/i18n/i18n-core.js',
  'src/data/i18n/instr/en.js',
])
const existsFile = rel => tree.has(rel)

describe('mapPath', () => {
  it('follows a directory move and leaves unmoved paths alone', () => {
    expect(mapPath('src/lib/api/sha256.js', moves)).toBe('src/shared/api/sha256.js')
    expect(mapPath('src/views/today/Home.jsx', moves)).toBe('src/views/today/Home.jsx')
    // longest prefix wins: the file move is not shadowed by a shorter directory rule
    expect(mapPath('src/lib/app/mobile.js', moves)).toBe('src/app/lib/mobile.js')
  })
})

describe('emit', () => {
  it('names the layer when the target sits in another one', () => {
    expect(emit('src/store/core/useStore.js', 'src/shared/api/api.js', '../../store/core/useStore.js'))
      .toBe('@store/core/useStore.js')
  })

  it('keeps a sibling import relative', () => {
    expect(emit('src/shared/api/api.js', 'src/shared/api/audit.js', './api.js')).toBe('./api.js')
  })

  it('reaches the repo-root api as @server', () => {
    expect(emit('../api/password.js', 'src/shared/api/api.js', '../../../../api/password.js')).toBe('@server/password.js')
  })

  it('keeps a plain-node importer relative, even towards the repo api', () => {
    expect(emit('../api/modules/calories/csv-loader.js', 'vite.config.js', '../api/modules/calories/csv-loader.js'))
      .toBe('../api/modules/calories/csv-loader.js')
  })

  it('drops the extension when the original had none', () => {
    expect(emit('src/store/core/useStore.js', 'src/shared/api/api.js', '../../store/core/useStore')).toBe('@store/core/useStore')
  })
})

describe('resolveToRel', () => {
  it('resolves aliases and relative specifiers against the importer', () => {
    expect(resolveToRel('@store/core/useStore.js', 'src/x.js')).toBe('src/store/core/useStore.js')
    expect(resolveToRel('@server/password.js', 'src/x.js')).toBe('../api/password.js')
    expect(resolveToRel('../../lib/i18n/i18n-core.js', 'src/lib/api/api.js')).toBe('src/lib/i18n/i18n-core.js')
    expect(resolveToRel('react', 'src/x.js')).toBe(null)
  })
})

describe('planRewrites', () => {
  it('moves glob patterns and the pack keys indexed from them with the file', () => {
    const source = [
      "import { x } from '../../store/core/useStore.js'",
      "vi.mock('../../store/core/useStore.js', () => ({}))",
      "const packs = import.meta.glob('../../instr/*.js')",
      "const pack = packs['../../instr/en.js']",
    ].join('\n')
    const { text } = planRewrites({
      source,
      rel: 'src/lib/i18n/i18n.js',
      newRel: 'src/shared/lib/i18n/i18n.js',
      moves: normalizeMoves([
        { from: 'src/lib/i18n', to: 'src/shared/lib/i18n' },
        { from: 'src/instr', to: 'src/data/i18n/instr' },
      ]),
      existsFile: rel => ['src/store/core/useStore.js', 'src/instr/en.js'].includes(rel),
    })
    expect(text).toContain("import { x } from '@store/core/useStore.js'")
    expect(text).toContain("vi.mock('@store/core/useStore.js', () => ({}))")
    expect(text).toContain("import.meta.glob('../../../data/i18n/instr/*.js')")
    expect(text).toContain("packs['../../../data/i18n/instr/en.js']")
  })

  it('keeps the trailing slash of a concatenated pack key so the language still lands in the path', () => {
    const { text } = planRewrites({
      source: "const pack = descPacks['../../instr/' + lang + '.js']",
      rel: 'src/lib/i18n/i18n.js',
      newRel: 'src/lib/i18n/i18n.js',
      moves: normalizeMoves([{ from: 'src/instr', to: 'src/data/i18n/instr' }]),
      existsFile: rel => rel === 'src/instr' || rel === 'src/instr/index.js' || rel === 'src/instr.js',
    })
    expect(text).toBe("const pack = descPacks['../../data/i18n/instr/' + lang + '.js']")
  })

  it('re-anchors a pack key left one level short by an earlier move of the importer', () => {
    // i18n.js moved from src/lib/i18n to src/shared/lib/i18n; its globbed keys were not rewritten
    // then, so a later run has to read the key itself: a pack always lives in src/data/i18n.
    const { text } = planRewrites({
      source: [
        "const localePacks = import.meta.glob('../../../data/i18n/locales/*.js')",
        "const dict = await localePacks['../../data/i18n/locales/' + base + '.js']()",
        "const instr = await instrPacks['../../data/i18n/instr/en.js']()",
        "const names = packs[`../../data/i18n/locales/${code}.js`]",
      ].join('\n'),
      rel: 'src/shared/lib/i18n/i18n.js',
      newRel: 'src/shared/lib/i18n/i18n.js',
      moves: [],
      existsFile: () => true,
    })
    expect(text).toContain("localePacks['../../../data/i18n/locales/' + base + '.js']")
    expect(text).toContain("instrPacks['../../../data/i18n/instr/en.js']")
    expect(text).toContain("packs[`../../../data/i18n/locales/${code}.js`]")
    expect(text).toContain("import.meta.glob('../../../data/i18n/locales/*.js')")
  })

  it('keeps a specifier inside the layer relative', () => {
    const { text } = planRewrites({
      source: "import { api } from './api.js'",
      rel: 'src/lib/api/audit.js',
      newRel: 'src/shared/api/audit.js',
      moves: normalizeMoves([{ from: 'src/lib/api', to: 'src/shared/api' }]),
      existsFile: () => true,
    })
    expect(text).toBe("import { api } from './api.js'")
  })

  it('leaves a file with nothing moving exactly as it was', () => {
    const source = "import a from './a.js'\nimport b from 'react'"
    const { text, edits } = planRewrites({ source, rel: 'src/views/a.js', newRel: 'src/views/a.js', moves, existsFile: () => true })
    expect(edits).toEqual([])
    expect(text).toBe(source)
  })
})
