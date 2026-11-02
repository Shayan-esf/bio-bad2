// A `#!` line is only legal at the top of the process entry. Vite's SSR transform strips it from a
// module before V8 sees it — but only when the line ends with `\n`: with CRLF the `#!` survives and
// the import dies as `SyntaxError: Invalid or unexpected token`, which vitest reports against
// whichever test first imports the file, with no location. check-mobile-bundle.mjs hit exactly that
// and its suite collected no tests for a whole refactor wave.
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'

const FE = resolve(process.cwd())
const ROOTS = [join(FE, 'src'), join(FE, 'scripts'), resolve(FE, '..', 'scripts')]

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name.startsWith('.')) continue
    const f = join(dir, entry.name)
    if (entry.isDirectory()) walk(f, out)
    else if (/\.(jsx?|mjs)$/.test(entry.name)) out.push(f)
  }
  return out
}

const files = ROOTS.flatMap(dir => walk(dir))
const tests = files.filter(f => /\.test\.(jsx?|mjs)$/.test(basename(f)))
const shebang = new Map(files.filter(f => readFileSync(f, 'utf8').startsWith('#!')).map(f => [f, f]))

// Only local specifiers: a bare package or an alias never resolves into these roots.
const IMPORTED = /(?:^|\n)\s*(?:import|export)\s[^'"]*?from\s*['"](\.[^'"]+)['"]/g

describe('a test must not import a CRLF shebang script', () => {
  const broken = []
  for (const test of tests) {
    const src = readFileSync(test, 'utf8')
    for (const m of src.matchAll(IMPORTED)) {
      const target = resolve(dirname(test), m[1])
      if (!shebang.has(target)) continue
      if (!/\r/.test(readFileSync(target, 'utf8').split('\n')[0])) continue
      broken.push(`${relative(FE, test).replace(/\\/g, '/')} imports ${relative(FE, target).replace(/\\/g, '/')} (#!/CRLF)`)
    }
  }
  it('every script a test imports parses through Vite', () => {
    expect(broken).toEqual([])
  })
})
