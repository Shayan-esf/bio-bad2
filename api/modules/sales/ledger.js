/* One row per money event, shaped once here so every writer agrees.
 *
 * The instance has no payment gateway: a coach package, a video course or an admin grant becomes
 * revenue when a human approves it, and a redeemed code is revenue of zero. What was missing was
 * the record — approvals only bumped counters, so a report could not say who paid what, when, or
 * how much of it belonged to the coach. This is that record.
 *
 * `key` is the event's own identity (`coachRequest:cr_ab12`), not a fresh id: approving twice, or
 * replaying a redemption after a restart, must not sell the same thing twice.
 */

export const SALE_CHANNELS = ['coach', 'course', 'subscription', 'manual']
export const SALE_METHODS = ['cash', 'card', 'transfer', 'online', 'code', 'grant', 'other']
export const SALE_STATUSES = ['paid', 'pending', 'refunded', 'void']

const CHANNELS = new Set(SALE_CHANNELS)
const METHODS = new Set(SALE_METHODS)
const STATUSES = new Set(SALE_STATUSES)

const DAY_MS = 86400000

const str = (v, max = 120) => String(v ?? '').trim().slice(0, max)
const money = v => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.max(0, n) : 0
}
const isoOf = v => {
  const t = v instanceof Date ? v.getTime() : Date.parse(v)
  return Number.isFinite(t) ? new Date(t).toISOString() : null
}

/** A commission percentage as it is stored on a coach: 0..100, defaulting only when absent. */
export function commissionPctOf(coach, fallback = 0) {
  const raw = coach?.commissionPct
  const n = Number(raw)
  if (!Number.isFinite(n)) return Math.min(100, Math.max(0, Number(fallback) || 0))
  return Math.min(100, Math.max(0, n))
}

/**
 * The row to append, or null when the event carries nothing to record.
 * `net` is what the student actually paid; `commission` is the coach's cut of that, so
 * `platformNet` is what is left for the platform. Both are derived here, never sent by a client.
 */
export function buildSale(input = {}, { now = Date.now(), id = '' } = {}) {
  const key = str(input.key, 160)
  if (!key) return null

  const gross = money(input.gross ?? input.amount)
  const discount = Math.min(gross, money(input.discount))
  const net = Math.max(0, gross - discount)
  const pct = commissionPctOf({ commissionPct: input.commissionPct })
  const commission = Math.round((net * pct) / 100)
  const days = Math.max(0, Math.round(Number(input.periodDays) || 0))
  const at = isoOf(input.at) || new Date(now).toISOString()

  return {
    id: str(id, 40) || `sale_${key.replace(/[^a-zA-Z0-9_-]/g, '_')}`,
    key,
    source: str(input.source, 40) || 'manual',
    refId: str(input.refId, 80),
    channel: CHANNELS.has(input.channel) ? input.channel : 'manual',
    method: METHODS.has(input.method) ? input.method : 'other',
    status: STATUSES.has(input.status) ? input.status : 'paid',
    userId: str(input.userId, 80),
    userName: str(input.userName, 80),
    userPhone: str(input.userPhone, 30),
    coachId: str(input.coachId, 80),
    coachName: str(input.coachName, 80),
    itemId: str(input.itemId, 80),
    itemTitle: str(input.itemTitle, 160),
    tier: str(input.tier, 30),
    gross,
    discount,
    net,
    commissionPct: pct,
    commission,
    platformNet: net - commission,
    periodDays: days,
    startsAt: days ? at : null,
    endsAt: days ? new Date(Date.parse(at) + days * DAY_MS).toISOString() : null,
    at,
    recordedAt: new Date(now).toISOString(),
    recordedBy: str(input.recordedBy, 80),
    note: str(input.note, 300),
  }
}

/** Append unless the event is already on the books. Returns the row, or null when it was a no-op. */
export function recordSale(store, input, opts) {
  const sale = buildSale(input, opts)
  if (!sale) return null
  return store.append(sale) ? sale : null
}