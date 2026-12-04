import { protocolById } from './fasting.js'

export function fastingDay(timestamp) {
  const date = new Date(timestamp)
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((part, index) => String(part).padStart(index === 0 ? 4 : 2, '0')).join('-')
}

export function fastingPlanSessions(plan, entries, now) {
  const startsByDay = new Map()
  for (const entry of entries) {
    if (entry.endMs > now) continue
    const day = fastingDay(entry.startMs)
    startsByDay.set(day, Math.max(startsByDay.get(day) || 0, entry.duration))
  }

  return Object.entries(plan).sort(([a], [b]) => a.localeCompare(b)).map(([day, session]) => {
    const start = new Date(day + 'T' + session.time).getTime()
    const target = protocolById(session.protocol).fastHours * 3600000
    const nextDay = new Date(day + 'T00:00')
    nextDay.setDate(nextDay.getDate() + 1)
    const duration = startsByDay.get(day)
    const status = duration >= target ? 'met'
      : now < Math.max(start + target, nextDay.getTime()) ? 'pending'
      : duration != null ? 'short' : 'unlogged'
    return { day, start, status, ...session }
  })
}
