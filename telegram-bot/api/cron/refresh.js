// GET|POST /api/cron/refresh — once a day: prune the ledger and ask the app's publisher for fresh
// snapshots. Thin on purpose: the decisions live in lib/cron/refresh.js.

import { createRuntime, json } from '../../lib/runtime.js'
import { cronAuthorized } from '../../lib/config.js'
import { runRefresh } from '../../lib/cron/refresh.js'

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return json(res, 405, { error: 'GET or POST' })

  let runtime
  try {
    runtime = createRuntime()
  } catch (error) {
    console.error('cron/refresh: configuration error', error.message)
    return json(res, 500, { error: 'not configured' })
  }
  if (!cronAuthorized(req, runtime.config)) return json(res, 401, { error: 'unauthorized' })

  try {
    const summary = await runRefresh({
      store: runtime.store,
      appSyncUrl: runtime.config.appSyncUrl,
      appSyncSecret: runtime.config.appSyncSecret
    })
    return json(res, 200, { ok: true, at: new Date().toISOString(), ...summary })
  } catch (error) {
    console.error('cron/refresh failed', error.message)
    return json(res, 500, { ok: false, error: error.message })
  }
}