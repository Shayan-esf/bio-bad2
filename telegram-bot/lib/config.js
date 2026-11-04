// Config for the bot, read once per invocation. On Vercel every function is its own cold process,
// so nothing is captured at import time — a value changed in the dashboard applies to the next
// call, not to the next deploy.
//
// Every variable is listed in .env.example with what it is for. A missing required value throws
// one error naming all of them, rather than failing later as an undefined inside a URL.

import { createHash, timingSafeEqual } from 'node:crypto'

/**
 * @typedef {object} Config
 * @property {string} telegramToken
 * @property {string} webhookSecret
 * @property {string} supabaseUrl
 * @property {string} supabaseKey
 * @property {string} appUrl
 * @property {string} cronSecret
 * @property {string} appSyncUrl
 * @property {string} appSyncSecret
 */

/**
 * @param {Record<string, string|undefined>} [env]
 * @returns {Config}
 */
export function loadConfig(env = process.env) {
  const get = (name, fallback = '') => {
    const v = env[name]
    return v === undefined || v === '' ? fallback : v
  }
  const required = ['TELEGRAM_BOT_TOKEN', 'TELEGRAM_WEBHOOK_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']
  const missing = required.filter(name => !get(name))
  if (missing.length) throw new Error(`missing environment: ${missing.join(', ')}`)

  return Object.freeze({
    telegramToken: get('TELEGRAM_BOT_TOKEN'),
    webhookSecret: get('TELEGRAM_WEBHOOK_SECRET'),
    supabaseUrl: get('SUPABASE_URL'),
    supabaseKey: get('SUPABASE_SERVICE_ROLE_KEY'),
    appUrl: get('APP_URL', 'https://bio.delbandcare.com:9443/'),
    cronSecret: get('CRON_SECRET', ''),
    // The main app's publisher. Optional: with none set the bot still serves cached snapshots.
    appSyncUrl: get('APP_SYNC_URL', ''),
    appSyncSecret: get('APP_SYNC_SECRET', '')
  })
}

/**
 * Constant-time string comparison. `timingSafeEqual` throws on unequal lengths, so both sides are
 * hashed first — the standard way to compare secrets of any length without leaking one.
 */
export function timingSafeEqualStrings(a, b) {
  const left = String(a ?? '')
  const right = String(b ?? '')
  if (!left || !right) return false
  return timingSafeEqual(
    createHash('sha256').update(left).digest(),
    createHash('sha256').update(right).digest()
  )
}

/** True when the caller of a cron endpoint presented the shared secret, as a header or `?key=`. */
export function cronAuthorized(req, config) {
  if (!config.cronSecret) return false
  const header = req.headers?.authorization || ''
  const bearer = header.startsWith('Bearer ') ? header.slice(7) : ''
  let query = ''
  try { query = new URL(req.url, 'http://x').searchParams.get('key') || '' } catch { query = '' }
  return timingSafeEqualStrings(bearer || query, config.cronSecret)
}

/** True when a webhook request carries Telegram's own secret header. */
export function webhookAuthorized(req, config) {
  const header = req.headers?.['x-telegram-bot-api-secret-token'] || ''
  return timingSafeEqualStrings(String(header), config.webhookSecret)
}