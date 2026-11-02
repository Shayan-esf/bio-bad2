/* Phase 7.7's sink: kernel/log.js is the outlet a module writes to, so the instance — not the
   module — decides where the line lands. These tests pin the three things the rest of the phase
   relies on: the default still goes to the console with the arguments untouched, a partial sink
   only replaces what it names, and putting the console back is one call. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { log, setLogSink } from '../kernel/log.js'

const LEVELS = ['log', 'info', 'warn', 'error', 'debug']

function captureConsole(onLevel) {
  const saved = {}
  for (const level of LEVELS) {
    saved[level] = console[level]
    console[level] = (...a) => onLevel(level, ...a)
  }
  return () => { for (const level of LEVELS) console[level] = saved[level] }
}

test('the default sink is the console, with the arguments as the module passed them', () => {
  const seen = []
  const restore = captureConsole((level, ...a) => seen.push([level, a]))
  try {
    log.warn('[x] failed:', 'boom', 2)
    log.error('plain')
    log.log('a', { b: 1 })
    log.info('i')
    log.debug('d')
  } finally { restore() }
  assert.deepEqual(seen, [
    ['warn', ['[x] failed:', 'boom', 2]],
    ['error', ['plain']],
    ['log', ['a', { b: 1 }]],
    ['info', ['i']],
    ['debug', ['d']],
  ])
})

test('setLogSink reroutes the levels it names and leaves the rest on the console', () => {
  const routed = []
  const consoleSeen = []
  setLogSink({ warn: (...a) => routed.push(a), error: () => {} })
  const restore = captureConsole((level, ...a) => consoleSeen.push([level, ...a]))
  try {
    log.warn('to the sink', 1)
    log.error('swallowed')
    log.log('still the console')
  } finally {
    restore()
    setLogSink(null)
  }
  assert.deepEqual(routed, [['to the sink', 1]])
  assert.deepEqual(consoleSeen, [['log', 'still the console']])
})

test('putting the console back is one call', () => {
  const seen = []
  setLogSink({ warn: () => {} })
  setLogSink(null)
  const restore = captureConsole((level, ...a) => seen.push(level))
  try { log.warn('after the reset') } finally { restore() }
  assert.deepEqual(seen, ['warn'])
})
