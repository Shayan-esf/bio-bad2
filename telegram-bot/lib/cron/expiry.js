// The daily expiry pass, as pure logic over an injected store and Telegram client.
//
// Reads only the snapshot: the membership summary is derived in the app, where the attendance
// history lives, and shipped as `membership`. The bot has no business recounting sessions.
//
// The ledger key carries the end date and which notice it is, so a club that extends a membership
// gets a fresh pair of notices for the new end date instead of a permanently-used key.

import { pacedFanOut } from '../rate-limit.js'
import * as M from '../messages.js'

export const WARN_DAYS = 3
export const LOW_SESSIONS = 2

export async function runExpiry({ store, telegram, now = new Date() }) {
  const summary = { athletes: 0, warn: 0, final: 0, lowSessions: 0, failed: 0 }

  const athletes = await store.linkedAthletes()
  summary.athletes = athletes.length
  if (!athletes.length) return summary

  const snapshots = await store.snapshotsFor(athletes.map(a => a.uid))
  const byUid = new Map(snapshots.map(s => [s.uid, s]))

  const results = await pacedFanOut(athletes, async athlete => {
    if (athlete.reminder_expiry === false) return { warn: 0, final: 0, lowSessions: 0 }
    const membership = byUid.get(athlete.uid)?.membership
    if (!membership || !membership.endDate) return { warn: 0, final: 0, lowSessions: 0 }
    return notify({ store, telegram, athlete, membership })
  })

  for (const r of results) {
    if (!r.ok) { summary.failed++; continue }
    summary.warn += r.value.warn
    summary.final += r.value.final
    summary.lowSessions += r.value.lowSessions
  }
  return summary
}

/**
 * One athlete. Returns how many notices went out; every one is claimed from the ledger first, so
 * running this twice in a day is a no-op.
 */
export async function notify({ store, telegram, athlete, membership }) {
  const out = { warn: 0, final: 0, lowSessions: 0 }
  const days = Number(membership.daysRemaining)
  const endDate = String(membership.endDate)

  if (Number.isFinite(days) && days === WARN_DAYS) {
    const claimed = await store.claimMessage(athlete.telegram_chat_id, 'expiry', `${endDate}:warn`)
    if (claimed) {
      const m = M.expiryNotice({ gymName: membership.gymName, daysRemaining: days, endDate })
      await telegram.sendMessage(athlete.telegram_chat_id, m.text, m.keyboard)
      out.warn++
    }
  }

  if (membership.isExpired || (Number.isFinite(days) && days <= 0)) {
    const claimed = await store.claimMessage(athlete.telegram_chat_id, 'expiry', `${endDate}:final`)
    if (claimed) {
      const m = M.expiryNotice({ gymName: membership.gymName, expired: true })
      await telegram.sendMessage(athlete.telegram_chat_id, m.text, m.keyboard)
      out.final++
    }
  }

  // Nearly out of sessions is a separate warning from nearly out of days: a 12-session pass can run
  // out in a fortnight while the calendar still shows a month left.
  const remaining = Number(membership.remainingSessions)
  if (!membership.isUnlimited && Number.isFinite(remaining) && remaining > 0 && remaining <= LOW_SESSIONS) {
    const claimed = await store.claimMessage(athlete.telegram_chat_id, 'expiry', `${endDate}:sessions${remaining}`)
    if (claimed) {
      const m = M.expiryNotice({
        gymName: membership.gymName,
        daysRemaining: Number.isFinite(days) ? days : 0,
        endDate
      })
      await telegram.sendMessage(athlete.telegram_chat_id, m.text, m.keyboard)
      out.lowSessions++
    }
  }

  return out
}