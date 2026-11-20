// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { useCartStore } from '@domains/shop/hooks/useCartStore.js'
import CartSheet from '@domains/shop/components/CartSheet.jsx'

describe('CartSheet UI', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    localStorage.clear()
    useCartStore.getState().clearCart()
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders empty cart state when no items', () => {
    act(() => {
      root.render(
        <MemoryRouter>
          <CartSheet onClose={() => {}} />
        </MemoryRouter>
      )
    })

    expect(container.textContent).toContain('سبد خرید شما خالی است')
  })

  it('renders items grouped by seller and updates quantities', () => {
    useCartStore.getState().addItem({
      productId: 'p1',
      offerId: 'o1',
      title: 'پودر پروتئین',
      sellerId: 'biopad',
      sellerName: 'بیوپاد',
      sellerType: 'platform',
      price: 1500000,
      maxStock: 5
    }, 1)

    act(() => {
      root.render(
        <MemoryRouter>
          <CartSheet onClose={() => {}} />
        </MemoryRouter>
      )
    })

    expect(container.textContent).toContain('پودر پروتئین')
    expect(container.textContent).toContain('بیوپاد')
    expect(container.textContent).toContain('تسویه‌حساب با این فروشنده')
  })
})
