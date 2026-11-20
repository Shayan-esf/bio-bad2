// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import CheckoutSheet from '@domains/shop/components/CheckoutSheet.jsx'

vi.mock('@domains/shop/lib/shop-api.js', () => ({
  fetchShopAddress: vi.fn().mockResolvedValue({
    fullName: 'کاربر تستی',
    phone: '09123456789',
    province: 'تهران',
    city: 'تهران',
    address: 'خیابان ولیعصر پلاک ۱۰',
    postalCode: '1234567890'
  }),
  createShopOrder: vi.fn().mockResolvedValue({
    order: { id: 'ord_1', number: '1001', total: 1000000 }
  }),
  validateShopCoupon: vi.fn().mockResolvedValue({
    valid: true,
    code: 'OFF20',
    discountAmount: 200000
  })
}))

describe('CheckoutSheet Enhancements', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders coupon input and payment method options', async () => {
    const product = { id: 'p1', title: 'مکمل وی' }
    const offer = { id: 'o1', price: 1000000, shippingCost: 30000, stock: 5 }

    await act(async () => {
      root.render(
        <MemoryRouter>
          <CheckoutSheet product={product} offer={offer} onClose={() => {}} />
        </MemoryRouter>
      )
    })

    expect(container.textContent).toContain('کد تخفیف')
    expect(container.textContent).toContain('شیوه پرداخت')
    expect(container.textContent).toContain('پرداخت اینترنتی')
    expect(container.textContent).toContain('کارت‌به‌کارت')
  })
})
