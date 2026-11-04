// GET|POST /api/cron/remarketing — retargeting and remarketing sends.
//
// Runs every 15 minutes: a rule with `triggerHour` has a 45-minute window, so a coarser cadence
// would miss hours the operator chose. The ledger key makes a second run in the same day a no-op,
// which is what lets this coexist with an external scheduler.

import { createRuntime, json } from '../../lib/runtime.js'
import { cronAuthorized } from '../../lib/config.js'
import { runRemarketing } from '../../lib/cron/remarketing.js'

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return json(res, 405, { error: 'GET or POST' })

  let runtime
  try {
    runtime = createRuntime()
  } catch (error) {
    console.error('cron/remarketing: configuration error', error.message)
    return json(res, 500, { error: 'not configured' })
  }
  if (!cronAuthorized(req, runtime.config)) return json(res, 401, { error: 'unauthorized' })

  try {
    const summary = await runRemarketing({
      store: runtime.store,
      telegram: runtime.telegram,
      appUrl: runtime.config.appUrl
    })
    return json(res, 200, { ok: true, at: new Date().toISOString(), ...summary })
  } catch (error) {
    console.error('cron/remarketing failed', error.message)
    return json(res, 500, { ok: false, error: error.message })
  }
}