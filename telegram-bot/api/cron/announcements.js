// GET|POST /api/cron/announcements — poll the app's public announcements, mirror them, fan each new
// one out once. Thin on purpose: the decisions live in lib/cron/announcements.js.

import { createRuntime, json } from '../../lib/runtime.js'
import { cronAuthorized } from '../../lib/config.js'
import { runAnnouncements } from '../../lib/cron/announcements.js'

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return json(res, 405, { error: 'GET or POST' })

  let runtime
  try {
    runtime = createRuntime()
  } catch (error) {
    console.error('cron/announcements: configuration error', error.message)
    return json(res, 500, { error: 'not configured' })
  }
  if (!cronAuthorized(req, runtime.config)) return json(res, 401, { error: 'unauthorized' })

  try {
    const summary = await runAnnouncements({
      store: runtime.store,
      telegram: runtime.telegram,
      appUrl: runtime.config.appUrl
    })
    return json(res, 200, { ok: true, at: new Date().toISOString(), ...summary })
  } catch (error) {
    console.error('cron/announcements failed', error.message)
    return json(res, 500, { ok: false, error: error.message })
  }
}