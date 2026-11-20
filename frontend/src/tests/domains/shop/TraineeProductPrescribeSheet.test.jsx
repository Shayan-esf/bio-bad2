// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import TraineeProductPrescribeSheet from '@domains/shop/components/TraineeProductPrescribeSheet.jsx'
import * as shopApi from '@domains/shop/lib/shop-api.js'

vi.mock('@domains/shop/lib/shop-api.js', () => ({
  fetchShopProducts: vi.fn(),
  fetchCoachShopProducts: vi.fn(),
  createProductPrescription: vi.fn()
}))

describe('TraineeProductPrescribeSheet', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    vi.clearAllMocks()

    shopApi.fetchCoachShopProducts.mockResolvedValue({
      products: [
        {
          id: 'prod_coach_creatine',
          title: 'کراتین مونوهیدرات ۵۰۰ گرمی',
          price: 950000,
          bestOffer: { id: 'off_cr_1', price: 950000 }
        }
      ]
    })

    shopApi.fetchShopProducts.mockResolvedValue([
      {
        id: 'prod_platform_whey',
        title: 'پروتئین وی ایزوله بیوپاد',
        price: 3200000,
        bestOffer: { id: 'off_wh_1', price: 3200000 }
      }
    ])
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders products and allows prescribing to trainee', async () => {
    await act(async () => {
      root.render(
        <TraineeProductPrescribeSheet
          traineeId="tr_1"
          traineeName="سهراب"
          coachId="coach_1"
          onClose={() => {}}
        />
      )
    })

    expect(container.textContent).toContain('تجویز مکمل و کالا')
    expect(container.textContent).toContain('سهراب')
    expect(container.textContent).toContain('کراتین مونوهیدرات ۵۰۰ گرمی')
  })
})
