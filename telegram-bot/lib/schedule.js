// Clock and calendar helpers for Asia/Tehran, pure and injectable so the cron jobs can be tested
// with a frozen clock. Iran has had no DST since 2022, but everything here goes through Intl rather
// than a hard-coded +03:30, so a future change cannot silently shift every reminder by an hour.

import { toLatinDigits } from './persian.js'

export const DEFAULT_TZ = 'Asia/Tehran'

/**
 * The wall-clock parts of an instant in a zone: `{ iso, hhmm, weekday, minutes }`.
 * `iso` is `YYYY-MM-DD`, `hhmm` is `HH:MM` 24-hour, `weekday` is Date#getDay()-style (0 = Sunday),
 * and `minutes` is minutes since local midnight — the form comparisons want.
 */
export function localParts(date = new Date(), tz = DEFAULT_TZ) {
  const d = date instanceof Date ? date : new Date(date)
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  })
  const parts = fmt.formatToParts(d)
  const get = type => parts.find(p => p.type === type)?.value || ''
  // en-CA with hour12:false can render midnight as '24' on some ICU builds; normalise it.
  const hour = get('hour') === '24' ? '00' : get('hour')
  const iso = `${get('year')}-${get('month')}-${get('day')}`
  const hhmm = `${hour}:${get('minute')}`
  return {
    iso,
    hhmm,
    weekday: new Date(iso + 'T12:00:00Z').getUTCDay(),
    minutes: Number(hour) * 60 + Number(get('minute'))
  }
}

/**
 * Minutes since local midnight for an `HH:MM` string that may carry Persian digits ('۱۸:۳۰').
 * NaN for anything that does not parse — the caller skips rather than guesses.
 */
export function minutesOfDay(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(toLatinDigits(hhmm).trim())
  if (!m) return NaN
  const h = Number(m[1])
  const min = Number(m[2])
  if (h > 23 || min > 59) return NaN
  return h * 60 + min
}

/**
 * Minutes from `now` until the instant a class on `iso` at `startHhmm` starts, in the athlete's
 * zone. Negative once it has started. NaN when either side does not parse.
 */
export function minutesUntil(now, iso, startHhmm, tz = DEFAULT_TZ) {
  const start = minutesOfDay(startHhmm)
  if (!Number.isFinite(start)) return NaN
  const target = Date.parse(`${iso}T00:00:00Z`)
  if (Number.isNaN(target)) return NaN
  // Compare on the local calendar: same day → a plain subtraction, other days → whole days apart.
  const today = localParts(now, tz)
  if (today.iso === iso) return start - today.minutes
  const dayDiff = Math.round((target - Date.parse(today.iso + 'T00:00:00Z')) / 86400000)
  return dayDiff * 1440 + start - today.minutes
}

/** `fromIso` and the next `count` calendar dates as ISO strings, inclusive. */
export function isoDaysFrom(fromIso, count) {
  const out = []
  const base = Date.parse(fromIso + 'T00:00:00Z')
  for (let i = 0; i < count; i++) {
    out.push(new Date(base + i * 86400000).toISOString().slice(0, 10))
  }
  return out
}

/**
 * The Persian week index the gym's `daysIdx` uses: 0 = Saturday … 6 = Friday. An ISO date's JS
 * weekday is 0 = Sunday, so the two are NOT the same number — this is the one conversion, kept in
 * one place so nothing downstream has to think about it again.
 */
export const persianWeekdayIndex = iso => (new Date(iso + 'T12:00:00Z').getUTCDay() + 1) % 7

/** The ISO dates within the next `count` days on which a class with `daysIdx` meets. */
export function classDatesFrom(fromIso, daysIdx, count) {
  const wanted = new Set((Array.isArray(daysIdx) ? daysIdx : []).map(Number).filter(n => n >= 0 && n <= 6))
  if (!wanted.size) return []
  return isoDaysFrom(fromIso, count).filter(iso => wanted.has(persianWeekdayIndex(iso)))
}

/** True when `minutes` falls inside a [lo, hi] reminder window, inclusive on both ends. */
export const inWindow = (minutes, lo, hi) => Number.isFinite(minutes) && minutes >= lo && minutes <= hi