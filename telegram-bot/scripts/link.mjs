#!/usr/bin/env node
// Operator escape hatch for the one thing an athlete cannot fix themselves: a chat linked to the
// wrong athlete, or an athlete who changed phone numbers and cannot re-link.
//
//   npm run link -- --list
//   npm run link -- --unlink <uid>
//   npm run link -- --relink <uid> <chatId>
//
// Talks to Supabase directly with the service key. Telegram is not involved: unlinking here means
// the athlete's next /start asks for their phone again.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const here = path.dirname(fileURLToPath(import.meta.url))
loadEnvFile(path.join(here, '..', '.env.local'))
loadEnvFile(path.join(here, '..', '.env'))

const url = process.env.SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!url || !key) {
  console.error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set')
  process.exit(1)
}
const db = createClient(url, key, { auth: { persistSession: false } })

const argv = process.argv.slice(2)
const flag = name => argv.indexOf(name)

if (flag('--list') >= 0 || argv.length === 0) {
  const { data, error } = await db.from('athletes')
    .select('uid, name, phone, telegram_chat_id, linked_at, reminder_workout, reminder_class, reminder_expiry')
    .order('linked_at', { ascending: false, nullsFirst: false })
    .limit(200)
  if (error) { console.error(error.message); process.exit(1) }
  if (!data.length) { console.log('no athletes yet'); process.exit(0) }
  for (const a of data) {
    const linked = a.telegram_chat_id ? `chat ${a.telegram_chat_id}` : 'not linked'
    console.log(`${a.uid}  ${a.phone}  ${a.name || '(no name)'}  ${linked}`)
  }
  process.exit(0)
}

const unlinkAt = flag('--unlink')
if (unlinkAt >= 0) {
  const uid = argv[unlinkAt + 1]
  if (!uid) { console.error('usage: npm run link -- --unlink <uid>'); process.exit(1) }
  const { error } = await db.from('athletes')
    .update({ telegram_chat_id: null, unlinked_at: new Date().toISOString() })
    .eq('uid', uid)
  if (error) { console.error(error.message); process.exit(1) }
  console.log(`unlinked ${uid}`)
  process.exit(0)
}

const relinkAt = flag('--relink')
if (relinkAt >= 0) {
  const uid = argv[relinkAt + 1]
  const chatId = Number(argv[relinkAt + 2])
  if (!uid || !Number.isFinite(chatId)) {
    console.error('usage: npm run link -- --relink <uid> <chatId>')
    process.exit(1)
  }
  // Two steps: clear anyone else holding this chat, then claim it. A plain update would violate
  // the unique index on telegram_chat_id.
  const { error: clearErr } = await db.from('athletes')
    .update({ telegram_chat_id: null })
    .eq('telegram_chat_id', chatId)
  if (clearErr) { console.error(clearErr.message); process.exit(1) }
  const { error } = await db.from('athletes')
    .update({ telegram_chat_id: chatId, linked_at: new Date().toISOString(), unlinked_at: null })
    .eq('uid', uid)
  if (error) { console.error(error.message); process.exit(1) }
  console.log(`linked ${uid} → chat ${chatId}`)
  process.exit(0)
}

console.error('usage: npm run link -- [--list | --unlink <uid> | --relink <uid> <chatId>]')
process.exit(1)

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*)$/.exec(line)
    if (!m) continue
    if (process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
}