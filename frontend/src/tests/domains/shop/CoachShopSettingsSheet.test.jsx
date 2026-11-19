// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import CoachShopSettingsSheet from '@domains/shop/components/CoachShopSettingsSheet.jsx'
import * as shopApi from '@domains/shop/lib/shop-api.js'

vi.mock('@domains/shop/lib/shop-api.js', () => ({
  fetchCoachShopSettings: vi.fn(),
  updateCoachShopSettings: vi.fn(),
  fetchCoachShopCoupons: vi.fn(),
  createCoachShopCoupon: vi.fn(),
  deleteCoachShopCoupon: vi.fn()
}))

describe('CoachShopSettingsSheet', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    vi.clearAllMocks()

    shopApi.fetchCoachShopSettings.mockResolvedValue({
      settings: {
        defaultShippingCost: 35000,
        freeShippingThreshold: 400000,
        gymPickupAvailable: true,
        gymPickupNote: 'هر روز ۱۶ الی ۲۱',
        lowStockThreshold: 4,
        senderName: 'علی مربی',
        senderPhone: '09121112233',
        senderAddress: 'تهران، تجریش',
        senderPostalCode: '1987654321'
      }
    })

    shopApi.fetchCoachShopCoupons.mockResolvedValue([
      {
        id: 'c1',
        code: 'STUDENT20',
        discountType: 'percent',
        discountValue: 20,
        minOrderAmount: 100000,
        traineeOnly: true,
        active: true
      }
    ])
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders settings sheet with shipping inputs and coupon list', async () => {
    await act(async () => {
      root.render(<CoachShopSettingsSheet onClose={() => {}} />)
    })

    expect(container.textContent).toContain('تنظیمات ارسال و فروشگاه')
    expect(container.textContent).toContain('ارسال و انبار')
    expect(container.textContent).toContain('کدهای تخفیف')

    // Switch to coupons tab
    const couponTabBtn = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes('کدهای تخفیف'))
    expect(couponTabBtn).toBeTruthy()
    await act(async () => {
      couponTabBtn.click()
    })

    expect(container.textContent).toContain('STUDENT20')
    expect(container.textContent).toContain('ویژه شاگردان')
  })
})
