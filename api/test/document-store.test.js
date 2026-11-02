/* store/document.js is the shape nine stores agreed on, so the test is about the places they did
   NOT agree: a compact file versus an indented one, a millisecond `updatedAt` versus an ISO text,
   a credential file at 0o600, a record under DATA/coach/, a corrupt file that one store reported at
   `error` and another never mentioned. Each of those has to survive being folded into one factory,
   because a store that starts writing different bytes than it read is a data migration nobody asked
   for. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createDocumentStore } from '../store/document.js'

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'document-store-'))

// The envelope three of the nine stores actually keep.
const envelope = (value, uid, at) => ({
  version: 1,
  uid: String(uid || ''),
  plans: Array.isArray(value?.plans) ? value.plans : [],
  activePlanId: value?.activePlanId || null,
  updatedAt: at || null
})

test('the filename is the prefix, the sanitised uid, and nothing else', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'diet', shape: envelope })
  assert.equal(store.fileFor('u_1'), path.join(data, 'diet-u_1.json'))
  // the same strip every one of these stores did by hand: what is not an id character disappears
  assert.equal(store.fileFor('../../etc/passwd'), path.join(data, 'diet-etcpasswd.json'))
  assert.equal(store.fileFor('شایا'), path.join(data, 'diet-.json'), 'a non-Latin uid is not a filename')
  assert.equal(store.fileFor(null), null)
  assert.equal(store.fileFor(''), null)
})

test('a missing file is the default document, not an error, and not a write', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'diet', shape: envelope })
  assert.deepEqual(store.load('someone'), { version: 1, uid: 'someone', plans: [], activePlanId: null, updatedAt: null })
  assert.equal(fs.readdirSync(data).length, 0, 'reading created a file')
  assert.equal(store.load(null), null)
})

test('empty is the same default without reading, because two stores handed it to a caller with no uid', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'diet', shape: envelope })
  assert.equal(store.load(null), null, 'load needs a profile to look up')
  assert.deepEqual(store.empty(null), { version: 1, uid: '', plans: [], activePlanId: null, updatedAt: null })
  assert.deepEqual(store.empty('u'), { version: 1, uid: 'u', plans: [], activePlanId: null, updatedAt: null })
  assert.equal(fs.existsSync(path.join(data, 'diet-.json')), false, 'asking for the default writes nothing')
})

test('a file that will not parse comes back as the default and says so once', () => {
  const data = temp()
  fs.writeFileSync(path.join(data, 'diet-x.json'), '{ not json')
  const store = createDocumentStore({ dataDir: data, prefix: 'diet', shape: envelope, tag: 'diet-store' })
  const said = []
  const real = console.error
  console.error = (...a) => said.push(a.join(' '))
  try { assert.deepEqual(store.load('x').plans, []) }
  finally { console.error = real }
  assert.equal(said.length, 1)
  assert.match(said[0], /^\[diet-store\] Error reading diet file for x: /)
})

test('the read-error level is the store\'s, because the nine were not equally loud', () => {
  const data = temp()
  fs.writeFileSync(path.join(data, 'health-y.json'), '{ not json')
  const loud = []
  const quiet = createDocumentStore({ dataDir: data, prefix: 'health', shape: v => v, log: null })
  const warn = createDocumentStore({ dataDir: data, prefix: 'health', shape: v => v, log: 'warn', tag: 'health-store' })
  const realWarn = console.warn, realError = console.error
  console.warn = (...a) => loud.push(a.join(' '))
  console.error = () => { throw new Error('a warn store must not reach console.error') }
  try {
    assert.equal(quiet.load('y'), null, 'existsSync passed, parse threw, so the default it is')
    warn.load('y')
  } finally { console.warn = realWarn; console.error = realError }
  assert.equal(loud.length, 1)
  assert.match(loud[0], /^\[health-store\] Error reading health file for y: /)
})

test('a save writes the shaped document, indented, and returns it', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'diet', shape: envelope })
  const saved = store.save('u', { plans: [{ id: 'p1' }], activePlanId: 'p1' })
  assert.deepEqual(saved.plans, [{ id: 'p1' }])
  assert.match(saved.updatedAt, /^\d{4}-\d{2}-\d{2}T/, 'a fresh ISO stamp, as each store did')
  const text = fs.readFileSync(store.fileFor('u'), 'utf8')
  assert.equal(text, JSON.stringify(saved, null, 2), 'the bytes on disk are the bytes the store wrote before')
  assert.ok(!fs.existsSync(store.fileFor('u') + '.tmp'), 'the temporary file went with the rename')
})

test('indent null keeps a compact file compact', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'health', shape: (v, uid) => ({ uid: String(uid), n: v?.n ?? 0 }), indent: null })
  store.save('u', { n: 5 })
  assert.equal(fs.readFileSync(store.fileFor('u'), 'utf8'), '{"uid":"u","n":5}')
})

test('a store whose file is the value itself keeps it that way', () => {
  const data = temp()
  // shape normalises what is on disk in both directions, so a bare-array file (the vision
  // telemetry log) needs a shape that reads an array and writes one.
  const store = createDocumentStore({ dataDir: data, prefix: 'vision-telemetry', shape: v => Array.isArray(v) ? v : [] })
  const saved = store.save('u', [1, 2])
  assert.deepEqual(saved, [1, 2])
  assert.equal(fs.readFileSync(store.fileFor('u'), 'utf8'), JSON.stringify(saved, null, 2))
  assert.deepEqual(store.load('u'), [1, 2])
  assert.deepEqual(store.load('other'), [])
})

test('the coach record lives in its own directory, named after the bare uid, created on write', () => {
  const data = temp()
  const store = createDocumentStore({
    dataDir: data, prefix: null, dir: 'coach', indent: null, log: null,
    shape: (v, uid) => ({ ...{ daily: null, current: null, pending: null, history: [] }, ...(v || {}) })
  })
  assert.equal(store.fileFor('abc'), path.join(data, 'coach', 'abc.json'))
  assert.equal(store.fileFor('a/b'), path.join(data, 'coach', 'ab.json'), 'the unsafe character goes, the uid stays one name')
  store.save('abc', { current: 'one' })
  assert.deepEqual(store.load('abc').current, 'one')
  assert.deepEqual(fs.readdirSync(path.join(data, 'coach')), ['abc.json'])
  // the folder is part of the API because one consumer lists it: the Coach sweeps every record
  assert.equal(store.folder, path.join(data, 'coach'))
})

test('a singleton file is one file, no matter whose uid is asked', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'vision-rules', singleton: true, shape: v => v || {} })
  assert.equal(store.fileFor('anyone'), path.join(data, 'vision-rules.json'))
  assert.equal(store.fileFor(null), path.join(data, 'vision-rules.json'))
  store.save(null, { rules: [1] })
  assert.deepEqual(store.load(null).rules, [1])
})

test('remove takes the file and says whether it was there', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'diet', shape: envelope })
  assert.equal(store.remove('u'), false, 'nothing to clear is not a failure')
  store.save('u', { plans: [] })
  assert.equal(store.remove('u'), true)
  assert.equal(fs.existsSync(store.fileFor('u')), false)
  assert.equal(store.remove(null), false)
})

test('save refuses the two ways the old stores did, with the same words', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'diet', shape: envelope })
  assert.throws(() => store.save(null, {}), /uid required/)
  const singleton = createDocumentStore({ dataDir: data, prefix: 'x', singleton: true, shape: v => v })
  assert.equal(singleton.fileFor(''), path.join(data, 'x.json'), 'a singleton needs no uid to write')
})

test('a mode is asked for, and on a POSIX host that is what the file gets', () => {
  const data = temp()
  const store = createDocumentStore({ dataDir: data, prefix: 'coach', dir: 'coach', mode: 0o600, indent: null, log: null, shape: v => v || {} })
  store.save('u', { key: 'value' })
  if (process.platform === 'win32') return // chmod is a no-op here; the container is what this guards
  assert.equal(fs.statSync(store.fileFor('u')).mode & 0o777, 0o600)
})

test('the factory refuses to be built without what it cannot default', () => {
  assert.throws(() => createDocumentStore({ prefix: 'x', shape: v => v }), /dataDir required/)
  assert.throws(() => createDocumentStore({ dataDir: temp(), shape: v => v }), /no prefix needs its own dir/)
  assert.throws(() => createDocumentStore({ dataDir: temp(), prefix: 'x' }), /shape\(value, uid, updatedAt\) required/)
  assert.throws(() => createDocumentStore({ dataDir: temp(), prefix: null, shape: v => v }), /no prefix needs its own dir/)
})
