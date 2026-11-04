// Retargeting: the rules the app already defines (store/seeds.js#REMARKETING_SEED) fired at an
// athlete over Telegram.
//
// The app's own rules are written for a screen — `triggerHour`, `thresholdDays`, a route to open.
// Here each one is read against the athlete's snapshot and sent only when its condition is actually
// true, which is what stops "2 days left" arriving at someone with 200 days left.
//
// The rules are not re-derived: the cron mirrors them from the app's public
// GET /api/remarketing/rules first, so the dashboard stays the place a rule is written and the bot
// only decides *when* one is due. The owner can switch a rule off from Telegram; that writes to the
// mirror, and the next poll from the app would put it back — so a rule switched off in the bot stays
// off only as long as the app's copy is unchanged. The dashboard remains the authority.

import { localParts, minutesOfDay, inWindow } from '../schedule.js'
import { toPersianDigits } from '../persian.js'
import { pacedFanOut } from '../rate-limit.js'

export const RETARGET_WINDOW_MIN = 45

/**
 * @param {{ store: object, telegram: object, appUrl: string, fetchImpl?: typeof fetch, now?: Date }} deps
 */
export async function runRemarketing({ store, telegram, appUrl, fetchImpl = globalThis.fetch, now = new Date() }) {
  const summary = { rules: 0, sent: 0, failed: 0, fetched: 0 }

  // Refresh the mirror from the app when it is reachable. A failure is not fatal: the rules already
  // mirrored are still good, and an app that is down must not stop a due message.
  const remote = await fetchRules(appUrl, fetchImpl)
  summary.fetched = remote.length
  if (remote.length) await store.upsertRemarketingRules(remote.map(toRow))

  const rules = await store.remarketingRules()
  summary.rules = rules.length
  if (!rules.length) return summary

  const athletes = await store.linkedAthletes()
  if (!athletes.length) return summary
  const snapshots = await store.snapshotsFor(athletes.map(a => a.uid))
  const byUid = new Map(snapshots.map(s => [s.uid, s]))

  for (const rule of rules) {
    const due = athletes.filter(athlete => isDue(rule, athlete, byUid.get(athlete.uid), now))
    const results = await pacedFanOut(due, async athlete => {
      const parts = localParts(now, athlete.tz || 'Asia/Tehran')
      // The rule may fire once per athlete per local day. The ledger's own uniqueness enforces it,
      // so a cron running twice in the minute sends one message, not two.
      const claimed = await store.claimMessage(athlete.telegram_chat_id, 'remarketing', `${rule.rule_id}:${parts.iso}`)
      if (!claimed) return false
      const message = renderRule(rule, athlete, byUid.get(athlete.uid), parts.iso, appUrl)
      await telegram.sendMessage(athlete.telegram_chat_id, message.text, message.keyboard)
      return true
    })
    summary.sent += results.filter(r => r.ok && r.value).length
    summary.failed += results.filter(r => !r.ok).length
  }
  return summary
}

/**
 * A value that is present as a number. `Number(null)` is 0 and 0 is finite, so a plain
 * `Number.isFinite(Number(x))` reads an explicit null as midnight — the trap this guards.
 */
const numOrNull = value => {
  if (value === null || value === undefined || value === '') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/**
 * Whether one rule is owed to one athlete right now.
 *
 * The three trigger shapes the seed uses:
 *   triggerHour       — a local hour, sent inside a short window past it
 *   thresholdDays     — inactivity, or days until the membership ends
 *   thresholdWorkouts — a usage milestone (kept: the athlete has a plan, so a pitch lands)
 */
export function isDue(rule, athlete, snapshot, now) {
  if (rule.enabled === false) return false
  if (rule.bot_enabled === false) return false
  if (!athlete.telegram_chat_id) return false
  const parts = localParts(now, athlete.tz || 'Asia/Tehran')

  const hour = numOrNull(rule.trigger_hour)
  if (hour !== null) {
    if (!inWindow(parts.minutes - hour * 60, 0, RETARGET_WINDOW_MIN)) return false
    return conditionFor(rule, snapshot, parts.iso)
  }

  const days = numOrNull(rule.threshold_days)
  if (days !== null) {
    // Inactivity: the snapshot is older than N days, or there is none at all.
    if (rule.category === 'workout' && /inactivity|reengagement/i.test(rule.rule_id)) {
      const updated = snapshot?.updated_at ? Date.parse(snapshot.updated_at) : NaN
      const idle = Number.isFinite(updated) ? (now.getTime() - updated) / 86400000 : Infinity
      return idle >= days
    }
    // Subscription: exactly N days left, and only while it is still valid.
    if (rule.category === 'remarketing') {
      const m = snapshot?.membership
      if (!m || m.isExpired) return false
      return Number(m.daysRemaining) === days
    }
    // Health/threshold rules (weigh-in overdue) have no snapshot field to test yet, so they are
    // skipped rather than sent blind.
    return false
  }

  if (numOrNull(rule.threshold_workouts) !== null) {
    return Boolean(snapshot?.today_routine_name) && !snapshot?.membership?.isUnlimited
  }

  return false
}

function conditionFor(rule, snapshot, iso) {
  // A health/hydration rule has nothing to check against yet; a workout rule needs a plan today.
  if (rule.category === 'workout') return Boolean(snapshot?.today_routine_name)
  return true
}

/**
 * The message. The app's copy uses `{routineName}`, `{days}`, `{discountCode}` placeholders; they are
 * filled from the snapshot here and left literal when the data is absent, rather than rendered as
 * "undefined".
 */
export function renderRule(rule, athlete, snapshot, iso, appUrl) {
  const days = Number(snapshot?.membership?.daysRemaining)
  const fill = text => String(text || '')
    .replace(/\{routineName\}/g, snapshot?.today_routine_name || '')
    .replace(/\{days\}/g, Number.isFinite(days) ? toPersianDigits(days) : '')
    .replace(/\{discountCode\}/g, rule.discount_code || '')
    .trim()

  const body = [fill(rule.title_fa), fill(rule.desc_fa)].filter(Boolean).join('\n\n')
  const buttons = []
  if (rule.action_label) {
    // The app's deep routes are not all pages on the site; an unusable one falls back to the site
    // root rather than a dead button.
    buttons.push([{ text: rule.action_label, url: siteUrl(rule.route, appUrl) }])
  }
  return {
    text: `🎯 ${body}`,
    keyboard: { inline_keyboard: buttons }
  }
}

/**
 * A route from the app's rules onto this deployment's site. `APP_URL` is the only base the bot
 * knows; a rule whose route is not a path falls back to the root rather than guessing.
 */
export function siteUrl(route, appUrl = 'https://bio.delbandcare.com:9443/') {
  const base = String(appUrl || 'https://bio.delbandcare.com:9443/')
  if (!route || !String(route).startsWith('/')) return base
  try { return new URL(String(route).replace(/^\//, ''), base).toString() } catch { return base }
}

/** The app's public rules. No session: the endpoint is deliberately open. */
export async function fetchRules(appUrl, fetchImpl = globalThis.fetch) {
  let url
  try { url = new URL('/api/remarketing/rules', appUrl).toString() } catch { return [] }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    const res = await fetchImpl(url, { signal: controller.signal })
    if (!res.ok) return []
    const body = await res.json()
    return Array.isArray(body?.rules) ? body.rules : []
  } catch {
    return []
  } finally {
    clearTimeout(timer)
  }
}

/** The app's rule shape onto the mirror's columns. */
export function toRow(r) {
  return {
    rule_id: String(r.id),
    enabled: r.enabled !== false,
    category: r.category || null,
    tone: r.tone || null,
    trigger_hour: Number.isFinite(Number(r.triggerHour)) ? Number(r.triggerHour) : null,
    threshold_days: Number.isFinite(Number(r.thresholdDays)) ? Number(r.thresholdDays) : null,
    title_fa: String(r.titleFa || '').slice(0, 200),
    desc_fa: String(r.descFa || '').slice(0, 600),
    action_label: r.actionLabelFa || null,
    action_type: r.actionType || null,
    route: r.route || null,
    discount_code: r.discountCode || null,
    updated_at: new Date().toISOString()
  }
}

export { minutesOfDay }