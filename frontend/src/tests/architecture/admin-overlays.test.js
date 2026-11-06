// The admin console used to paint its dialogs on private full-screen layers at z-index 999–10000.
// Those sat above the shared sheet host (#modal-root, z-index 100), so a confirm or a picker opened
// from inside one of them rendered underneath and could not be clicked. Every admin dialog now goes
// through openSheet; these are the shapes that must not come back.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const admin = new URL('../../views/admin/', import.meta.url)

const sources = []
const walk = url => {
  for (const entry of readdirSync(url, { withFileTypes: true })) {
    const file = new URL(entry.name + (entry.isDirectory() ? '/' : ''), url)
    if (entry.isDirectory()) walk(file)
    else if (/\.(jsx|js)$/.test(entry.name)) sources.push({ path: fileURLToPath(file), text: readFileSync(file, 'utf8') })
  }
}
walk(admin)

describe('admin dialogs', () => {
  it('reads every admin source file', () => {
    expect(sources.length).toBeGreaterThan(40)
  })

  it('paints no full-screen layer of its own', () => {
    const inline = sources
      .filter(s => /position:\s*['"]fixed['"][^}]*inset:\s*0/s.test(s.text))
      .map(s => s.path)
    const tailwind = sources
      .filter(s => /className="[^"]*\bfixed\b[^"]*\binset-0\b/.test(s.text))
      .map(s => s.path)
    expect([...inline, ...tailwind], 'a fixed + inset:0 layer covers the sheet host').toEqual([])
  })

  it('keeps its stacking below the sheet host', () => {
    const inline = sources
      .flatMap(s => [...s.text.matchAll(/zIndex:\s*(\d+)/g)].map(m => ({ path: s.path, z: Number(m[1]) })))
      .filter(o => o.z > 100)
      .map(o => `${o.path} (z-index ${o.z})`)
    const tailwind = sources
      .flatMap(s => [...s.text.matchAll(/\bz-\[(\d+)\]/g)].map(m => ({ path: s.path, z: Number(m[1]) })))
      .filter(o => o.z > 100)
      .map(o => `${o.path} (z-[${o.z}])`)
    expect([...inline, ...tailwind], 'above #modal-root a panel swallows every sheet opened from it').toEqual([])
  })

  it('confirms destructive actions through a sheet, not the browser', () => {
    const offenders = sources.filter(s => /window\.confirm\(/.test(s.text)).map(s => s.path)
    expect(offenders, 'window.confirm blocks the app and ignores its theme').toEqual([])
  })
})
