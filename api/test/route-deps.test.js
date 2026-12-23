/* P7.5.c — the bag and the factories, measured against each other.
 *
 * server.js builds `routeDeps` and hands the same bag to every route factory; each factory
 * destructures the names it wants. `kernel/wiring.js` refuses to boot when the two disagree, but a
 * boot only proves the case the current switches make — PASSWORD_LOGIN and MEDIA_UPLOADS both off
 * would hide two factories here. So this test reads the source, resolves every factory regardless of
 * the flags, and asks the same question: does the bag answer every name, and is any name carried for
 * nobody? `adminRoutes(ctx)` takes the bag whole, so its tables are read from their own files.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { declaredDeps, missingBagKeys } from '../kernel/wiring.js'

const API = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const serverSrc = fs.readFileSync(path.join(API, 'server.js'), 'utf8')
const routesSrc = fs.readFileSync(path.join(API, 'bootstrap', 'routes.js'), 'utf8')

function bagKeys() {
  const block = /const routeDeps = \{([\s\S]*?)\n\};/.exec(serverSrc)
  assert.ok(block, 'server.js no longer holds the routeDeps literal this test reads')
  const keys = new Set()
  for (const entry of block[1].split(/[,\n]/)) {
    const name = entry.trim().split(':')[0].trim()
    if (/^[A-Za-z_$][\w$]*$/.test(name)) keys.add(name)
  }
  return keys
}

/* factory name → the module that declares it, and the list in the order the tables merge */
function wiredFactories() {
  const modules = new Map()
  for (const m of routesSrc.matchAll(/import\s*\{([^}]+)\}\s*from\s*'([^']+)'/g)) {
    for (const raw of m[1].split(',')) {
      const piece = raw.trim()
      if (!piece) continue
      const as = /\s+as\s+/.test(piece) ? piece.split(/\s+as\s+/)[1] : piece
      modules.set(as, m[2].replace(/^\.\.\//, './'))
    }
  }
  const list = /const routeFactories = \[([\s\S]*?)\n  \];/.exec(routesSrc)
  assert.ok(list, 'bootstrap/routes.js no longer holds the routeFactories array this test reads')
  const names = [...new Set([...list[1].matchAll(/(\w+)/g)].map(m => m[1]))]
    .filter(name => modules.has(name))
  return names.map(name => [name, modules.get(name)])
}

/* The twelve admin tables read the bag through adminRoutes(ctx), which names no keys of its own. */
async function adminTableNames() {
  const index = fs.readFileSync(path.join(API, 'modules', 'admin', 'index.js'), 'utf8')
  const files = [...index.matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)].map(m => m[1])
  const names = new Set()
  for (const file of files) {
    const src = fs.readFileSync(path.join(API, 'modules', 'admin', file), 'utf8')
    for (const m of src.matchAll(/(?:function|const)\s+\w+\s*(?:=\s*)?\(\s*\{([^}]*)\}/g)) {
      for (const entry of m[1].split(',')) {
        const name = entry.trim().split(/[:=]/)[0].trim()
        if (/^[A-Za-z_$][\w$]*$/.test(name)) names.add(name)
      }
    }
  }
  return { files: files.length, names }
}

const bag = Object.fromEntries([...bagKeys()].map(k => [k, k]))
const wired = await wiredFactories()
const factories = {}
for (const [name, source] of wired) {
  const mod = await import(pathToFileURL(path.join(API, source.replace(/^\.\//, ''))).href)
  assert.equal(typeof mod[name], 'function', `${name} is not a function exported by ${source}`)
  factories[name] = mod[name]
}

test('every server.js route factory resolves to a real exported function', () => {
  assert.ok(wired.length >= 24, `only ${wired.length} factories were found in server.js`)
  assert.deepEqual(Object.keys(factories).sort(), wired.map(([n]) => n).sort())
})

test('the bag answers every name a factory destructures, flags aside', () => {
  assert.deepEqual(missingBagKeys(factories, bag), [])
})

test('no bag key is carried for a factory that never asks for it', async () => {
  const used = new Set()
  const wholeBag = []
  for (const [name, build] of Object.entries(factories)) {
    const deps = declaredDeps(build)
    if (deps === 'whole') wholeBag.push(name); else for (const d of deps) used.add(d)
  }
  assert.deepEqual(wholeBag, ['adminRoutes'], 'a second factory takes the bag whole — the dead-key sweep below cannot see through it')
  const admin = await adminTableNames()
  assert.equal(admin.files, 15, 'modules/admin/index.js no longer merges fifteen tables')
  for (const name of admin.names) used.add(name)
  assert.deepEqual([...bagKeys()].filter(k => !used.has(k)).sort(), [], 'routeDeps carries a name nobody destructures')
})
