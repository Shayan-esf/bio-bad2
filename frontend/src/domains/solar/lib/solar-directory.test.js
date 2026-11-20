import { describe, expect, it, vi, beforeEach } from 'vitest'
import { api } from '@shared/api/api.js'
import {
  solarCoachOf,
  solarRequestPackage,
  solarRequestStatus,
  submitSolarRequest,
} from './solar-directory.js'
import { solarPackageProgress } from './solar-model.js'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn() }))

beforeEach(() => {
  api.mockReset()
})

describe('the solar directory model', () => {
  it('reads the package and price a request was sent with', () => {
    const pkg = solarRequestPackage({
      id: 'r1',
      packageId: 'steady',
      price: 610000,
      packageTitle: 'پکیج ۸ جلسه',
    })
    expect(pkg.label).toBe('پکیج ۸ جلسه')
    expect(pkg.priceToman).toBe(610000)
    expect(pkg.requestId).toBe('r1')
  })

  it('treats the catalogue price as the fallback for a blank request price', () => {
    const pkg = solarRequestPackage({ id: 'r2', packageId: 'pro', price: 0 })
    expect(pkg.priceToman).toBe(940000)
  })

  it('only lets an approved request name the solar coach', () => {
    expect(solarCoachOf({ request: { status: 'pending', coachName: 'مرکز' } })).toBeNull()
    expect(solarCoachOf({ request: { status: 'approved', coachName: 'مرکز', coachId: 'c1' } })).toMatchObject({
      name: 'مرکز',
      id: 'c1',
      source: 'request',
    })
    expect(solarCoachOf({ program: { coachName: 'مربی', coachId: 'u1', packageId: 'steady' } })).toMatchObject({
      name: 'مربی',
      source: 'program',
    })
  })

  it('maps request statuses to the three banner states', () => {
    expect(solarRequestStatus(null)).toBe('none')
    expect(solarRequestStatus({ status: 'pending' })).toBe('pending')
    expect(solarRequestStatus({ status: 'approved' })).toBe('approved')
    expect(solarRequestStatus({ status: 'rejected' })).toBe('rejected')
    expect(solarRequestStatus({ status: 'canceled' })).toBe('none')
  })

  it('counts this month’s visits against a package without adopting it', () => {
    const progress = solarPackageProgress(
      { solar: { visits: [{ d: '2026-11-19' }, { d: '2026-11-03' }, { d: '2026-10-31' }] } },
      { sessions: 8 },
      '2026-11-19'
    )
    expect(progress).toMatchObject({ used: 2, sessions: 8, remaining: 6, percent: 25 })
  })

  it('posts a solar package request with its service type and package', async () => {
    api.mockResolvedValue({ ok: true, request: { id: 'r1' } })
    await submitSolarRequest({
      coach: { id: 'c1', name: 'مرکز آفتاب' },
      pkg: { id: 'steady', label: 'پکیج ۸ جلسه', priceToman: 690000 },
      profile: { fullName: 'سارا', phone: '09120000000' },
      note: 'پوست روشن',
    })

    expect(api).toHaveBeenCalledTimes(1)
    const [path, init] = api.mock.calls[0]
    expect(path).toBe('/api/coaches/request')
    const body = JSON.parse(init.body)
    expect(body).toMatchObject({
      serviceType: 'solar',
      coachId: 'c1',
      packageId: 'steady',
      packageTitle: 'پکیج ۸ جلسه',
      price: 690000,
      userName: 'سارا',
      userPhone: '09120000000',
      note: 'پوست روشن',
    })
  })
})
