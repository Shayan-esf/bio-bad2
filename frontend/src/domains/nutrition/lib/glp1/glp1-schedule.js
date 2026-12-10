import { isoOf } from '@shared/lib/i18n/format.js'
import { resolveGlp1Drug } from './glp1-model.js'

export function glp1SlotDate(slot) {
  const date = new Date(slot)
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(slot || '')
    && Number.isFinite(date.getTime()) && isoOf(date) === slot.slice(0, 10) ? date : null
}

function getSlots(glp1, now, daysAhead) {
  const protocol = glp1?.protocol
  const start = glp1SlotDate(protocol?.scheduleStart)
  const frequency = protocol?.drugId ? resolveGlp1Drug(protocol)?.frequencyHours : null
  if (!start || !frequency) return []

  const [hour, minute] = protocol.scheduleStart.slice(11).split(':').map(Number)
  const interval = frequency / 24
  const utcDay = date => Date.parse(isoOf(date)) / 86400000
  const elapsedDays = utcDay(now) - utcDay(start)
  const firstIndex = Math.max(0, Math.floor(elapsedDays / interval))
  const lastIndex = Math.max(firstIndex + 1, Math.ceil((elapsedDays + daysAhead) / interval))
  const completed = new Set((glp1.injections || []).flatMap(shot => {
    const time = new Date(shot.date)
    if ((shot.drugId && shot.drugId !== protocol.drugId) || !shot.date || !Number.isFinite(+time) || time > now) return []
    return [shot.plannedFor || isoOf(time)]
  }))

  return Array.from({ length: lastIndex - firstIndex + 1 }, (_, offset) => {
    const date = new Date(start)
    date.setDate(start.getDate() + (firstIndex + offset) * interval)
    date.setHours(hour, minute, 0, 0)
    const day = isoOf(date)
    const key = day + protocol.scheduleStart.slice(10)
    return { date, key, day, completed: completed.has(key) || completed.has(day) }
  })
}

export function getGlp1Schedule(glp1, now = new Date()) {
  const slots = getSlots(glp1, now, 0)
  const today = slots.find(slot => slot.day === isoOf(now))
  const next = slots.find(slot => !slot.completed && slot.date > now)
  const previous = slots.find(slot => slot.date <= now)
  return { today, next, overdue: previous && !previous.completed && previous !== today ? previous : null }
}

export function getGlp1ReminderSlots(glp1, now) {
  const protocol = glp1?.protocol
  const time = protocol?.reminderTime
  const day = protocol?.reminderDay
  const customTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time || '')
  const offsetDay = customTime && Number.isInteger(day) && day >= 0 && day <= 6
    && resolveGlp1Drug(protocol)?.frequencyHours === 168
  return getSlots(glp1, now, offsetDay ? 21 : 14)
    .map(slot => {
      if (!customTime) return slot
      const date = new Date(slot.date)
      if (offsetDay) date.setDate(date.getDate() - (date.getDay() - day + 7) % 7)
      const [hour, minute] = time.split(':').map(Number)
      date.setHours(hour, minute, 0, 0)
      return { ...slot, date }
    })
    .filter(slot => !slot.completed && slot.date > now
      && slot.date.getTime() <= now.getTime() + 15 * 86400000)
}
