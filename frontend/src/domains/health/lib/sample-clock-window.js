import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

// Sample-mode day timelines are anchored to the phone clock: the line covers the
// last 3 hours up to the current hour, while the axis continues 2 hours ahead so
// the chart always ends with an empty tail.
export const SAMPLE_WINDOW_BACK_HOURS = 3
export const SAMPLE_WINDOW_FORWARD_HOURS = 2
export const SAMPLE_WINDOW_HOURS = SAMPLE_WINDOW_BACK_HOURS + SAMPLE_WINDOW_FORWARD_HOURS
export const SAMPLE_PERIOD_HOURS = 6

export function wrapHour(hour) {
  return ((hour % 24) + 24) % 24
}

export function formatClockHour(hour, { persian = true } = {}) {
  const totalMinutes = Math.round(wrapHour(hour) * 60) % (24 * 60)
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0')
  const mm = String(totalMinutes % 60).padStart(2, '0')
  const label = `${hh}:${mm}`
  return persian ? toPersianDigits(label) : label
}

export function formatClockNow(now = new Date(), { persian = true } = {}) {
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  const label = `${hh}:${mm}`
  return persian ? toPersianDigits(label) : label
}

export function getSampleClockWindow(now = new Date()) {
  const anchorHour = now.getHours()
  return {
    anchorHour,
    anchorMinute: now.getMinutes(),
    startHour: anchorHour - SAMPLE_WINDOW_BACK_HOURS,
    endHour: anchorHour + SAMPLE_WINDOW_FORWARD_HOURS,
    spanHours: SAMPLE_WINDOW_HOURS,
    dataHours: SAMPLE_WINDOW_BACK_HOURS
  }
}

export function buildWindowTicks(window) {
  if (!window) return null
  const ticks = []
  for (let i = 0; i <= window.spanHours; i++) {
    ticks.push(formatClockHour(window.startHour + i))
  }
  return ticks
}

// Percentage of the plot width for an hour counted from the window start.
export function windowPct(hour, window) {
  if (!window) return (hour / SAMPLE_PERIOD_HOURS) * 100
  return (Math.max(0, Math.min(window.spanHours, hour)) / window.spanHours) * 100
}

// Sample events are authored on a fixed 00–06 clock; squeeze them into the
// window's data span and relabel their times with the real phone clock.
export function rebaseWindowEvents(events, window) {
  if (!window || !Array.isArray(events)) return events
  const scale = window.dataHours / SAMPLE_PERIOD_HOURS
  return events.map(ev => {
    const startHour = (ev.startHour ?? 0) * scale
    const endHour = (ev.endHour ?? ev.startHour ?? 0) * scale
    const markerHour = (ev.markerHour ?? ev.endHour ?? ev.startHour ?? 0) * scale
    const range = `${formatClockHour(window.startHour + startHour)} - ${formatClockHour(window.startHour + endHour)}`
    return {
      ...ev,
      startHour,
      endHour,
      markerHour,
      timeRange: range,
      timeSpan: range,
      timeRangeFa: range,
      timeRangeEn: range,
      timeRangeLabel: range
    }
  })
}
