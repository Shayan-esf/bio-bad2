import { describe, expect, it } from 'vitest'
import { isoOf } from '@shared/lib/i18n/format.js'
import { buildReminderNotifications, buildFastingNotifications, buildSolarNotifications } from './mobile.js'

const push = { id: 'push', name: 'Push' }
const pull = { id: 'pull', name: 'Pull' }
const legs = { id: 'legs', name: 'Legs' }
const state = (patch = {}) => ({
  routines: [push, pull, legs], week: {}, dayPlan: {}, workouts: [],
  reminder: { on: true, time: '08:00' }, ...patch,
})
const iso = d => isoOf(d)

describe('buildReminderNotifications', () => {
  it('expands the weekly baseline into future dated notifications', () => {
    const now = new Date(2026, 5, 1, 7, 0) // Monday
    const notifications = buildReminderNotifications(state({ week: { 1: 'push', 3: 'pull' } }), now)

    expect(notifications.slice(0, 2).map(n => iso(n.schedule.at))).toEqual([
      iso(now), iso(new Date(2026, 5, 3)),
    ])
    expect(notifications[0].body).toContain('Push')
    expect(notifications[0].schedule.allowWhileIdle).toBe(true)
  })

  it('uses rest today and a routine override tomorrow when rescheduling', () => {
    const now = new Date(2026, 5, 1, 7, 0) // Monday
    const today = iso(now), tomorrow = iso(new Date(2026, 5, 2))
    const notifications = buildReminderNotifications(state({
      week: { 1: 'push' }, dayPlan: { [today]: 'rest', [tomorrow]: 'pull' },
    }), now)

    expect(notifications.slice(0, 1).map(n => [iso(n.schedule.at), n.body])).toEqual([
      [tomorrow, expect.stringContaining('Pull')],
    ])
  })

  it('schedules a valid override on a weekly rest day', () => {
    const now = new Date(2026, 5, 1, 7, 0) // Monday
    const wednesday = new Date(2026, 5, 3)
    const notifications = buildReminderNotifications(state({ dayPlan: { [iso(wednesday)]: 'legs' } }), now)

    expect(notifications.some(n => iso(n.schedule.at) === iso(wednesday) && n.body.includes('Legs'))).toBe(true)
  })

  it('suppresses dates that already have a completed workout', () => {
    const now = new Date(2026, 5, 1, 7, 0) // Monday
    const notifications = buildReminderNotifications(state({
      week: { 1: 'push' }, workouts: [{ d: iso(now) }],
    }), now)

    expect(notifications.some(n => iso(n.schedule.at) === iso(now))).toBe(false)
  })

  it("skips today's reminder after the configured local time has passed", () => {
    const now = new Date(2026, 5, 1, 9, 0) // Monday
    const notifications = buildReminderNotifications(state({ week: { 1: 'push' } }), now)

    expect(notifications.some(n => iso(n.schedule.at) === iso(now))).toBe(false)
    expect(notifications.some(n => iso(n.schedule.at) === iso(new Date(2026, 5, 8)))).toBe(true)
  })

  it('names both routines of a combined day, and reads a legacy scalar day the same', () => {
    const now = new Date(2026, 5, 1, 7, 0) // Monday
    const combined = buildReminderNotifications(state({ week: { 1: ['push', 'pull'] } }), now)[0]
    expect(combined.body).toContain('Push + Pull')

    const legacy = buildReminderNotifications(state({ week: { 1: 'push' } }), now)[0]
    expect(legacy.body).toContain('Push')
  })

  it('falls back to a count for three or more routines on one day', () => {
    const now = new Date(2026, 5, 1, 7, 0)
    const n = buildReminderNotifications(state({ week: { 1: ['push', 'pull', 'legs'] } }), now)[0]
    expect(n.body).toContain('3 routines')
  })

  it("a coach week's next session is reminded every day until it is done, with no weekday behind it", () => {
    const now = new Date(2026, 8, 7, 7, 0)   // Monday 07:00, before the 08:00 reminder
    const queue = { ids: ['push', 'pull'], since: 0, startsOn: iso(now), label: 'US W1' }
    const notifications = buildReminderNotifications(state({ week: {}, queue }), now)
    expect(notifications.length).toBeGreaterThanOrEqual(3)
    expect(notifications.every(n => n.body.includes('Push'))).toBe(true)
    expect(notifications[0].schedule.at.getDate()).toBe(7)
    expect(notifications[1].schedule.at.getDate()).toBe(8)
    // …and nothing before the week starts; the weekday plan speaks for those days.
    const waiting = buildReminderNotifications(state({ week: { 2: 'legs' }, queue: { ...queue, startsOn: iso(new Date(2026, 8, 9)) } }), now)
    expect(waiting[0].body).toContain('Legs')            // Tue: weekday plan
    expect(waiting[1].body).toContain('Push')            // Wed: startsOn — the queue takes over
  })
})

describe('buildSolarNotifications', () => {
  const solar = (patch = {}) => ({
    addons: { solar_lotion: 'active' },
    solar: { packageId: 'steady', visits: [], reminder: { on: true, time: '18:00' } },
    ...patch,
  })
  const now = new Date(2026, 5, 1, 9, 0) // Monday 09:00, before 18:00

  it('queues a note for every open day of the week at the chosen hour', () => {
    const notifications = buildSolarNotifications(solar(), now)
    expect(notifications).toHaveLength(7)
    expect(notifications[0].id).toBe(5000)
    expect(notifications.map(n => n.schedule.at.getDate())).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(notifications.every(n => n.schedule.at.getHours() === 18)).toBe(true)
  })

  it('skips a day whose session is already logged and any time that has passed', () => {
    const logged = buildSolarNotifications(
      solar({ solar: { packageId: 'steady', visits: [{ id: 'v', d: isoOf(now) }], reminder: { on: true, time: '18:00' } } }),
      now
    )
    expect(logged.some(n => iso(n.schedule.at) === iso(now))).toBe(false)
    expect(logged).toHaveLength(6)

    const late = buildSolarNotifications(solar(), new Date(2026, 5, 1, 20, 0))
    expect(late.some(n => iso(n.schedule.at) === iso(now))).toBe(false)
  })

  it('keeps quiet while the weekly quota is met, and skips a disabled add-on or a switched-off reminder', () => {
    const met = solar({
      solar: {
        packageId: 'steady',
        visits: [{ id: 'a', d: isoOf(now) }, { id: 'b', d: isoOf(new Date(2026, 5, 0)) }],
        reminder: { on: true, time: '18:00' },
      },
    })
    // Both visits sit in the rolling 7-day window of June 1–6; only June 7 has rolled past them.
    expect(buildSolarNotifications(met, now).map(n => n.schedule.at.getDate())).toEqual([7])
    expect(buildSolarNotifications(solar({ addons: { solar_lotion: 'disabled' } }), now)).toEqual([])
    expect(
      buildSolarNotifications(solar({ solar: { packageId: 'steady', visits: [], reminder: { on: false, time: '18:00' } } }), now)
    ).toEqual([])
  })
})

describe('buildFastingNotifications', () => {
  const fast = (patch = {}) => ({
    fasting: { protocol: '16_8', isFasting: true, startTime: new Date(2026, 4, 10, 20, 0).getTime(), reminder: true },
    ...patch,
  })
  const now = new Date(2026, 4, 10, 22, 0)

  it('schedules warnings and boundaries for the fast and eating window', () => {
    const notes = buildFastingNotifications(fast(), now)
    expect(notes.map(n => [n.id, n.schedule.at.getTime()])).toEqual([
      [4001, new Date(2026, 4, 11, 11, 30).getTime()],
      [4000, new Date(2026, 4, 11, 12, 0).getTime()],
      [4002, new Date(2026, 4, 11, 19, 30).getTime()],
      [4003, new Date(2026, 4, 11, 20, 0).getTime()],
    ])
  })

  it('only schedules future eating alerts when eating has begun', () => {
    const eating = fast({ fasting: { ...fast().fasting, isFasting: false, startTime: new Date(2026, 4, 11, 12).getTime() } })
    expect(buildFastingNotifications(eating, new Date(2026, 4, 11, 19, 45)).map(n => n.id)).toEqual([4003])
    expect(buildFastingNotifications(fast(), new Date(2026, 4, 11, 13)).map(n => n.id)).toEqual([4002, 4003])
  })

  it('stays quiet without the switch, a session, or an eating window', () => {
    expect(buildFastingNotifications(fast({ fasting: { ...fast().fasting, reminder: false } }), now)).toEqual([])
    expect(buildFastingNotifications(fast({ fasting: { ...fast().fasting, startTime: null } }), now)).toEqual([])
    expect(buildFastingNotifications(fast({ fasting: { ...fast().fasting, protocol: '5_2' } }), now).map(n => n.id)).toEqual([4001, 4000])
  })

})

describe('Android workout notification actions', () => {
  it('moves an early workout reminder beyond quiet hours on the same day', () => {
    const now = new Date(2026, 5, 1, 5, 0)
    const [item] = buildReminderNotifications(state({
      week: { 1: 'push' },
      reminder: { on: true, time: '06:00' },
      androidPush: { quiet: true, from: '22:00', to: '07:00' },
    }), now, true)
    expect(item.schedule.at.getHours()).toBe(7)
    expect(item.extra.workoutDate).toBe(iso(now))
    expect(item.actionTypeId).toBe('biopad-workout')
  })
})
