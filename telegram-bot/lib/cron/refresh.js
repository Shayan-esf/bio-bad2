// The daily refresh, as pure logic: prune the ledger, then ask the app's publisher to re-send
// snapshots for the uids the bot already knows.
//
// The bot cannot ask the app "who are your athletes?" — the app has no such public endpoint, on
// purpose. What it can do is report the uids it already holds and get those refreshed. An athlete
// who has never linked is not the bot's business yet; the link is what makes them one (the webhook
// fires a push for that uid), and this job keeps everyone else current.

export const BATCH = 100
export const STALE_HOURS = 12

export async function runRefresh({ store, appSyncUrl, appSyncSecret, fetchImpl = globalThis.fetch, now = new Date() }) {
  const summary = { pushed: 0, pruned: false, skipped: '' }

  try {
    await store.pruneLedger({ days: 90 })
    summary.pruned = true
  } catch {
    summary.pruned = false
  }

  if (!appSyncUrl || !appSyncSecret) {
    summary.skipped = 'app publisher not configured'
    return summary
  }

  const athletes = await store.linkedAthletes()
  if (!athletes.length) return summary

  const snapshots = await store.snapshotsFor(athletes.map(a => a.uid))
  const byUid = new Map(snapshots.map(s => [s.uid, s]))
  const cutoff = now.getTime() - STALE_HOURS * 3600000
  const stale = athletes
    .filter(a => {
      const at = byUid.get(a.uid)?.updated_at
      return !at || Date.parse(at) < cutoff
    })
    .map(a => a.uid)
  if (!stale.length) return summary

  for (let i = 0; i < stale.length; i += BATCH) {
    summary.pushed += await askAppToPush({
      appSyncUrl, appSyncSecret, uids: stale.slice(i, i + BATCH), fetchImpl
    })
  }
  return summary
}

/**
 * POST the uids to the app's publisher. A failure is reported, never fatal: the snapshots already
 * in Supabase stay valid and the bot keeps answering from them.
 */
export async function askAppToPush({ appSyncUrl, appSyncSecret, uids, fetchImpl = globalThis.fetch }) {
  let url
  try {
    url = new URL('/api/telegram-sync/bulk', appSyncUrl).toString()
  } catch {
    return 0
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  try {
    const res = await fetchImpl(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-sync-secret': appSyncSecret },
      body: JSON.stringify({ uids }),
      signal: controller.signal
    })
    if (!res.ok) return 0
    const body = await res.json().catch(() => null)
    return Number(body?.pushed) || 0
  } catch {
    return 0
  } finally {
    clearTimeout(timer)
  }
}