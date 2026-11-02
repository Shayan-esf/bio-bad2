/* P7.5.a — the boot-time bag check. These pin the parser, not the app: a factory's parameter list
   is the contract, and the only way it can be wrong is a name the bag does not carry. */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { declaredDeps, missingBagKeys, unusedBagKeys, checkRouteDeps } from '../kernel/wiring.js'

const bag = { json: 1, readBody: 2, db: 3, saveDb: 4 }

test('a destructured parameter list is read as the names the bag must answer', () => {
  const build = function ({ json, readBody }) { return { json, readBody } }
  assert.deepEqual([...declaredDeps(build)].sort(), ['json', 'readBody'])
})

test('an arrow factory and a renamed or defaulted entry read the same way', () => {
  const build = ({ json: send, db = null, saveDb }) => ({ send, db, saveDb })
  assert.deepEqual([...declaredDeps(build)].sort(), ['db', 'json', 'saveDb'])
})

test('a factory that takes the bag whole reports the bag, not a name list', () => {
  const build = ctx => Object.keys(ctx)
  assert.equal(declaredDeps(build), 'whole')
})

test('missing names are reported per factory, and the boot assert throws on them', () => {
  const factories = {
    goodRoutes: ({ json, db }) => ({ json, db }),
    brokenRoutes: ({ json, audit, push }) => ({ json, audit, push })
  }
  assert.deepEqual(missingBagKeys(factories, bag), ['brokenRoutes → audit', 'brokenRoutes → push'])
  assert.throws(() => checkRouteDeps(factories, bag), /cannot answer 2 destructured name\(s\)/)
  assert.doesNotThrow(() => checkRouteDeps({ goodRoutes: factories.goodRoutes }, bag))
})

test('a bag entry nobody destructures is reported, and the whole-bag case opts the list out', () => {
  const factories = { onlyRoutes: ({ json }) => json }
  assert.deepEqual(unusedBagKeys(factories, bag), ['db', 'readBody', 'saveDb'])
  assert.deepEqual(unusedBagKeys({ ...factories, anyRoutes: ctx => ctx }, bag), [])
})

test('a rest pattern is not a bag name', () => {
  const build = ({ json, ...rest }) => ({ json, rest })
  assert.deepEqual([...declaredDeps(build)], ['json'])
})

test('factories may be handed over as the array the entry point merges, named or not', () => {
  const good = function goodRoutes({ json }) { return json }
  const broken = function brokenRoutes({ audit }) { return audit }
  const anon = ({ json }) => json
  assert.deepEqual(missingBagKeys([good, broken], bag), ['brokenRoutes → audit'])
  assert.deepEqual(missingBagKeys([anon], bag), [])
  assert.deepEqual(unusedBagKeys([anon], bag), ['db', 'readBody', 'saveDb'])
})
