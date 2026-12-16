import { describe, it, expect } from 'vitest'
import { buildWidgetSnapshot, fmtWidgetNum, fmtWidgetDecimal, WIDGET_IDS } from './widget-snapshot.js'

describe('widget-snapshot', () => {
  it('formats Persian and English digits accurately', () => {
    expect(fmtWidgetNum(1640, true)).toBe('۱٬۶۴۰')
    expect(fmtWidgetNum(1640, false)).toBe('1,640')
    expect(fmtWidgetDecimal(1.5, true, 1)).toBe('۱٫۵')
    expect(fmtWidgetDecimal(1.5, false, 1)).toBe('1.5')
  })

  it('builds a valid snapshot for all widgets from empty state', () => {
    const snap = buildWidgetSnapshot({}, new Date('2026-12-09T12:00:00'))
    expect(WIDGET_IDS).toHaveLength(11)
    expect(snap.day).toBe('2026-12-09')
    expect(snap.isFa).toBe(true)
    expect(snap.week.days).toHaveLength(7)
    expect(snap.heatmap.levels).toHaveLength(28 * 7)
    expect(snap.water.stepMl).toBe(250)
    expect(snap.protein.stepG).toBe(24)
  })

  it('shows the actual session instead of an unrelated planned routine after a change', () => {
    const state = {
      routines: [{ id: 'legs', name: 'جلسه اول: پا' }],
      dayPlan: { '2026-12-09': 'legs' },
      workouts: [{ d: '2026-12-09', name: 'جلسه دوم: سینه' }],
    }
    const now = new Date('2026-12-09T12:00:00')
    expect(buildWidgetSnapshot(state, now).today).toMatchObject({
      sessionLabel: 'جلسه دوم', title: 'سینه', done: true,
    })
    state.active = { name: 'جلسه سوم: سرشانه', entries: [] }
    expect(buildWidgetSnapshot(state, now).today).toMatchObject({
      sessionLabel: 'جلسه سوم', title: 'سرشانه', active: true,
    })
  })

  it('keeps white pixels opt-in and independent of transparency', () => {
    expect(buildWidgetSnapshot({}).appearance.style).toBe('classic')
    expect(buildWidgetSnapshot({ widgetStyle: 'pixel', widgetGlass: false }).appearance)
      .toMatchObject({ style: 'pixel', glass: false })
  })

  it('computes streak, weekly sessions, nutrition totals, and glass appearance', () => {
    const S = {
      lang: 'fa',
      widgetGlass: true,
      widgetOpacity: 0.75,
      workouts: [
        { d: '2026-12-09', ex: [{ name: 'Bench Press', sets: [{ w: 80, r: 8 }, { w: 80, r: 8 }] }] },
        { d: '2026-12-08', ex: [{ name: 'Squat', sets: [{ w: 100, r: 5 }] }] },
      ],
      calories: {
        goals: { targetKcal: 2400, proteinGrams: 150, carbsGrams: 260, fatGrams: 70 },
        waterGlassesByDate: { '2026-12-09': 6 },
        days: {
          '2026-12-09': {
            lunch: [{ kcal: 820, protein: 55, carbs: 80, fat: 22 }],
          },
        },
      },
      nutrition: {
        targets: { manualProtein: 160 },
        logs: { '2026-12-09': { protein: 24 } },
      },
    }
    const snap = buildWidgetSnapshot(S, new Date('2026-12-09T12:00:00'))
    expect(snap.stats.streak).toBe(2)
    expect(snap.today.done).toBe(true)
    expect(snap.water.valueMl).toBe(1500)
    expect(snap.protein.valueG).toBe(79)
    expect(snap.protein.goalG).toBe(160)
    expect(snap.kcal.value).toBe(820)
    expect(snap.meals.find(m => m.id === 'lunch')).toMatchObject({ count: 1, kcal: 820 })
    expect(snap.meals.find(m => m.id === 'dinner').count).toBe(0)
    expect(snap.appearance.glass).toBe(true)
    expect(snap.appearance.opacity).toBe(0.75)
    expect(snap.body.intensity.chest).toBeGreaterThan(0)
    expect(snap.body.intensity.quads).toBeGreaterThan(0)
  })
})
