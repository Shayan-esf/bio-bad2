import { describe, it, expect } from 'vitest'
import { buildWidgetSnapshot } from './widget-snapshot.js'
import { workoutFigures } from './blue-widgets.js'
import { buildWidgetTimeline } from './widget-timeline.js'

describe('home screen day change', () => {
  it('prepares the next local day without carrying over the active session or water', () => {
    const now = new Date(2026, 11, 31, 23, 59)
    const state = {
      active: { name: 'جلسه اول: پا', entries: [] },
      routines: [{ id: 'a', name: 'جلسه دوم: سینه، پشت بازو' }],
      dayPlan: { '2027-01-01': 'a' },
      calories: { waterGlassesByDate: { '2026-12-31': 4 } },
    }
    const snap = buildWidgetSnapshot(state, now)
    const images = { light: {}, dark: {} }
    const schedule = buildWidgetTimeline(state, now, snap, images, (id,data) => data[id])
    const next = schedule['2027-01-01']
    expect(images.light[next.today]).toMatchObject({ active: false, title: 'سینه، پشت بازو' })
    expect(images.dark[next.water].valueMl).toBe(0)
    expect(images.dark[schedule['2027-01-02'].today].rest).toBe(true)
    expect(schedule['2027-01-07']).toBeDefined()
    expect(images.dark[schedule.expired.today].title).toBe('به‌روزرسانی برنامه')
    expect(state.active).toBeTruthy()
  })

  it('prepares fasting status at the end boundary without opening the app', () => {
    const now = new Date(2027,0,1,8)
    const state = { fasting: { protocol: '16_8', isFasting: true, startTime: now.getTime() } }
    const snap = buildWidgetSnapshot(state,now)
    const images = { light: {}, dark: {} }
    const schedule = buildWidgetTimeline(state, now, snap, images, (id,data) => data[id])
    const boundary = schedule['at_' + snap.fasting.endMs]
    expect(images.dark[boundary.fasting].goalReached).toBe(true)
  })

  it('keeps two views for known, single, unknown and resting sessions', () => {
    const pair = workoutFigures({ title: 'سینه، پشت بازو' })
    expect(pair.map(f => f.region).sort()).toEqual(['chest','triceps'])
    expect(workoutFigures({ title: 'سینه' })).toHaveLength(2)
    for (const day of [{ title: 'جلسه A' }, { rest: true, title: 'سینه' }]) {
      const figures = workoutFigures(day)
      expect(figures.map(f => f.view)).toEqual(['front','back'])
      expect(figures.flatMap(f => f.highlight)).toEqual([])
    }
  })

  it('does not replace the scheduled session with a challenge', () => {
    const snap = buildWidgetSnapshot({
      routines: [{ id: 'a', name: 'جلسه اول: پا' }],
      dayPlan: { '2027-01-01': 'a' },
      workouts: [{ d: '2027-01-01', challenge: true, name: 'Challenge' }],
    }, new Date(2027,0,1))
    expect(snap.today).toMatchObject({ title: 'پا', done: false })
  })
})
