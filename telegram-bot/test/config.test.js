import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadConfig, timingSafeEqualStrings, cronAuthorized, webhookAuthorized } from '../lib/config.js'

const ENV = {
  TELEGRAM_BOT_TOKEN: 'token',
  TELEGRAM_WEBHOOK_SECRET: 'secret-value',
  SUPABASE_URL: 'https://project.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'service-key',
  CRON_SECRET: 'cron-value',
  APP_URL: 'https://bio.delbandcare.com:9443/'
}

test('a complete environment loads, with the documented defaults', () => {
  const c = loadConfig(ENV)
  assert.equal(c.telegramToken, 'token')
  assert.equal(c.appUrl, 'https://bio.delbandcare.com:9443/')
  assert.equal(c.appSyncUrl, '')
  assert.equal(c.appSyncSecret, '')
})

test('a missing required value is named, all of them at once', () => {
  assert.throws(() => loadConfig({}), /TELEGRAM_BOT_TOKEN.*TELEGRAM_WEBHOOK_SECRET.*SUPABASE_URL/)
  assert.throws(() => loadConfig({ ...ENV, SUPABASE_SERVICE_ROLE_KEY: '' }), /SUPABASE_SERVICE_ROLE_KEY/)
})

test('an empty string counts as unset, not as a value', () => {
  assert.throws(() => loadConfig({ ...ENV, TELEGRAM_BOT_TOKEN: '' }), /TELEGRAM_BOT_TOKEN/)
})

test('timingSafeEqualStrings compares by value and rejects empties', () => {
  assert.equal(timingSafeEqualStrings('abc', 'abc'), true)
  assert.equal(timingSafeEqualStrings('abc', 'abd'), false)
  assert.equal(timingSafeEqualStrings('abc', 'abcdefghijklmnop'), false) // unequal lengths, no throw
  assert.equal(timingSafeEqualStrings('', ''), false)
  assert.equal(timingSafeEqualStrings(null, 'x'), false)
})

test('cron authorization accepts a bearer header or a key query', () => {
  const config = loadConfig(ENV)
  assert.equal(cronAuthorized({ url: '/api/cron/reminders', headers: { authorization: 'Bearer cron-value' } }, config), true)
  assert.equal(cronAuthorized({ url: '/api/cron/reminders?key=cron-value', headers: {} }, config), true)
  assert.equal(cronAuthorized({ url: '/api/cron/reminders?key=wrong', headers: {} }, config), false)
  assert.equal(cronAuthorized({ url: '/api/cron/reminders', headers: {} }, config), false)
})

test('crons are closed when no secret is configured', () => {
  const config = loadConfig({ ...ENV, CRON_SECRET: '' })
  assert.equal(cronAuthorized({ url: '/api/cron/reminders', headers: { authorization: 'Bearer anything' } }, config), false)
})

test('the webhook checks Telegram own header', () => {
  const config = loadConfig(ENV)
  assert.equal(webhookAuthorized({ headers: { 'x-telegram-bot-api-secret-token': 'secret-value' } }, config), true)
  assert.equal(webhookAuthorized({ headers: { 'x-telegram-bot-api-secret-token': 'other' } }, config), false)
  assert.equal(webhookAuthorized({ headers: {} }, config), false)
})