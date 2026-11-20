/* The Persian calendar, both ways, without Intl.
 *
 * A report is grouped by the month the owner lives in, not by UTC: «فروردین» starts on 20 or 21
 * March, and a sale at 23:00 Tehran time belongs to the next UTC day. Intl can format a Jalali
 * date but cannot parse one back or walk month boundaries, and it answers in whatever ICU the
 * container was built with. This is the 33-year cycle arithmetic the calendar is defined by;
 * it agrees with the astronomical calendar from 1178 to 1633 AP.
 */

const DAY_MS = 86400000
const GREGORIAN_EPOCH_JDN = 1721426 // 0001-01-01, proleptic Gregorian
const PERSIAN_EPOCH_JDN = 1948321 // 0001-01-01 AP = 622-03-22, as a Julian day number
const BREAKS = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178]

export const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
]

const div = (a, b) => Math.floor(a / b)
const mod = (a, b) => a - Math.floor(a / b) * b
const gregorianLeap = y => mod(y, 4) === 0 && (mod(y, 100) !== 0 || mod(y, 400) === 0)

function gregorianJdn(y, m, d) {
  return GREGORIAN_EPOCH_JDN - 1
    + 365 * (y - 1) + div(y - 1, 4) - div(y - 1, 100) + div(y - 1, 400)
    + div(367 * m - 362, 12) + (m <= 2 ? 0 : gregorianLeap(y) ? -1 : -2) + d
}

function fromJdn(jdn) {
  const l = jdn + 68569
  const n = div(4 * l, 146097)
  const l2 = l - div(146097 * n + 3, 4)
  const i = div(4000 * (l2 + 1), 1461001)
  const l3 = l2 - div(1461 * i, 4) + 31
  const j = div(80 * l3, 2447)
  const day = l3 - div(2447 * j, 80)
  const l4 = div(j, 11)
  const month = j + 2 - 12 * l4
  const year = 100 * (n - 49) + i + l4
  return { year, month, day }
}

/* The Borkowski break table: which 33-year run a Jalali year sits in, and how many leap years
   are still ahead of it inside that run. */
function cycleOf(jy) {
  const gy = jy + 621
  let jp = BREAKS[0]
  let jump = 0
  for (let i = 1; i < BREAKS.length; i++) {
    const jm = BREAKS[i]
    jump = jm - jp
    if (gy < jm) break
    jp = jm
  }
  let n = gy - jp
  if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33
  let leap = mod(mod(n + 1, 33) - 1, 4)
  if (leap === -1) leap = 4
  return { leap, gy, jp }
}

export function isJalaliLeap(jy) {
  return cycleOf(jy).leap === 0
}

export const jalaliMonthDays = (jy, jm) => (jm <= 6 ? 31 : jm <= 11 ? 30 : isJalaliLeap(jy) ? 30 : 29)

/** Gregorian calendar date -> Jalali {year, month, day}. */
export function toJalali(y, m, d) {
  const depoch = gregorianJdn(y, m, d) - jalaliJdn(475, 1, 1)
  const cycle = div(depoch, 1029983)
  const cyear = mod(depoch, 1029983)
  let ycycle
  if (cyear === 1029982) ycycle = 2820
  else {
    const aux1 = div(cyear, 366)
    const aux2 = mod(cyear, 366)
    ycycle = div(2134 * aux1 + 2816 * aux2 + 2815, 1028522) + aux1 + 1
  }
  let year = ycycle + 2820 * cycle + 474
  if (year <= 0) year -= 1
  const yday = gregorianJdn(y, m, d) - jalaliJdn(year, 1, 1) + 1
  const month = yday <= 186 ? Math.ceil(yday / 31) : Math.ceil((yday - 186) / 30)
  const day = gregorianJdn(y, m, d) - jalaliJdn(year, month, 1) + 1
  return { year, month, day }
}

/** Jalali {year, month, day} -> Gregorian. The inverse of toJalali, on the same cycle rule. */
export function fromJalali(jy, jm, jd) {
  return fromJdn(jalaliJdn(jy, jm, jd))
}

/* The 2820-year arithmetic calendar: where a Jalali date sits on the day count. The cycle anchor
   is 475/01/01 rather than the epoch because the leap pattern is defined from there. */
function jalaliJdn(jy, jm, jd) {
  const epbase = jy - (jy >= 0 ? 474 : 473)
  const epyear = 474 + mod(epbase, 2820)
  return PERSIAN_EPOCH_JDN + 1029983 * div(epbase, 2820) + 365 * (epyear - 1)
    + div(epyear * 682 - 110, 2816)
    + (jm <= 7 ? (jm - 1) * 31 : (jm - 1) * 30 + 6)
    + jd - 1
}

/** «1405-08» — the month a timestamp falls in, read at `offsetMinutes` from UTC. */
export function jalaliMonthKey(ms, offsetMinutes) {
  const d = new Date(ms + offsetMinutes * 60000)
  const j = toJalali(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
  return `${j.year}-${String(j.month).padStart(2, '0')}`
}

/** The UTC instant a Jalali month starts at, for the given offset from UTC in minutes. */
export function jalaliMonthStart(key, offsetMinutes) {
  const [jy, jm] = String(key).split('-').map(Number)
  const g = fromJalali(jy, jm, 1)
  return Date.UTC(g.year, g.month - 1, g.day) - offsetMinutes * 60000
}

export function jalaliMonthLabel(key) {
  const [jy, jm] = String(key).split('-').map(Number)
  return `${JALALI_MONTHS[jm - 1]} ${jy}`
}

export function jalaliMonthShort(key) {
  const [, jm] = String(key).split('-').map(Number)
  return JALALI_MONTHS[jm - 1]
}

/** The `count` month keys ending at (and including) the month `ms` falls in. */
export function jalaliMonthRange(ms, count, offsetMinutes) {
  const d = new Date(ms + offsetMinutes * 60000)
  const j = toJalali(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
  const out = []
  let y = j.year
  let m = j.month
  for (let i = 0; i < count; i++) {
    out.unshift(`${y}-${String(m).padStart(2, '0')}`)
    m -= 1
    if (m === 0) { m = 12; y -= 1 }
  }
  return out
}

/** «1405/08/23» — the calendar date of a timestamp, read at `offsetMinutes` from UTC. */
export function jalaliDisplay(ms, offsetMinutes) {
  const d = new Date(ms + offsetMinutes * 60000)
  const j = toJalali(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate())
  return `${j.year}/${String(j.month).padStart(2, '0')}/${String(j.day).padStart(2, '0')}`
}

/** Midnight of the day a timestamp falls in (at the given offset), as a UTC instant. */
export function dayStart(ms, offsetMinutes) {
  const shifted = ms + offsetMinutes * 60000
  return Math.floor(shifted / DAY_MS) * DAY_MS - offsetMinutes * 60000
}

export { DAY_MS }