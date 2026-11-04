// GET|POST /api/cron/reminders — every five minutes: each athlete's morning workout reminder, and
// the "your class starts soon" nudge. Thin on purpose: config, secret, then lib/cron/reminders.js,
// which holds every decision and is unit-tested with a fake clock.

import { createRuntime, json } from '../../lib/runtime.js'
import { cronAuthorized } from '../../lib/config.js'
import { runReminders } from '../../lib/cron/reminders.js'

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return json(res, 405, { error: 'GET or POST' })

  let runtime
  try {
    runtime = createRuntime()
  } catch (error) {
    console.error('cron/reminders: configuration error', error.message)
    return json(res, 500, { error: 'not configured' })
  }
  if (!cronAuthorized(req, runtime.config)) return json(res, 401, { error: 'unauthorized' })

  try {
    const summary = await runReminders({ store: runtime.store, telegram: runtime.telegram })
    return json(res, 200, { ok: true, at: new Date().toISOString(), ...summary })
  } catch (error) {
    console.error('cron/reminders failed', error.message)
    return json(res, 500, { ok: false, error: error.message })
  }
}