import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  deriveAssetsHost,
  deriveUiHost,
  pickForwardHeaders,
  readPostHogConfig,
  resolveUpstreamUrl,
} from '../modules/analytics/lib.js'
import { analyticsRoutes } from '../modules/analytics/routes.js'

test('deriveAssetsHost maps US and EU PostHog cloud hosts and preserves self-hosted URLs', () => {
  assert.equal(deriveAssetsHost('https://us.i.posthog.com'), 'https://us-assets.i.posthog.com')
  assert.equal(deriveAssetsHost('https://eu.i.posthog.com'), 'https://eu-assets.i.posthog.com')
  assert.equal(deriveAssetsHost('https://ph.example.com'), 'https://ph.example.com')
})

test('deriveUiHost maps ingest cloud host to UI host', () => {
  assert.equal(deriveUiHost('https://us.i.posthog.com'), 'https://us.posthog.com')
  assert.equal(deriveUiHost('https://eu.i.posthog.com'), 'https://eu.posthog.com')
  assert.equal(deriveUiHost('https://ph.example.com'), 'https://ph.example.com')
})

test('resolveUpstreamUrl routes allowed API and asset paths and blocks traversal or unknown paths', () => {
  const cfg = {
    host: 'https://us.i.posthog.com',
    assetsHost: 'https://us-assets.i.posthog.com',
  }

  const eventRes = resolveUpstreamUrl('e/', '?ip=1&_=123', cfg)
  assert.equal(eventRes.ok, true)
  assert.equal(eventRes.isAsset, false)
  assert.equal(eventRes.url, 'https://us.i.posthog.com/e/?ip=1&_=123')

  const flagsRes = resolveUpstreamUrl('flags/', '?v=2', cfg)
  assert.equal(flagsRes.ok, true)
  assert.equal(flagsRes.url, 'https://us.i.posthog.com/flags/?v=2')

  const assetRes = resolveUpstreamUrl('static/recorder.js', '', cfg)
  assert.equal(assetRes.ok, true)
  assert.equal(assetRes.isAsset, true)
  assert.equal(assetRes.url, 'https://us-assets.i.posthog.com/static/recorder.js')

  assert.equal(resolveUpstreamUrl('../secret', '', cfg).ok, false)
  assert.equal(resolveUpstreamUrl('static/../secret', '', cfg).ok, false)
  assert.equal(resolveUpstreamUrl('admin/delete', '', cfg).ok, false)
  assert.equal(resolveUpstreamUrl('', '', cfg).ok, false)
})

test('pickForwardHeaders forwards safe headers and strips cookies and auth tokens', () => {
  const out = pickForwardHeaders({
    'content-type': 'application/json',
    'content-encoding': 'gzip',
    'user-agent': 'TestBrowser/1.0',
    cookie: 'sid=secret',
    authorization: 'Bearer topsecret',
    host: 'gym.example.com',
  })
  assert.deepEqual(out, {
    'content-type': 'application/json',
    'content-encoding': 'gzip',
    'user-agent': 'TestBrowser/1.0',
  })
})

test('analyticsRoutes answers 404 when POSTHOG_KEY is unset and 400 for invalid paths when set', async () => {
  const prevKey = process.env.POSTHOG_KEY
  try {
    delete process.env.POSTHOG_KEY
    assert.equal(readPostHogConfig().enabled, false)

    let captured = null
    const json = (_res, code, body) => { captured = { code, body } }
    const table = analyticsRoutes({ json })

    await table['POST /api/analytics/{path}']({ url: '/api/analytics/e/', analyticsPath: 'e/', headers: {} }, {})
    assert.equal(captured.code, 404)

    process.env.POSTHOG_KEY = 'phc_test_key'
    assert.equal(readPostHogConfig().enabled, true)

    captured = null
    await table['GET /api/analytics/{path}']({ url: '/api/analytics/evil', analyticsPath: 'evil', headers: {} }, {})
    assert.equal(captured.code, 400)
  } finally {
    if (prevKey === undefined) delete process.env.POSTHOG_KEY
    else process.env.POSTHOG_KEY = prevKey
  }
})
