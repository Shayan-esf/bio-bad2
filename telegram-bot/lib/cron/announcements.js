// The announcements bridge, as pure logic over an injected store, Telegram client and fetch.
//
// The app already publishes announcements at its public GET /api/announcements; nothing in the
// admin UI had to change. This polls that endpoint, upserts by the app's own id, and fans each
// not-yet-broadcast announcement out to every linked athlete, then stamps `broadcast_at`.
//
// `broadcast_at` is the whole idempotency story here. The per-chat ledger is deliberately NOT used
// for the fan-out: one row per athlete per announcement would be hundreds of rows for one message,
// and the single stamp answers the same question.

import { pacedFanOut } from '../rate-limit.js'
import * as M from '../messages.js'

export async function runAnnouncements({ store, telegram, appUrl, fetchImpl = globalThis.fetch }) {
  const summary = { fetched: 0, stored: 0, broadcasts: 0, sent: 0, failed: 0 }

  const fetched = await fetchAnnouncements(appUrl, fetchImpl)
  summary.fetched = fetched.length
  if (fetched.length) {
    await store.upsertAnnouncements(fetched.map(toRow))
    summary.stored = fetched.length
  }

  const pending = await store.pendingAnnouncements()
  for (const announcement of pending) {
    const audience = await store.announcementAudience(announcement.target_audience)
    const message = M.announcementBroadcast({
      title: announcement.title,
      body: announcement.body,
      ctaText: announcement.cta_text,
      ctaUrl: announcement.cta_url
    })
    const results = await pacedFanOut(audience, athlete => {
      // The master opt-out only: an athlete who turned reminders off still gets club news unless
      // they left the bot entirely. There is no announcement toggle, because "the gym has news" is
      // not something anyone should stop receiving by a mis-tapped switch.
      if (athlete.opted_in === false) return Promise.resolve()
      return telegram.sendMessage(athlete.telegram_chat_id, message.text, message.keyboard)
    })
    summary.broadcasts++
    summary.sent += results.filter(r => r.ok).length
    summary.failed += results.filter(r => !r.ok).length
    await store.markBroadcast(announcement.source_id)
  }
  return summary
}

/**
 * The app's public announcements. No session cookie: that endpoint is deliberately open, which is
 * what lets a separate deployment read it without sharing credentials.
 *
 * A failure is not fatal — the pending queue in Supabase is still processed, so an app that is down
 * does not stop an announcement that was already mirrored from going out.
 */
export async function fetchAnnouncements(appUrl, fetchImpl = globalThis.fetch) {
  let url
  try {
    url = new URL('/api/announcements', appUrl).toString()
  } catch {
    return []
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    const res = await fetchImpl(url, { signal: controller.signal })
    if (!res.ok) return []
    const body = await res.json()
    return Array.isArray(body?.announcements) ? body.announcements : []
  } catch {
    return []
  } finally {
    clearTimeout(timer)
  }
}

/** The app's announcement shape onto the mirror's columns. */
export function toRow(a) {
  return {
    source_id: String(a.id),
    title: String(a.title || '').slice(0, 300),
    body: String(a.content || a.body || '').slice(0, 4000),
    category: a.category || null,
    priority: a.priority || null,
    target_audience: a.targetAudience || 'all',
    cta_text: a.ctaText || null,
    cta_url: a.ctaUrl || null,
    expires_at: a.expiresAt || null,
    published_at: a.createdAt || new Date().toISOString()
  }
}