import { describe, it, expect, vi } from 'vitest'
import {
  SOLAR_DEFAULT,
  SOLAR_PACKAGES,
  addSolarPhotoLog,
  logSolarVisit,
  removeSolarPhotoLog,
  removeSolarVisit,
  saveSolarSkinProfile,
  setSolarLotion,
  setSolarPackage,
  setSolarReminder,
  solarCoachNotice,
  solarDemoState,
  solarLotionOf,
  solarMaxSafeMinutes,
  solarNextSession,
  solarNextTiming,
  solarOf,
  solarPackageOf,
  solarPhotoLogsOf,
  solarPostRecoveryStatus,
  solarReminderOf,
  solarSessionReminder,
  solarSkinProgress,
  solarStats,
} from './solar-model.js'

const TODAY = '2026-11-17'

describe('solar model', () => {
  it('falls back to the default package and no visits on an empty state', () => {
    const S = {}
    expect(solarOf(S)).toEqual(SOLAR_DEFAULT)
    expect(solarPackageOf(S).id).toBe('steady')
    const stats = solarStats(S, TODAY)
    expect(stats.weekVisits).toBe(0)
    expect(stats.remaining).toBe(solarPackageOf(S).sessions)
  })

  it('counts weekly and monthly visits and protects based on SPF', () => {
    const S = solarDemoState(TODAY)
    S.solar.visits.push(
      { id: 'old', d: '2026-10-02', minutes: 20, uv: 9, spf: 0, areas: [] },
      { id: 'month', d: '2026-11-05', minutes: 10, uv: 4, spf: 15, areas: [] },
      { id: 'bare', d: '2026-11-10', minutes: 6, uv: 8, spf: 0, areas: [] }
    )
    const stats = solarStats(S, TODAY)
    expect(stats.weekVisits).toBe(2)
    expect(stats.monthVisits).toBe(4)
    expect(stats.weekMinutes).toBe(27)
    expect(stats.protectedPct).toBe(75)
    expect(stats.streakWeeks).toBeGreaterThanOrEqual(2)
    expect(stats.usedInPackage).toBe(4)
    expect(stats.remaining).toBe(solarPackageOf(S).sessions - 4)
  })

  it('logs a visit at the top of the history and reports it', () => {
    const S = {}
    const update = fn => fn(S)
    const toast = vi.fn()
    logSolarVisit(update, { minutes: 8, uv: 3, spf: 30, areas: ['صورت'], d: TODAY }, { toast })
    expect(S.solar.visits).toHaveLength(1)
    expect(S.solar.visits[0]).toMatchObject({ minutes: 8, uv: 3, spf: 30, d: TODAY })
    expect(toast).toHaveBeenCalledTimes(1)
  })

  it('switches the package without dropping visits', () => {
    const S = solarDemoState(TODAY)
    const update = fn => fn(S)
    expect(setSolarPackage(update, 'pro', { toast: vi.fn() })).toBe(true)
    expect(S.solar.packageId).toBe('pro')
    expect(S.solar.visits).toHaveLength(2)
    expect(setSolarPackage(update, 'missing', {})).toBe(false)
    expect(SOLAR_PACKAGES.map(p => p.id)).toEqual(['starter', 'steady', 'pro'])
  })

  it('tracks skin improvement from the first rated session to the latest', () => {
    const S = {
      solar: {
        packageId: 'steady',
        visits: [
          { id: 'c', d: TODAY, minutes: 10, skin: 5 },
          { id: 'unrated', d: '2026-11-14', minutes: 10, skin: 0 },
          { id: 'b', d: '2026-11-12', minutes: 10, skin: 3 },
          { id: 'a', d: '2026-11-10', minutes: 10, skin: 2 },
        ],
      },
    }
    const skin = solarSkinProgress(S)
    expect(skin.hasData).toBe(true)
    expect(skin.sessions).toBe(3)
    expect(skin.first.d).toBe('2026-11-10')
    expect(skin.latest.d).toBe(TODAY)
    expect(skin.delta).toBe(3)
    expect(skin.improved).toBe(true)
    expect(skin.first.tone.labelFa).toBe('متوسط')
    expect(skin.latest.tone.labelFa).toBe('درخشان')
    expect(solarSkinProgress({ solar: { visits: [{ id: 'x', d: TODAY, skin: 0 }] } }).hasData).toBe(false)
  })

  it('reads the weekly quota as due, done or completed', () => {
    expect(solarNextSession({}, TODAY)).toMatchObject({ status: 'due', weekVisits: 0, perWeek: 2, remaining: 2 })
    const done = { solar: { packageId: 'steady', visits: [{ id: 'v', d: TODAY }] } }
    expect(solarNextSession(done, TODAY).status).toBe('done')
    const full = { solar: { packageId: 'starter', visits: [{ id: 'a', d: '2026-11-16' }, { id: 'b', d: '2026-11-15' }] } }
    expect(solarNextSession(full, TODAY)).toMatchObject({ status: 'weekDone', remaining: 0 })
  })

  it('raises one solar reminder only for an active add-on, after the chosen hour, with a session due', () => {
    const S = {
      addons: { solar_lotion: 'active' },
      solar: { packageId: 'steady', visits: [], reminder: { on: true, time: '18:00' } },
    }
    const event = solarSessionReminder(S, { today: TODAY, currentHour: 18, active: true })
    expect(event).toMatchObject({ id: 'solar_session_reminder', route: '/solar', icon: 'sun' })
    expect(event.descFa).toContain('۰ از ۲')
    expect(event.descEn).toContain('0 of 2')
    expect(solarSessionReminder(S, { today: TODAY, currentHour: 17, active: true })).toBeNull()
    expect(solarSessionReminder(S, { today: TODAY, currentHour: 20, active: false })).toBeNull()
    expect(solarSessionReminder({ ...S, solar: { ...S.solar, reminder: { on: false, time: '18:00' } } }, { currentHour: 20, active: true })).toBeNull()
    expect(
      solarSessionReminder({ solar: { packageId: 'steady', visits: [{ id: 'v', d: TODAY }], reminder: { on: true, time: '18:00' } } }, { today: TODAY, currentHour: 20, active: true })
    ).toBeNull()
  })

  it('removes a session and persists the reminder switch', () => {
    const S = solarDemoState(TODAY)
    const update = fn => fn(S)
    const toast = vi.fn()
    expect(removeSolarVisit(update, 'demo1', { toast })).toBe(true)
    expect(S.solar.visits.map(v => v.id)).toEqual(['demo2'])
    expect(removeSolarVisit(update, 'missing', { toast })).toBe(false)
    expect(toast).toHaveBeenCalledTimes(1)

    expect(setSolarReminder(update, { on: true, time: '19:30' }, { toast })).toEqual({ on: true, time: '19:30' })
    expect(solarReminderOf(S)).toEqual({ on: true, time: '19:30' })
    expect(setSolarReminder(update, { time: 'nope' }, { toast })).toEqual({ on: true, time: '19:30' })
    expect(setSolarReminder(update, { on: false }, { toast })).toEqual({ on: false, time: '19:30' })
  })

  it('persists reminder leadTime and intervalDays and preserves them on toggle', () => {
    let S = { solar: { visits: [] } }
    const update = (fn) => fn(S)
    const toast = vi.fn()

    const res = setSolarReminder(update, { on: true, time: '14:00', leadTime: 45, intervalDays: 3 }, { toast })
    expect(res).toEqual({ on: true, time: '14:00', leadTime: 45, intervalDays: 3 })
    expect(solarReminderOf(S)).toEqual({ on: true, time: '14:00', leadTime: 45, intervalDays: 3 })

    // Toggling on/off preserves leadTime and intervalDays
    const toggled = setSolarReminder(update, { on: false }, { toast })
    expect(toggled).toEqual({ on: false, time: '14:00', leadTime: 45, intervalDays: 3 })
    expect(solarReminderOf(S)).toEqual({ on: false, time: '14:00', leadTime: 45, intervalDays: 3 })
  })

  it('only surfaces the coach programme while the add-on is inactive', () => {
    const program = { sessionsPerWeek: 2, minutesPerSession: 12, lotionSpf: 30, coachName: 'امینی' }
    const notice = solarCoachNotice(program, { active: false, isFa: true })
    expect(notice).not.toBeNull()
    expect(notice.route).toBe('/addons/solar_lotion')
    expect(notice.descFa).toContain('۲ جلسه در هفته')
    expect(notice.descFa).toContain('SPF ۳۰')
    expect(solarCoachNotice(program, { active: true, isFa: true })).toBeNull()
    expect(solarCoachNotice(null, { active: false })).toBeNull()
  })

  it('calculates the next solar timing based on appointments or the 48-hour rest rule', () => {
    const appointment = {
      id: 'apt1',
      date: '2026-11-20',
      startTime: '17:30',
      deviceName: 'دستگاه ایستاده ۱',
    }
    const withApt = solarNextTiming({}, TODAY, appointment)
    expect(withApt.hasAppointment).toBe(true)
    expect(withApt.appointment).toEqual(appointment)
    expect(withApt.timingLabelFa).toContain('۱۷:۳۰')
    expect(withApt.timingLabelFa).toContain('دستگاه ایستاده ۱')

    const visitedToday = { solar: { visits: [{ id: 'v1', d: TODAY }] } }
    const timingToday = solarNextTiming(visitedToday, TODAY)
    expect(timingToday.hasAppointment).toBe(false)
    expect(timingToday.canLogToday).toBe(false)
    expect(timingToday.earliestDate).toBe('2026-11-19')
    expect(timingToday.timingLabelFa).toContain('استراحت ۴۸ ساعته')

    const visitedYesterday = { solar: { visits: [{ id: 'v2', d: '2026-11-16' }] } }
    const timingYesterday = solarNextTiming(visitedYesterday, TODAY)
    expect(timingYesterday.canLogToday).toBe(false)
    expect(timingYesterday.earliestDate).toBe('2026-11-18')
    expect(timingYesterday.timingLabelFa).toContain('فردا')

    const visitedOld = { solar: { visits: [{ id: 'v3', d: '2026-11-14' }] } }
    const timingOld = solarNextTiming(visitedOld, TODAY)
    expect(timingOld.canLogToday).toBe(true)
    expect(timingOld.earliestDate).toBe(TODAY)
    expect(timingOld.timingLabelFa).toContain('آماده')
  })

  it('calculates safe max minutes based on Fitzpatrick skin type and photosensitive medicine guard', () => {
    // Photosensitive meds prevent solarium
    const medGuard = solarMaxSafeMinutes({ fitzpatrickType: 3, hasPhotosensitiveMed: true })
    expect(medGuard.safe).toBe(false)
    expect(medGuard.maxMinutes).toBe(0)
    expect(medGuard.warningFa).toContain('منع')

    // Type 1: very sensitive, max 6 min
    const type1 = solarMaxSafeMinutes({ fitzpatrickType: 1, hasPhotosensitiveMed: false })
    expect(type1.safe).toBe(true)
    expect(type1.maxMinutes).toBe(6)

    // Type 4: olive skin, max 15 min
    const type4 = solarMaxSafeMinutes({ fitzpatrickType: 4, hasPhotosensitiveMed: false })
    expect(type4.maxMinutes).toBe(15)

    // Persist skin profile
    let S = {}
    const update = fn => fn(S)
    const toast = vi.fn()
    saveSolarSkinProfile(update, { fitzpatrickType: 3, hasPhotosensitiveMed: false }, { toast })
    expect(S.solar.skinProfile.fitzpatrickType).toBe(3)
    expect(toast).toHaveBeenCalled()
  })

  it('tracks post-tan recovery timer and care reminders', () => {
    const recovery = solarPostRecoveryStatus({
      sessionDate: TODAY,
      sessionTime: '15:00',
      nowISO: `${TODAY}T16:30:00`,
      showerDelayHours: 3,
    })
    expect(recovery.showerReady).toBe(false)
    expect(recovery.remainingMinutes).toBe(90)
    expect(recovery.waterReminderFa).toContain('۵۰۰')
    expect(recovery.lotionReminderFa).toContain('آبرسان')

    // After 3 hours
    const completedRecovery = solarPostRecoveryStatus({
      sessionDate: TODAY,
      sessionTime: '12:00',
      nowISO: `${TODAY}T16:30:00`,
      showerDelayHours: 3,
    })
    expect(completedRecovery.showerReady).toBe(true)
    expect(completedRecovery.remainingMinutes).toBe(0)
  })

  it('manages lotion tracking and photo progress logs', () => {
    let S = {}
    const update = fn => fn(S)
    const toast = vi.fn()

    // Lotion tracker
    setSolarLotion(update, { type: 'bronzer', format: 'sachets', total: 10, remaining: 10, name: 'Dark Caramel' }, { toast })
    expect(solarLotionOf(S)).toMatchObject({ type: 'bronzer', remaining: 10, format: 'sachets' })

    // Logging a visit decrements 1 sachet
    logSolarVisit(update, { minutes: 10, uv: 5, spf: 15, areas: ['body'], d: TODAY }, { toast })
    expect(solarLotionOf(S).remaining).toBe(9)

    // Photo progress log
    addSolarPhotoLog(update, { d: TODAY, photoUrl: 'data:image/png;base64,abc', toneRating: 4, note: 'جلسه دوم' }, { toast })
    const photos = solarPhotoLogsOf(S)
    expect(photos).toHaveLength(1)
    expect(photos[0].toneRating).toBe(4)

    // Remove photo
    removeSolarPhotoLog(update, photos[0].id, { toast })
    expect(solarPhotoLogsOf(S)).toHaveLength(0)
  })
})
