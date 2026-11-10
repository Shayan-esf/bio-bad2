// Turns the coach's gym classes into a weekly day × time matrix.
// Classes may carry an explicit `days` array (`['شنبه', 'سه‌شنبه']`) or only the
// human `schedule` string ("روزهای زوج • ۱۸:۳۰ الی ۲۰:۰۰"); both are understood.
import { toAsciiDigits, toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const WEEK_DAYS = [
  { id: 'sat', label: 'شنبه', short: 'ش' },
  { id: 'sun', label: 'یکشنبه', short: 'ی' },
  { id: 'mon', label: 'دوشنبه', short: 'د' },
  { id: 'tue', label: 'سه‌شنبه', short: 'س' },
  { id: 'wed', label: 'چهارشنبه', short: 'چ' },
  { id: 'thu', label: 'پنجشنبه', short: 'پ' },
  { id: 'fri', label: 'جمعه', short: 'ج' },
]

// Longest compound names first so "سه شنبه" never leaves a bare "شنبه" behind.
const DAY_KEYWORDS = [
  { id: 'wed', names: ['چهارشنبه', 'چهار شنبه'] },
  { id: 'thu', names: ['پنجشنبه', 'پنج شنبه'] },
  { id: 'tue', names: ['سه شنبه'] },
  { id: 'mon', names: ['دوشنبه', 'دو شنبه'] },
  { id: 'sun', names: ['یکشنبه', 'یک شنبه'] },
  { id: 'fri', names: ['جمعه'] },
  { id: 'sat', names: ['شنبه'] },
]

const EVEN_DAYS = ['sat', 'mon', 'wed']
const ODD_DAYS = ['sun', 'tue']

const DEFAULT_SESSION_MINUTES = 90
const END_OF_DAY = 23 * 60 + 59

function normalizeText(value) {
  return String(value ?? '')
    .replace(/[\u200c\u200d\u200e\u200f]/g, ' ')
    .replace(/[،,;؛|/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractDayIds(text) {
  let rest = normalizeText(text)
  if (!rest) return []
  const found = []
  for (const entry of DAY_KEYWORDS) {
    for (const name of entry.names) {
      if (!rest.includes(name)) continue
      found.push(entry.id)
      rest = rest.split(name).join(' ')
    }
  }
  return found
}

export function parseClassDays(cls = {}) {
  const explicitDays = Array.isArray(cls.days)
    ? cls.days.filter(day => typeof day === 'string')
    : []
  const parts = [...explicitDays, cls.schedule, cls.dayLabel].filter(Boolean)
  const ids = new Set()

  parts.forEach(part => {
    const text = normalizeText(part)
    if (!text) return
    if (/زوج/.test(text)) EVEN_DAYS.forEach(id => ids.add(id))
    if (/فرد(?!ا)/.test(text)) ODD_DAYS.forEach(id => ids.add(id))
    extractDayIds(text).forEach(id => ids.add(id))
  })

  return WEEK_DAYS.filter(day => ids.has(day.id)).map(day => day.id)
}

function toMinutes(match) {
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return null
  return hours * 60 + minutes
}

export function parseClassTime(cls = {}) {
  const source = toAsciiDigits(`${cls.time || ''} ${cls.schedule || ''}`)
  const matches = [...source.matchAll(/(\d{1,2})\s*[:.]\s*(\d{2})/g)]
  const startMin = matches[0] ? toMinutes(matches[0]) : null
  if (startMin === null) return null

  const parsedEnd = matches[1] ? toMinutes(matches[1]) : null
  const endMin =
    parsedEnd !== null && parsedEnd > startMin
      ? parsedEnd
      : Math.min(startMin + DEFAULT_SESSION_MINUTES, END_OF_DAY)

  return { startMin, endMin }
}

export function formatMinutes(total) {
  const safe = Math.max(0, Math.min(END_OF_DAY, Number(total) || 0))
  const hours = String(Math.floor(safe / 60)).padStart(2, '0')
  const minutes = String(safe % 60).padStart(2, '0')
  return toPersianDigits(`${hours}:${minutes}`)
}

export function buildWeeklyTimetable(classes = [], { now = new Date() } = {}) {
  const source = Array.isArray(classes) ? classes : []
  const items = []
  const unscheduled = []

  source.forEach((cls, index) => {
    const time = parseClassTime(cls)
    const days = parseClassDays(cls)
    if (!time || days.length === 0) {
      unscheduled.push(cls)
      return
    }

    const capacity = Math.max(0, Number(cls.capacity) || 0)
    const booked = Math.max(0, Number(cls.booked) || 0)
    items.push({
      id: cls.id || `class_${index}`,
      cls,
      title: cls.title || 'کلاس',
      days,
      startMin: time.startMin,
      endMin: time.endMin,
      timeLabel: `${formatMinutes(time.startMin)} تا ${formatMinutes(time.endMin)}`,
      capacity,
      booked,
      fillRate: capacity > 0 ? Math.min(100, Math.round((booked / capacity) * 100)) : 0,
      tone: index % 5,
    })
  })

  const rowMap = new Map()
  items.forEach(item => {
    const key = `${item.startMin}-${item.endMin}`
    let row = rowMap.get(key)
    if (!row) {
      row = {
        key,
        startMin: item.startMin,
        endMin: item.endMin,
        timeLabel: item.timeLabel,
        cells: {},
      }
      rowMap.set(key, row)
    }
    item.days.forEach(dayId => {
      if (!row.cells[dayId]) row.cells[dayId] = []
      row.cells[dayId].push(item)
    })
  })

  const rows = [...rowMap.values()].sort(
    (a, b) => a.startMin - b.startMin || a.endMin - b.endMin
  )
  const conflicts = rows.reduce(
    (count, row) => count + Object.values(row.cells).filter(list => list.length > 1).length,
    0
  )
  const weeklySessions = items.reduce((sum, item) => sum + item.days.length, 0)
  const todayId = WEEK_DAYS[((now instanceof Date ? now.getDay() : 0) + 1) % 7].id

  return {
    days: WEEK_DAYS,
    todayId,
    rows,
    items,
    unscheduled,
    stats: {
      classes: items.length,
      weeklySessions,
      conflicts,
      unscheduled: unscheduled.length,
    },
  }
}
