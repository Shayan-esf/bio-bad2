import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'
import { fmtTomanFa } from '@shared/lib/i18n/format.js'

/**
 * Presentation helpers for a coach's own PRO subscription.
 *
 * `subscription` as stored on a coach record:
 *   { tier, cycle, status, startDate, periodStartedAt, expiresAt, updatedAt,
 *     updatedByAdmin, quota, invoices[], sendsHistory[], events[] }
 *
 * Nothing here mutates the record: the admin screens read it and, when the admin
 * grants or revokes a plan, the API returns the new object which replaces it.
 */

export const DAY_MS = 86400000

/** Days a paid cycle buys. The admin form grants the same numbers. */
export const SUBSCRIPTION_CYCLE_DAYS = {
  monthly: 30,
  halfYear: 180,
  yearly: 365,
}

const CYCLE_LABELS = {
  monthly: 'دوره یک‌ماهه',
  halfYear: 'دوره شش‌ماهه',
  yearly: 'دوره یک‌ساله',
}

const FREE_LABEL = 'پرداخت به ازای ارسال (رایگان)'

/** The four PRO quotas, in the order the coach panel shows them. */
export const SUBSCRIPTION_QUOTA_DEFS = [
  { key: 'workoutPlans', label: 'برنامه تمرینی', icon: 'dumbbell' },
  { key: 'dietPlans', label: 'برنامه غذایی', icon: 'utensils' },
  { key: 'supplementPlans', label: 'برنامه مکمل', icon: 'pill' },
  { key: 'questionnaires', label: 'پرسشنامه', icon: 'clipboard' },
]

/* The API writes ISO timestamps (`2026-12-13T12:00:00.000Z`) while older seed rows carry a
   plain day (`2026-12-13`) or an already-Persian date (`۱۴۰۴/۱۱/۰۱`). Reducing everything to
   `YYYY-MM-DD` first keeps the Persian formatter from parsing `…Z` as `…ZT12:00:00`. */
export function toIsoDay(value) {
  if (value === null || value === undefined || value === '') return ''
  if (typeof value === 'number') {
    const d = new Date(value)
    return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
  }
  const raw = String(value).trim()
  if (!raw) return ''
  // Already localised (legacy demo rows): keep it as written.
  if (/[۰-۹٠-٩]/.test(raw)) return raw
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return raw.length >= 10 ? raw.slice(0, 10) : ''
  return d.toISOString().slice(0, 10)
}

/** `2026-12-13T…` → `۱۴۰۵/۰۹/۲۲`. Empty input stays empty, unparseable input is returned as-is. */
export function formatSubscriptionDay(value) {
  const day = toIsoDay(value)
  if (!day) return ''
  if (/[۰-۹٠-٩]/.test(day)) return day
  try {
    return formatJalaliNumeric(day) || day
  } catch {
    return day
  }
}

/**
 * Derives presentation metadata for a coach's subscription.
 *
 * @param {object} coach
 * @param {number} [nowTimestamp]
 * @returns {{
 *   isPro: boolean,
 *   isExpired: boolean,
 *   isFree: boolean,
 *   isEndingSoon: boolean,
 *   daysRemaining: number,
 *   totalDays: number,
 *   elapsedDays: number,
 *   remainingPct: number,
 *   elapsedPct: number,
 *   cycle: string,
 *   cycleLabel: string,
 *   label: string,
 *   badgeText: string,
 *   tone: 'pro' | 'expired' | 'free',
 *   startedAt: string,
 *   startedAtJalali: string,
 *   expiresAtJalali: string,
 *   updatedAtJalali: string,
 *   updatedByAdmin: string
 * }}
 */
export function getCoachSubscriptionMeta(coach = {}, nowTimestamp = Date.now()) {
  const sub = coach?.subscription || {}
  const rawTier = (sub.tier || 'pay_per_send').toLowerCase()
  const isProTier = rawTier === 'pro'
  const expiresMs = sub.expiresAt ? new Date(sub.expiresAt).getTime() : null
  const hasExpiry = Number.isFinite(expiresMs)

  const isExpired = Boolean(
    (isProTier && hasExpiry && expiresMs <= nowTimestamp) || sub.status === 'expired'
  )

  const daysRemaining = hasExpiry && expiresMs > nowTimestamp
    ? Math.max(0, Math.ceil((expiresMs - nowTimestamp) / DAY_MS))
    : 0

  const isPro = isProTier && !isExpired && (hasExpiry ? daysRemaining > 0 : true)
  const isFree = !isPro && !isExpired

  const cycle = String(sub.cycle || '').toLowerCase()
  const cycleDays = SUBSCRIPTION_CYCLE_DAYS[cycle] || 0

  // A stacked renewal can leave more days than one cycle: the bar then reads 100% remaining
  // rather than overflowing the track.
  const totalDays = isPro ? Math.max(cycleDays || 0, daysRemaining, 1) : 0
  const elapsedDays = totalDays ? Math.max(0, totalDays - daysRemaining) : 0
  const remainingPct = totalDays
    ? Math.min(100, Math.max(0, Math.round((daysRemaining / totalDays) * 100)))
    : 0
  const elapsedPct = totalDays ? Math.max(0, Math.min(100, 100 - remainingPct)) : 0

  let startedAt = toIsoDay(sub.periodStartedAt || '')
  if (!startedAt && isPro && hasExpiry) {
    startedAt = new Date(expiresMs - totalDays * DAY_MS).toISOString().slice(0, 10)
  }

  let tone = 'free'
  let label = FREE_LABEL
  let badgeText = 'پلن رایگان'

  if (isPro) {
    tone = 'pro'
    label = 'اشتراک PRO مربیان'
    badgeText = daysRemaining > 0
      ? `PRO · ${toPersianDigits(daysRemaining)} روز باقیمانده`
      : 'اشتراک PRO فعال'
  } else if (isExpired) {
    tone = 'expired'
    label = 'اشتراک منقضی‌شده'
    badgeText = 'منقضی شده'
  }

  return {
    isPro,
    isExpired,
    isFree,
    isEndingSoon: isPro && daysRemaining <= 7,
    hasExpiry,
    daysRemaining,
    totalDays,
    elapsedDays,
    remainingPct,
    elapsedPct,
    cycle,
    cycleLabel: CYCLE_LABELS[cycle] || (isPro ? 'دوره سفارشی' : '—'),
    label,
    badgeText,
    tone,
    startedAt,
    startedAtJalali: formatSubscriptionDay(startedAt),
    expiresAtJalali: formatSubscriptionDay(sub.expiresAt),
    updatedAtJalali: formatSubscriptionDay(sub.updatedAt),
    updatedByAdmin: sub.updatedByAdmin || '',
  }
}

/** Quota rows with the numbers the bars need; an absent quota reads as 0 of 0. */
export function getSubscriptionQuotaRows(subscription = {}) {
  const quota = subscription.quota || {}
  return SUBSCRIPTION_QUOTA_DEFS.map(def => {
    const item = quota[def.key] || {}
    const used = Math.max(0, Number(item.used) || 0)
    const max = Math.max(0, Number(item.max) || 0)
    const pct = max ? Math.min(100, Math.round((used / max) * 100)) : 0
    return {
      ...def,
      used,
      max,
      pct,
      remaining: Math.max(0, max - used),
      usedText: toPersianDigits(used),
      maxText: toPersianDigits(max),
      remainingText: toPersianDigits(Math.max(0, max - used)),
    }
  })
}

const EVENT_STYLES = {
  grant: { title: 'اعطای اشتراک PRO', icon: 'sparkles', tone: 'pro' },
  purchase: { title: 'خرید اشتراک PRO', icon: 'creditCard', tone: 'pro' },
  renew: { title: 'تمدید اشتراک PRO', icon: 'arrowPath', tone: 'pro' },
  activate: { title: 'فعال‌سازی اشتراک PRO', icon: 'zap', tone: 'pro' },
  revoke: { title: 'لغو اشتراک PRO', icon: 'xmark', tone: 'muted' },
  expire: { title: 'پایان مهلت اشتراک', icon: 'hourglass', tone: 'warn' },
  adjust: { title: 'تغییر وضعیت اشتراک', icon: 'history', tone: 'neutral' },
}

const PRO_EVENT_TYPES = new Set(['grant', 'purchase', 'renew', 'activate'])

function describeHistoryEvent(event = {}) {
  const type = EVENT_STYLES[event.type] ? event.type : 'adjust'
  const style = EVENT_STYLES[type]
  const cycle = String(event.cycle || '').toLowerCase()
  const days = Math.max(0, Number(event.days) || 0)
  const amount = Math.max(0, Number(event.amount) || 0)
  const expiresAt = event.expiresAt || event.previousExpiresAt || ''
  const by = String(event.by || '').trim()

  const parts = []
  if (type === 'revoke') {
    parts.push('بازگشت به پلن پرداخت به ازای ارسال')
  } else if (days) {
    parts.push(`${toPersianDigits(days)} روز`)
  }
  if (type !== 'revoke' && CYCLE_LABELS[cycle]) parts.push(CYCLE_LABELS[cycle])

  const actorText = by
    ? (event.source === 'coach' ? `توسط ${by}` : `توسط مدیریت · ${by}`)
    : (event.source === 'admin' ? 'توسط مدیریت' : '')

  return {
    id: event.id || `${type}-${event.at || event.date || ''}`,
    type,
    title: style.title,
    icon: style.icon,
    tone: style.tone,
    days,
    at: event.at || event.date || '',
    dateText: formatSubscriptionDay(event.at || event.date),
    detailText: parts.join(' · '),
    expiresText: expiresAt ? `اعتبار تا ${formatSubscriptionDay(expiresAt)}` : '',
    amountText: amount > 0 ? `${fmtTomanFa(amount)} تومان` : '',
    actorText,
    refId: event.refId || '',
    note: event.note || '',
    sortAt: new Date(event.at || event.date || 0).getTime() || 0,
  }
}

/**
 * Every subscription change a coach has on record, newest first.
 *
 * Three sources, de-duplicated: the `events` log the API now appends on each grant / renewal /
 * purchase / revoke / expiry, the invoices older records already carried, and a single derived
 * activation row for a live PRO that predates the log (otherwise its modal would look empty).
 */
export function buildSubscriptionHistory(subscription = {}, nowTimestamp = Date.now()) {
  const sub = subscription || {}
  const events = Array.isArray(sub.events) ? sub.events : []
  const invoices = Array.isArray(sub.invoices) ? sub.invoices : []

  const loggedInvoiceIds = new Set(events.map(e => e?.invoiceId).filter(Boolean))
  const invoiceEvents = invoices
    .filter(inv => inv && !loggedInvoiceIds.has(inv.id))
    .map(inv => ({
      id: inv.id,
      type: 'purchase',
      at: inv.date,
      tier: inv.tier,
      cycle: inv.cycle,
      days: SUBSCRIPTION_CYCLE_DAYS[String(inv.cycle || '').toLowerCase()] || 0,
      amount: inv.amount,
      by: '',
      source: 'coach',
      refId: inv.refId,
      note: inv.title,
    }))

  const rows = [...events, ...invoiceEvents].map(describeHistoryEvent)

  // A plan that predates the event log still has a start and an end on the record: rebuild the
  // one paid period from the cycle and expiry so the dossier is not blank for older coaches.
  const tier = String(sub.tier || '').toLowerCase()
  if (rows.length === 0 && (tier === 'pro' || sub.status === 'expired')) {
    const cycle = String(sub.cycle || 'monthly').toLowerCase()
    const cycleDays = SUBSCRIPTION_CYCLE_DAYS[cycle] || 30
    const expiresIso = toIsoDay(sub.expiresAt)
    const expiresMs = expiresIso ? new Date(expiresIso + 'T12:00:00').getTime() : null
    const startedIso = toIsoDay(sub.periodStartedAt)
      || (expiresMs ? new Date(expiresMs - cycleDays * DAY_MS).toISOString().slice(0, 10) : '')

    if (startedIso) {
      rows.push(describeHistoryEvent({
        id: 'derived-activation',
        type: 'activate',
        at: startedIso,
        cycle,
        days: cycleDays,
        expiresAt: expiresIso,
        source: 'admin',
      }))
    }
    if (expiresMs && expiresMs <= nowTimestamp) {
      rows.push(describeHistoryEvent({
        id: 'derived-expiry',
        type: 'expire',
        at: expiresIso,
        expiresAt: expiresIso,
        source: 'system',
      }))
    }
  }

  return rows.sort((a, b) => b.sortAt - a.sortAt)
}

/** Totals for the history tab's header strip. */
export function getSubscriptionSummary(subscription = {}) {
  const sub = subscription || {}
  const invoices = Array.isArray(sub.invoices) ? sub.invoices : []
  const paid = invoices.filter(inv => !inv.status || inv.status === 'paid' || inv.status === 'approved')
  const totalPaid = paid.reduce((sum, inv) => sum + Math.max(0, Number(inv.amount) || 0), 0)
  const history = buildSubscriptionHistory(sub)
  const totalDays = history.reduce(
    (sum, row) => sum + (PRO_EVENT_TYPES.has(row.type) ? row.days : 0),
    0
  )

  return {
    purchases: invoices.length,
    purchasesText: toPersianDigits(invoices.length),
    totalPaid,
    totalPaidText: fmtTomanFa(totalPaid),
    totalDays,
    totalDaysText: toPersianDigits(totalDays),
    changes: history.length,
    changesText: toPersianDigits(history.length),
  }
}
