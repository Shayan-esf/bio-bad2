import { describe, expect, it, vi, beforeEach } from 'vitest'
import {
  fetchCoachShopCoupons,
  createCoachShopCoupon,
  deleteCoachShopCoupon,
  createProductPrescription,
  fetchTraineePrescriptions,
  dismissTraineePrescription
} from '@domains/shop/lib/shop-api.js'
import { api } from '@shared/api/api.js'

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn()
}))

describe('shop-api coach coupons and prescriptions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetchCoachShopCoupons calls /api/coach/shop/coupons and returns array', async () => {
    api.mockResolvedValueOnce({ ok: true, coupons: [{ code: 'TEST10' }] })
    const coupons = await fetchCoachShopCoupons()
    expect(api).toHaveBeenCalledWith('/api/coach/shop/coupons')
    expect(coupons).toEqual([{ code: 'TEST10' }])
  })

  it('createCoachShopCoupon sends POST to /api/coach/shop/coupons', async () => {
    api.mockResolvedValueOnce({ ok: true, coupon: { code: 'NEW20' } })
    const coupon = await createCoachShopCoupon({ code: 'NEW20', discountValue: 20 })
    expect(api).toHaveBeenCalledWith('/api/coach/shop/coupons', {
      method: 'POST',
      body: JSON.stringify({ code: 'NEW20', discountValue: 20 })
    })
    expect(coupon).toEqual({ code: 'NEW20' })
  })

  it('deleteCoachShopCoupon sends DELETE to /api/coach/shop/coupons/{code}', async () => {
    api.mockResolvedValueOnce({ ok: true, deleted: 'OLD20' })
    const res = await deleteCoachShopCoupon('OLD20')
    expect(api).toHaveBeenCalledWith('/api/coach/shop/coupons/OLD20', { method: 'DELETE' })
    expect(res).toBe('OLD20')
  })

  it('createProductPrescription sends POST to /api/coach/shop/prescriptions', async () => {
    const payload = { traineeId: 'tr_1', items: [{ productId: 'p1' }], note: 'take daily' }
    api.mockResolvedValueOnce({ ok: true, prescription: { id: 'pres_1', ...payload } })
    const res = await createProductPrescription(payload)
    expect(api).toHaveBeenCalledWith('/api/coach/shop/prescriptions', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    expect(res.id).toBe('pres_1')
  })

  it('fetchTraineePrescriptions calls /api/shop/prescriptions/trainee', async () => {
    api.mockResolvedValueOnce({ ok: true, prescriptions: [{ id: 'pres_1' }] })
    const res = await fetchTraineePrescriptions()
    expect(api).toHaveBeenCalledWith('/api/shop/prescriptions/trainee')
    expect(res).toEqual([{ id: 'pres_1' }])
  })

  it('dismissTraineePrescription sends POST to /api/shop/prescriptions/dismiss', async () => {
    api.mockResolvedValueOnce({ ok: true, dismissed: true })
    const res = await dismissTraineePrescription('pres_1')
    expect(api).toHaveBeenCalledWith('/api/shop/prescriptions/dismiss', {
      method: 'POST',
      body: JSON.stringify({ id: 'pres_1' })
    })
    expect(res).toBe(true)
  })
})
