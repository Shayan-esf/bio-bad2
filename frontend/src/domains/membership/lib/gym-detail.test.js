/* The editor's numbers reach the API through this pair, and the server treats `undefined` as
   "keep what is stored". So the two things that must not break are a real zero and an empty
   list: "توافقی" city, 0 attendance and a gym with no published sessions are all storable, and
   a field the admin left untouched must not overwrite the stored one. */
import { describe, expect, it } from 'vitest'
import { DEFAULT_SESSIONS, detailFromGym, detailPayload } from './gym-detail.js'

describe('detailFromGym → detailPayload round trip', () => {
  it('keeps a stored zero as a zero, not as an empty field', () => {
    const gym = { membershipFeeMonthly: 0, vipPackagePrice: 0, currentAttendance: 0, coachCount: 0, rating: 0, activeClassesCount: 0 }
    const p = detailPayload(detailFromGym(gym))
    expect(p.membershipFeeMonthly).toBe(0)
    expect(p.vipPackagePrice).toBe(0)
    expect(p.currentAttendance).toBe(0)
    expect(p.coachCount).toBe(0)
    expect(p.rating).toBe(0)
    expect(p.activeClassesCount).toBe(0)
  })

  it('sends undefined for a field the admin cleared, so the server keeps its value', () => {
    const p = detailPayload(detailFromGym({}))
    expect(p.membershipFeeMonthly).toBeUndefined()
    expect(p.rating).toBeUndefined()
    expect(p.currentAttendance).toBeUndefined()
  })

  it('carries the stored text fields back untouched', () => {
    const gym = {
      membershipFeeMonthly: 1800000, rating: 4.5, currentAttendance: 12, coachCount: 3, activeClassesCount: 7,
      hoursNote: 'تعطیل', privateBooking: true, coaches: ['مربی الف', 'مربی ب'],
      sessions: [{ id: 'men', title: 'سانس آقایان', time: '۱۴:۰۰ - ۲۳:۰۰', days: [3, 1, 1] }],
    }
    const p = detailPayload(detailFromGym(gym))
    expect(p.membershipFeeMonthly).toBe(1800000)
    expect(p.rating).toBe(4.5)
    expect(p.coaches).toEqual(['مربی الف', 'مربی ب'])
    expect(p.sessions[0].days).toEqual([1, 3])
    expect(p.hoursNote).toBe('تعطیل')
    expect(p.privateBooking).toBe(true)
  })

  it('empties sessions and coaches when the admin removes every row', () => {
    const fromStored = detailPayload({ ...detailFromGym({ sessions: [{ title: 'x', time: 'y' }], coaches: ['a'] }), sessions: [], coaches: '' })
    expect(fromStored.sessions).toEqual([])
    expect(fromStored.coaches).toEqual([])
  })

  it('starts a new gym on the two sessions the server seeds', () => {
    expect(detailFromGym(undefined).sessions.map(s => s.id)).toEqual(['men', 'women'])
    expect(detailPayload(detailFromGym({})).sessions.map(s => s.id)).toEqual(['men', 'women'])
    expect(DEFAULT_SESSIONS.every(s => s.days.length === 0)).toBe(true)
  })

  it('drops rows with neither a title nor a time, and caps what is sent', () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({ title: `s${i}`, time: '۱۰:۰۰' }))
    rows.push({ title: '', time: '' })
    const p = detailPayload({ sessions: rows, coaches: Array.from({ length: 40 }, (_, i) => `c${i}`).join('\n') })
    expect(p.sessions).toHaveLength(12)
    expect(p.coaches).toHaveLength(20)
  })
})
