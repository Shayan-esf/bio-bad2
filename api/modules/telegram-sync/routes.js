/* The Telegram mirror's own routes, on this server.
 *
 * The app pushes outbound on every write (push.js), so the bot is normally fed without asking. These
 * routes exist for the two cases where it has to ask:
 *
 *   POST /api/telegram-sync/bulk    "re-send snapshots for these uids" — the bot's daily refresh,
 *                                   and the only way to fill in an athlete who linked after their
 *                                   last write.
 *   GET  /api/telegram-sync/health  how the pushes are going, so an operator can tell a broken
 *                                   mirror from a quiet one.
 *
 * There is deliberately NO route that enumerates athletes. The bot may name uids it already holds;
 * it may not ask "who exists here", which would put the whole roster behind one shared secret. Who
 * gets published is the app's decision, made where the writes happen.
 *
 * `json` and `readBody` are the server's own — passed in by the caller, not imported, so this file
 * has no opinion about how HTTP is answered.
 */

import crypto from 'node:crypto'

// One request may not scan the whole database: 200 uids is far above a real refresh batch and far
// below anything that would turn this route into a bulk export.
export const MAX_BULK = 200

/**
 * The same digest comparison the module does for its own secret. Exported so the test can pin the
 * behaviour — a plain `===` on a secret leaks its length and, in principle, its value.
 */
export function secretMatches(given, expected) {
  if (!expected || !given) return false
  return crypto.timingSafeEqual(
    crypto.createHash('sha256').update(String(given)).digest(),
    crypto.createHash('sha256').update(String(expected)).digest()
  )
}

/**
 * @param {object} deps
 * @param {object} deps.db
 * @param {Function} deps.json
 * @param {Function} deps.readBody
 * @param {string} deps.telegramSyncSecret
 * @param {Function} deps.pushTelegramSnapshot
 * @param {Function} [deps.pushStats]
 */
export function telegramSyncRoutes({ db, json, readBody, telegramSyncSecret, pushTelegramSnapshot, pushStats }) {
  const authorized = req => secretMatches(req.headers?.['x-sync-secret'], telegramSyncSecret)

  return {
    'POST /api/telegram-sync/bulk': async (req, res) => {
      if (!authorized(req)) return json(res, 401, { error: 'unauthorized' })
      if (typeof pushTelegramSnapshot !== 'function') return json(res, 503, { error: 'sync is off' })

      let body
      try { body = await readBody(req) } catch { return json(res, 400, { error: 'invalid body' }) }
      if (!body || typeof body !== 'object' || Array.isArray(body)) return json(res, 400, { error: 'invalid body' })

      const known = new Set((db.users || []).map(u => u?.id))
      // Only uids this instance actually has, and only ones with a phone — the mirror keys on the
      // phone, so a profile without one has nothing to publish.
      const withPhone = new Set((db.users || []).filter(u => u?.phone).map(u => u.id))
      const asked = Array.isArray(body.uids) ? body.uids : []
      const uids = asked.filter(u => typeof u === 'string' && known.has(u))
      const publishable = uids.filter(u => withPhone.has(u)).slice(0, MAX_BULK)
      if (!publishable.length) return json(res, 200, { ok: true, pushed: 0, skipped: uids.length })

      let pushed = 0
      for (const uid of publishable) {
        // Fire-and-forget, as everywhere else: the answer is what was queued, not what the mirror
        // accepted, so a slow mirror cannot hold the bot's cron open.
        try {
          pushTelegramSnapshot(uid, { immediate: true })
          pushed++
        } catch { /* logged inside the pusher; one profile must not stop the batch */ }
      }
      json(res, 200, { ok: true, pushed, skipped: uids.length - pushed })
    },

    'GET /api/telegram-sync/health': async (req, res) => {
      if (!authorized(req)) return json(res, 401, { error: 'unauthorized' })
      const stats = typeof pushStats === 'function' ? pushStats() : {}
      json(res, 200, {
        ok: true,
        // How many profiles this instance could publish. The count, never the list.
        publishable: (db.users || []).filter(u => u?.phone).length,
        ...stats
      })
    }
  }
}