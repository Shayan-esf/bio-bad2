import { describe, it, expect } from 'vitest'
import {
  getSampleClockWindow,
  buildWindowTicks,
  windowPct,
  rebaseWindowEvents,
  formatClockHour,
  SAMPLE_WINDOW_HOURS
} from './sample-clock-window.js'
import { generateWindowedOxygenSeries, OXYGEN_DAY_EVENTS } from './oxygen/oxygen-helper.js'
import { generateWindowedTemperatureSeries } from './temperature/temperature-helper.js'

const atHour = (hour, minute = 30) => new Date(2026, 0, 15, hour, minute, 0)

describe('sample-clock-window', () => {
  it('builds a 5h axis from 3h before the phone hour to 2h after it', () => {
    const window = getSampleClockWindow(atHour(5))
    expect(window.anchorHour).toBe(5)
    expect(window.startHour).toBe(2)
    expect(window.endHour).toBe(7)
    expect(window.spanHours).toBe(SAMPLE_WINDOW_HOURS)
    expect(window.dataHours).toBe(3)
  })

  it('labels the axis with real clock ticks', () => {
    const window = getSampleClockWindow(atHour(5))
    expect(buildWindowTicks(window)).toEqual(['۰۲:۰۰', '۰۳:۰۰', '۰۴:۰۰', '۰۵:۰۰', '۰۶:۰۰', '۰۷:۰۰'])
  })

  it('wraps ticks across midnight', () => {
    const window = getSampleClockWindow(atHour(1))
    expect(buildWindowTicks(window)).toEqual(['۲۲:۰۰', '۲۳:۰۰', '۰۰:۰۰', '۰۱:۰۰', '۰۲:۰۰', '۰۳:۰۰'])
    expect(formatClockHour(-2)).toBe('۲۲:۰۰')
  })

  it('places the data end at 60% of the plot so the last 2h stay empty', () => {
    const window = getSampleClockWindow(atHour(5))
    expect(windowPct(3, window)).toBe(60)
    expect(windowPct(window.spanHours, window)).toBe(100)
  })

  it('re-anchors the fixed 00–06 events inside the data span with clock labels', () => {
    const window = getSampleClockWindow(atHour(5))
    const events = rebaseWindowEvents(OXYGEN_DAY_EVENTS, window)
    expect(events[0].startHour).toBe(0)
    expect(events[1].startHour).toBeCloseTo(2.75 * 0.5)
    expect(events[1].timeRangeLabel).toBe(
      `${formatClockHour(window.startHour + 2.75 * 0.5)} - ${formatClockHour(window.startHour + 4.25 * 0.5)}`
    )
    for (const ev of events) {
      expect(ev.endHour).toBeLessThanOrEqual(window.dataHours)
    }
  })
})

describe('windowed sample series', () => {
  it('keeps oxygen readings inside the data span', () => {
    const window = getSampleClockWindow(atHour(5))
    const series = generateWindowedOxygenSeries({ baseSpo2: 98, minNightSpo2: 94, window })
    expect(series.length).toBe(13)
    expect(series[0].hour).toBe(0)
    expect(series[series.length - 1].hour).toBe(3)
    expect(series[0].time).toBe('02:00')
    expect(series[series.length - 1].time).toBe('05:00')
    expect(series.every(p => p.value != null)).toBe(true)
  })

  it('keeps temperature readings inside the data span', () => {
    const window = getSampleClockWindow(atHour(5))
    const series = generateWindowedTemperatureSeries({ targetDelta: 0.2, window })
    expect(series[0].hour).toBe(0)
    expect(series[series.length - 1].hour).toBe(3)
    expect(series.length).toBeGreaterThan(20)
    expect(series.every(p => p.delta != null)).toBe(true)
  })
})
