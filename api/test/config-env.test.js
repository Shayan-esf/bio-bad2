/* The env surface is the only place api/ reads process.env, so the spelling of every default is
   pinned here: the stores, engines and routes that used to write `process.env.X || fb` themselves
   now depend on what these four functions do with an unset, an empty and a garbage value. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  runtimeEnv, envValue, envRaw, envNumber, dataDir, setEnvValue, applyAiProviderEnv, loadEnvFile, reloadEnvFile
} from '../kernel/config.js'

const withEnv = (name, value, fn) => {
  const had = Object.prototype.hasOwnProperty.call(process.env, name)
  const before = process.env[name]
  if (value === undefined) delete process.env[name]
  else process.env[name] = value
  try { return fn() }
  finally { if (had) process.env[name] = before; else delete process.env[name] }
}

test('envValue is the || a caller would have written: unset and empty both fall back', () => {
  withEnv('P72_CASE', undefined, () => assert.equal(envValue('P72_CASE', '/data'), '/data'))
  withEnv('P72_CASE', '', () => assert.equal(envValue('P72_CASE', '/data'), '/data'))
  withEnv('P72_CASE', '0', () => assert.equal(envValue('P72_CASE', '/data'), '0'))
  withEnv('P72_CASE', 'false', () => assert.equal(envValue('P72_CASE', '/data'), 'false'))
  withEnv('P72_CASE', ' ', () => assert.equal(envValue('P72_CASE', '/data'), ' '))
  assert.equal(envValue('P72_CASE'), '', 'the fallback nobody asked for is the empty string')
})

test('envRaw leaves an unset variable unset, because some callers pass it on rather than default it', () => {
  withEnv('P72_RAW', undefined, () => assert.equal(envRaw('P72_RAW'), undefined))
  withEnv('P72_RAW', '', () => assert.equal(envRaw('P72_RAW'), ''))
  withEnv('P72_RAW', '10.0.0.0/8', () => assert.equal(envRaw('P72_RAW'), '10.0.0.0/8'))
})

test('envNumber is the +(x || fb) the clamps were written around — garbage stays garbage for the caller', () => {
  withEnv('P72_NUM', undefined, () => assert.equal(envNumber('P72_NUM', 300000), 300000))
  withEnv('P72_NUM', '', () => assert.equal(envNumber('P72_NUM', 300000), 300000))
  withEnv('P72_NUM', '1500', () => assert.equal(envNumber('P72_NUM', 300000), 1500))
  withEnv('P72_NUM', 'soon', () => assert.equal(Number.isNaN(envNumber('P72_NUM', 300000)), true))
})

test('dataDir answers /data the way twelve stores did, and reads the variable every call', () => {
  withEnv('DATA_DIR', undefined, () => assert.equal(dataDir(), '/data'))
  withEnv('DATA_DIR', 'D:/tmp/p72', () => assert.equal(dataDir(), 'D:/tmp/p72'))
})

test('setEnvValue writes where it says and returns what it wrote', () => {
  withEnv('P72_SET', undefined, () => {
    assert.equal(setEnvValue('P72_SET', 'thk_live_redacted'), 'thk_live_redacted')
    assert.equal(process.env.P72_SET, 'thk_live_redacted')
  })
})

test('applyAiProviderEnv knows which name each provider keeps its key in', () => {
  const names = ['GEMINI_API_KEY', 'OPENAI_API_KEY', 'ANTHROPIC_API_KEY', 'DEEPSEEK_API_KEY', 'THK_API_KEY', 'GEMINI_BASE_URL', 'AI_MODEL']
  const saved = names.map(n => [n, process.env[n]])
  try {
    for (const n of names) delete process.env[n]
    applyAiProviderEnv('openai', { key: 'k1', baseUrl: 'https://ignored', model: 'm1' })
    assert.equal(process.env.OPENAI_API_KEY, 'k1')
    assert.equal(process.env.GEMINI_BASE_URL, undefined, 'the base url belongs to gemini alone')
    assert.equal(process.env.AI_MODEL, 'm1', 'the model name is the one env every engine reads')

    applyAiProviderEnv('gemini', { key: 'k2', baseUrl: 'http://127.0.0.1:1/v1' })
    assert.equal(process.env.GEMINI_API_KEY, 'k2')
    assert.equal(process.env.GEMINI_BASE_URL, 'http://127.0.0.1:1/v1')

    applyAiProviderEnv('thk', { model: 'm3' })
    assert.equal(process.env.THK_API_KEY, undefined, 'a config saved without a key does not clear the running one')
    assert.equal(process.env.AI_MODEL, 'm3')

    applyAiProviderEnv('nobody', { key: 'k4' })
    assert.equal(process.env.OPENAI_API_KEY, 'k1', 'an unknown provider writes nothing')
    applyAiProviderEnv('openai', null)
    assert.equal(process.env.OPENAI_API_KEY, 'k1')
  } finally {
    for (const [n, v] of saved) { if (v === undefined) delete process.env[n]; else process.env[n] = v }
  }
})

test('runtimeEnv is the object the callers already passed themselves', () => {
  assert.equal(runtimeEnv(), process.env)
})

test('loadEnvFile still fills only what is missing — the surface does not change how .env behaves', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p72-env-'))
  const bag = { ALREADY: 'from the real env' }
  try {
    fs.writeFileSync(path.join(dir, '.env'), 'ALREADY=from the file\nFRESH=42\n# comment\nQUOTED="q"\n')
    loadEnvFile(bag, dir)
    assert.equal(bag.ALREADY, 'from the real env')
    assert.equal(bag.FRESH, '42')
    assert.equal(bag.QUOTED, 'q')
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
})

test('reloadEnvFile is the assistant\'s seam: the file wins, and only the first file is read', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'p72-reload-'))
  const first = path.join(dir, 'a.env')
  const second = path.join(dir, 'b.env')
  try {
    fs.writeFileSync(first, 'P72_RELOAD=from a\nONLY_A=1\n')
    fs.writeFileSync(second, 'P72_RELOAD=from b\n')
    process.env.P72_RELOAD = 'from the real env'
    try {
      assert.equal(reloadEnvFile([first, second]), true)
      assert.equal(process.env.P72_RELOAD, 'from a', 'a mid-session edit is heard without a restart')
      assert.equal(process.env.ONLY_A, '1')
      assert.equal(reloadEnvFile([second, first]), true)
      assert.equal(process.env.P72_RELOAD, 'from b', 'the first candidate that exists is the one read')
      assert.equal(reloadEnvFile([path.join(dir, 'nope.env')]), false, 'no file is not an error')
    } finally {
      delete process.env.P72_RELOAD
      delete process.env.ONLY_A
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }) }
})
