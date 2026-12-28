import { ALL_FASTING_PROTOCOLS } from './fasting.js'

export const FASTING_RANGES = {
  7: [1, 1, 1, 1, 1, 1, 1],
  30: [7, 7, 7, 7, 2],
  90: [15, 15, 15, 15, 15, 15],
}

export function fastingHistoryEntries(history) {
  return history
    .filter(entry => Number.isFinite(entry?.startMs) && Number.isFinite(entry?.endMs)
      && entry.startMs > 0 && entry.endMs >= entry.startMs && entry.endMs <= 8.64e15)
    .map(entry => {
      const duration = entry.endMs - entry.startMs
      const protocol = ALL_FASTING_PROTOCOLS.find(item => item.id === entry.protocol)
      const metGoal = protocol ? duration >= protocol.fastHours * 3600000 : null
      return { ...entry, duration, protocol, metGoal }
    })
    .sort((a, b) => b.endMs - a.endMs)
}

function summarize(entries) {
  const withGoal = entries.filter(entry => entry.metGoal !== null)
  return {
    count: entries.length,
    average: entries.length ? entries.reduce((sum, entry) => sum + entry.duration, 0) / entries.length : null,
    goalCount: withGoal.filter(entry => entry.metGoal).length,
    knownGoals: withGoal.length,
  }
}

export function fastingHistoryReport(entries, days, now) {
  const atDay = offset => {
    const day = new Date(now)
    day.setHours(0, 0, 0, 0)
    day.setDate(day.getDate() + offset)
    return day.getTime()
  }
  const start = atDay(1 - days)
  const current = entries.filter(entry => entry.endMs >= start && entry.endMs <= now)
  const previous = entries.filter(entry => entry.endMs >= atDay(1 - days * 2) && entry.endMs < start)
  let offset = 1 - days
  const buckets = FASTING_RANGES[days].map(length => {
    const from = atDay(offset)
    const to = atDay(offset + length - 1)
    offset += length
    const end = atDay(offset)
    return { from, to, ...summarize(current.filter(entry => entry.endMs >= from && entry.endMs < end)) }
  })
  return { ...summarize(current), previous: summarize(previous), buckets }
}
