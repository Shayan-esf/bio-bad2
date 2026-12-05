import { scheduledOn } from './schedule.js'

/**
 * Bucket a 24h HH:MM time string into a human time-of-day slot.
 */
export function timeBucket(time) {
  if (typeof time !== 'string' || !/^\d{2}:\d{2}$/.test(time)) return 'anytime'
  const hour = Number(time.slice(0, 2))
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 16) return 'noon'
  if (hour >= 16 && hour < 20) return 'evening'
  return 'night'
}

const matchesKind = (row, kind) => {
  if (kind === 'supplement') return row?.kind === 'supplement'
  if (kind === 'medication') return row?.kind !== 'supplement'
  return true
}

/**
 * Compute daily adherence %, overall adherence %, and most-missed items
 * for a list of ISO dates, unifying MedicationDailyLog routine/intake data
 * with optional legacy day counts (from S.nutrition.logs).
 */
export function computeRoutineAdherence({
  dates = [],
  items = [],
  takenByDate = {},
  kind = 'supplement',
  todayIso = null,
  legacyCountsByDate = null,
}) {
  const routineItems = (Array.isArray(items) ? items : []).filter(
    row => row && row.active !== false && matchesKind(row, kind)
  )
  const hasRoutine = routineItems.length > 0

  const itemStats = new Map()
  const slotMissed = new Map()
  const days = []

  let totalScheduled = 0
  let totalTaken = 0
  let totalLegacy = 0

  for (const iso of dates) {
    const isFuture = Boolean(todayIso && iso > todayIso)
    const rawTaken = Array.isArray(takenByDate?.[iso]) ? takenByDate[iso] : []
    const takenRows = rawTaken.filter(row => matchesKind(row, kind))
    const takenIds = new Set(takenRows.map(row => row.id))

    const scheduledRows = isFuture ? [] : routineItems.filter(row => scheduledOn(row, iso))
    const scheduledIds = new Set(scheduledRows.map(row => row.id))

    // Track per-item scheduled & missed counts
    for (const row of scheduledRows) {
      let entry = itemStats.get(row.id)
      if (!entry) {
        entry = {
          id: row.id,
          name: row.name,
          time: row.time || null,
          bucket: timeBucket(row.time),
          scheduled: 0,
          taken: 0,
          missed: 0,
        }
        itemStats.set(row.id, entry)
      }
      entry.scheduled++
      if (takenIds.has(row.id)) {
        entry.taken++
      } else {
        entry.missed++
        if (entry.bucket !== 'anytime') {
          slotMissed.set(entry.bucket, (slotMissed.get(entry.bucket) || 0) + 1)
        }
      }
    }

    const legacyCount = Number(legacyCountsByDate?.[iso] || 0)
    const scheduled = scheduledIds.size
    const takenFromRoutine = scheduled > 0
      ? [...scheduledIds].filter(id => takenIds.has(id)).length + [...takenIds].filter(id => !scheduledIds.has(id)).length
      : takenIds.size

    // When a day has routine items, use routine adherence; otherwise merge routine taken + legacy count
    const effectiveScheduled = scheduled > 0 ? Math.max(scheduled, takenFromRoutine) : 0
    const effectiveTaken = scheduled > 0 ? takenFromRoutine : (takenFromRoutine + legacyCount)
    const pct = effectiveScheduled > 0 ? Math.round((takenFromRoutine / effectiveScheduled) * 100) : null

    totalScheduled += effectiveScheduled
    totalTaken += effectiveScheduled > 0 ? takenFromRoutine : effectiveTaken
    totalLegacy += scheduled > 0 ? 0 : legacyCount

    days.push({
      iso,
      scheduled: effectiveScheduled,
      taken: effectiveTaken,
      pct,
    })
  }

  const adherencePct = totalScheduled > 0 ? Math.round((totalTaken / totalScheduled) * 100) : null

  const mostMissed = [...itemStats.values()]
    .filter(item => item.missed > 0)
    .map(item => ({
      ...item,
      missRate: item.scheduled > 0 ? Math.round((item.missed / item.scheduled) * 100) : 0,
    }))
    .sort((a, b) => b.missed - a.missed || b.missRate - a.missRate || a.name.localeCompare(b.name))

  let topMissedSlot = null
  let topMissedSlotCount = 0
  for (const [slot, count] of slotMissed.entries()) {
    if (count > topMissedSlotCount) {
      topMissedSlot = slot
      topMissedSlotCount = count
    }
  }

  return {
    hasRoutine,
    totalScheduled,
    totalTaken,
    totalLegacy,
    adherencePct,
    days,
    mostMissed,
    topMissedSlot: topMissedSlotCount > 0 ? { slot: topMissedSlot, count: topMissedSlotCount } : null,
  }
}
