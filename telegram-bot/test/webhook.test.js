// Webhook-level tests. The handler file imports lib/runtime.js, which imports
// @supabase/supabase-js — so these skip cleanly on a checkout where dependencies have not been
// installed yet, rather than reporting a failure that is not about the code.

import { test } from 'node:test'
import assert from 'node:assert/strict'

const depsInstalled = await (async () => {
  try { await import('@supabase/supabase-js'); return true } catch { return false }
})()

/** A minimal req/res pair: `res` records what the handler wrote. */
function fakeRes() {
  const out = { statusCode: null, headers: {}, body: '' }
  return {
    result: out,
    set statusCode(code) { out.statusCode = code },
    get statusCode() { return out.statusCode },
    setHeader(k, v) { out.headers[k.toLowerCase()] = v },
    end(chunk) { out.body = chunk || '' },
    json() { try { return JSON.parse(out.body) } catch { return null } }
  }
}

function fakeReq({ method = 'POST', headers = {}, body = null } = {}) {
  return {
    method,
    url: '/api/webhook',
    headers,
    body,
    async *[Symbol.asyncIterator]() { if (body) yield Buffer.from(JSON.stringify(body)) }
  }
}

const ENV = {
  TELEGRAM_BOT_TOKEN: 'token',
  TELEGRAM_WEBHOOK_SECRET: 'sekret',
  SUPABASE_URL: 'https://project.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-key',
  CRON_SECRET: 'cron'
}

test('webhook rejects a wrong secret token with 401 and no detail', { skip: !depsInstalled }, async () => {
  for (const [k, v] of Object.entries(ENV)) process.env[k] = v
  const { default: handler } = await import('../api/webhook.js')
  const res = fakeRes()
  await handler(fakeReq({ headers: { 'x-telegram-bot-api-secret-token': 'wrong' } }), res)
  assert.equal(res.result.statusCode, 401)
  assert.deepEqual(res.json(), { error: 'unauthorized' })
})

test('webhook rejects a missing secret token', { skip: !depsInstalled }, async () => {
  for (const [k, v] of Object.entries(ENV)) process.env[k] = v
  const { default: handler } = await import('../api/webhook.js')
  const res = fakeRes()
  await handler(fakeReq({ headers: {} }), res)
  assert.equal(res.result.statusCode, 401)
})

test('webhook answers 405 to a GET', { skip: !depsInstalled }, async () => {
  for (const [k, v] of Object.entries(ENV)) process.env[k] = v
  const { default: handler } = await import('../api/webhook.js')
  const res = fakeRes()
  await handler(fakeReq({ method: 'GET', headers: { 'x-telegram-bot-api-secret-token': 'sekret' } }), res)
  assert.equal(res.result.statusCode, 405)
})

test('webhook answers 500 when the deploy is not configured', { skip: !depsInstalled }, async () => {
  const saved = { ...process.env }
  for (const k of Object.keys(ENV)) delete process.env[k]
  const { default: handler } = await import('../api/webhook.js')
  const res = fakeRes()
  await handler(fakeReq({ headers: { 'x-telegram-bot-api-secret-token': 'sekret' } }), res)
  assert.equal(res.result.statusCode, 500)
  Object.assign(process.env, saved)
})

test('an unparseable body is a 400, not a crash', { skip: !depsInstalled }, async () => {
  for (const [k, v] of Object.entries(ENV)) process.env[k] = v
  const { default: handler } = await import('../api/webhook.js')
  const res = fakeRes()
  const req = {
    method: 'POST',
    url: '/api/webhook',
    headers: { 'x-telegram-bot-api-secret-token': 'sekret' },
    async *[Symbol.asyncIterator]() { yield Buffer.from('{not json') }
  }
  await handler(req, res)
  assert.equal(res.result.statusCode, 400)
})