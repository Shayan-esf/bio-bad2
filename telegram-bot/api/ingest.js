// POST /api/ingest — where the app's publisher deposits a snapshot.
//
// Authenticated by the SAME shared secret the app signs its push with, compared by digest. The app
// never holds the Supabase service key: it can write snapshots and nothing else, so a compromised
// app instance cannot read every athlete's row or rewrite a membership.
//
// Upserts are keyed on the app's own uid and phone, and `athletes.telegram_chat_id` is never
// touched here — linking is the athlete's own act, done in Telegram, and a data sync must not be
// able to hijack a chat.

import { createRuntime, json, bodyOf } from '../lib/runtime.js'
import { timingSafeEqualStrings } from '../lib/config.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'POST only' })

  let runtime
  try {
    runtime = createRuntime()
  } catch (error) {
    console.error('ingest: configuration error', error.message)
    return json(res, 500, { error: 'not configured' })
  }

  const given = req.headers?.['x-sync-secret'] || ''
  if (!runtime.config.appSyncSecret) return json(res, 503, { error: 'ingest is off' })
  if (!timingSafeEqualStrings(String(given), runtime.config.appSyncSecret)) {
    return json(res, 401, { error: 'unauthorized' })
  }

  let body
  try {
    body = await bodyOf(req)
  } catch {
    return json(res, 400, { error: 'invalid body' })
  }
  const payloads = Array.isArray(body) ? body : [body]
  if (!payloads.length || payloads.length > 500) return json(res, 400, { error: 'invalid batch' })

  const { store } = runtime
  let written = 0
  const rejected = []

  for (const payload of payloads) {
    const uid = payload?.athlete?.uid
    const phone = payload?.athlete?.phone
    if (!uid || !phone) { rejected.push(uid || '(no uid)'); continue }
    try {
      await store.upsertAthlete(payload.athlete)
      await store.upsertSnapshot({ ...payload.snapshot, uid })
      if (Array.isArray(payload.classes) && payload.classes.length) {
        await store.upsertClasses(payload.classes)
      }
      written++
    } catch (error) {
      console.error('ingest: could not write', uid, error.message)
      rejected.push(uid)
    }
  }

  return json(res, 200, { ok: true, written, rejected })
}