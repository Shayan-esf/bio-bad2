/**
 * Where the sessions of a written note land on the week.
 *
 * The plan keys its days by `getDay()` (Saturday is 6) while a Persian week is read from Saturday
 * to Friday, so everything here is written in that order and answers in `getDay()` numbers.
 *
 * A session is placed one of two ways. While the week holds exactly the sessions the note describes,
 * the heading that introduced each one answers for it — «شنبه» names the day, «روز سوم» counts it.
 * Once the person asks for a different number of sessions per week, that is a reshape rather than a
 * transcription: the sessions are spread over the whole week, first on its first day and last on its
 * last, so the days between them are rest.
 */
import { DAYN, SATURDAY, weekOrder } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'

// The week as the plan draws it, starting where a Persian week starts.
const DAYS = weekOrder(SATURDAY)

export const MIN_SESSIONS_PER_WEEK = 1
export const MAX_SESSIONS_PER_WEEK = DAYS.length

/** A sessions-per-week choice the calendar can actually hold. */
export function clampSessionCount(count) {
  const n = Math.round(Number(count))
  if (!Number.isFinite(n)) return MIN_SESSIONS_PER_WEEK
  return Math.min(MAX_SESSIONS_PER_WEEK, Math.max(MIN_SESSIONS_PER_WEEK, n))
}

/* Which day of the week a session of the note belongs to.

   A heading can name the day («شنبه») or only count it («روز سوم»). The catalogue answers the
   second one with 1=شنبه…7=جمعه while the plan keys its days by getDay(), where Saturday is 6.
   A session the note never placed takes the next round of the week it was written in, so a note
   of three bare headings lands on three separate days instead of stacking on one. */
export function dayOf(routine, index) {
  const weekday = Number(routine?.weekday)
  if (weekday >= 1 && weekday <= 7) return (weekday + 5) % 7
  const sequence = Number(routine?.sequence)
  const at = Number.isFinite(sequence) && sequence >= 1 ? sequence - 1 : index
  return DAYS[at % DAYS.length]
}

/** `count` training days, spread over the week from its first day to its last. */
export function spacedDays(count) {
  const n = clampSessionCount(count)
  if (n === 1) return [DAYS[0]]
  return Array.from({ length: n }, (_, i) => DAYS[Math.round(i * (DAYS.length - 1) / (n - 1))])
}

/**
 * The day of every session that gets scheduled, in the order the sessions were written.
 *
 * The week never holds more sessions than the note has: a count above the number of sessions is the
 * note's own week again, and a count below it leaves the extra sessions in the routine list, unscheduled.
 */
export function trainingDays(sessions, count) {
  const list = Array.isArray(sessions) ? sessions : []
  const n = Math.min(clampSessionCount(count), list.length)
  if (n === list.length) return list.map((r, i) => dayOf(r, i))
  return spacedDays(n)
}

/** The scheduled days as they read in the person's own language. */
export function daysLabel(days) {
  return (days || []).map(d => t(DAYN[d])).join('، ')
}
