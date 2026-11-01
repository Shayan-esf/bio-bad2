// The frontend does not only talk to the api over HTTP — it reads real files out of ../api: the
// Coach's core is bundled into the phone build, and several tests read the server's own sources to
// pin wording and shapes. Nothing in the api's tree sees those references, so a move on that side
// lands here as a broken build. The 2026-11-01 sweep of api/<domain> into api/modules/<domain>
// broke three of them (a readFileSync and two imports) and `npm run build` was the only thing that
// noticed. This walks every source file and each reference that names a backend *file* — not an
// HTTP route, which lives in the api's router and is not this test's business — and fails when the
// path exists nowhere. A reference may be written against its own file or against frontend/, which
// is where the suite runs, so both readings count as resolved.
import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const here = new URL('../../', import.meta.url) // frontend/src/
const FRONTEND = fileURLToPath(new URL('../../../', import.meta.url))
const API = fileURLToPath(new URL('../../../../api/', import.meta.url))

function walk(dir, out = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(new URL(e.name + '/', dir), out)
    else if (/\.(js|jsx|mjs)$/.test(e.name)) out.push(fileURLToPath(dir + e.name))
  }
  return out
}

// A specifier that starts at the api alias, or a relative run that ends inside the api tree.
const ALIAS = /['"`]@server\/([^'"`]+)['"`]/g
const RELATIVE = /['"`]((?:\.\.\/)+api\/[^'"`]+)['"`]/g

const targets = [...walk(here), join(FRONTEND, 'vite.config.js')]

describe('frontend references into the api tree resolve on disk', () => {
  it('every @server and ../api file reference exists', () => {
    const missing = []
    for (const file of targets) {
      const src = readFileSync(file, 'utf8')
      for (const [, rel] of src.matchAll(ALIAS)) {
        if (!existsSync(join(API, rel))) missing.push(`${file.replace(FRONTEND, '')} :: @server/${rel}`)
      }
      for (const [, rel] of src.matchAll(RELATIVE)) {
        const fromFile = resolve(dirname(file), rel)
        const fromFrontend = resolve(FRONTEND, rel)
        if (!existsSync(fromFile) && !existsSync(fromFrontend)) {
          missing.push(`${file.replace(FRONTEND, '')} :: ${rel}`)
        }
      }
    }
    expect(missing).toEqual([])
  })
})
