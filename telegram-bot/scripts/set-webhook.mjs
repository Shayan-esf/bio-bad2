#!/usr/bin/env node
// Registers the webhook with Telegram, once per deployment. Run after `vercel deploy`:
//
//   npm run set:webhook -- https://<project>.vercel.app
//
// Reads TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET from the environment (.env.local works —
// see the loader below). Prints Telegram's own getWebhookInfo afterwards so a misconfiguration is
// visible immediately rather than at the first message.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createTelegram, BOT_COMMANDS } from '../lib/telegram.js'

const here = path.dirname(fileURLToPath(import.meta.url))
loadEnvFile(path.join(here, '..', '.env.local'))
loadEnvFile(path.join(here, '..', '.env'))

const base = process.argv[2] || process.env.WEBHOOK_BASE_URL
if (!base) {
  console.error('usage: npm run set:webhook -- https://<project>.vercel.app')
  process.exit(1)
}
const token = process.env.TELEGRAM_BOT_TOKEN
const secret = process.env.TELEGRAM_WEBHOOK_SECRET
if (!token) { console.error('TELEGRAM_BOT_TOKEN is not set'); process.exit(1) }
if (!secret) { console.error('TELEGRAM_WEBHOOK_SECRET is not set'); process.exit(1) }

const url = new URL('/api/webhook', base.endsWith('/') ? base : base + '/').toString()
const telegram = createTelegram({ token })

const result = await telegram.setWebhook(url, {
  secretToken: secret,
  // Only what the handler reads. Anything else would be delivered and dropped.
  allowedUpdates: ['message', 'callback_query']
})
console.log('setWebhook:', JSON.stringify(result))

await telegram.setMyCommands(BOT_COMMANDS)
console.log('setMyCommands: done')

const info = await telegram.getWebhookInfo()
console.log('getWebhookInfo:', JSON.stringify(info, null, 2))
if (info?.last_error_message) {
  console.error('Telegram reports a delivery error:', info.last_error_message)
  process.exitCode = 1
}

/** A minimal .env reader: `KEY=value` lines, `#` comments, no interpolation. */
function loadEnvFile(file) {
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line)
    if (!m) continue
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}