// GET|POST /api/cron/expiry — once a day: warn an athlete that their membership is nearly over, and
// again when the last day arrives. Thin on purpose: the decisions live in lib/cron/expiry.js.

import { createRuntime, json } from '../../lib/runtime.js'
import { cronAuthorized } from '../../lib/config.js'
import { runExpiry } from '../../lib/cron/expiry.js'

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return json(res, 405, { error: 'GET or POST' })

  let runtime
  try {
    runtime = createRuntime()
  } catch (error) {
    console.error('cron/expiry: configuration error', error.message)
    return json(res, 500, { error: 'not configured' })
  }
  if (!cronAuthorized(req, runtime.config)) return json(res, 401, { error: 'unauthorized' })

  try {
    const summary = await runExpiry({ store: runtime.store, telegram: runtime.telegram })
    return json(res, 200, { ok: true, at: new Date().toISOString(), ...summary })
  } catch (error) {
    console.error('cron/expiry failed', error.message)
    return json(res, 500, { ok: false, error: error.message })
  }
}