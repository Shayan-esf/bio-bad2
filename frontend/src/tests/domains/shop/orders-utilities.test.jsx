// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import InvoiceSheet from '@domains/shop/components/InvoiceSheet.jsx'

describe('Order Post-Purchase Utilities & InvoiceSheet', () => {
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

  it('renders official invoice details and print button', () => {
    const mockOrder = {
      id: 'ord_99',
      number: 'BP-1029',
      createdAt: '2026-11-19T10:00:00Z',
      seller: { name: 'فروشگاه مرکزی بیوپاد', type: 'platform' },
      shipping: {
        fullName: 'سارا کاظمی',
        phone: '09129876543',
        province: 'تهران',
        city: 'تهران',
        address: 'میدان ونک خیابان ملاصدرا پلاک ۵'
      },
      items: [
        { title: 'پروتئین ایزوله', qty: 2, price: 1800000, variant: 'طعم وانیل' }
      ],
      shippingCost: 50000,
      total: 3650000,
      payment: { status: 'paid', method: 'online' }
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <InvoiceSheet order={mockOrder} onClose={() => {}} />
        </MemoryRouter>
      )
    })

    expect(container.textContent).toContain('فاکتور فروش کالا و خدمات')
    expect(container.textContent).toContain('BP-1029')
    expect(container.textContent).toContain('سارا کاظمی')
    expect(container.textContent).toContain('پروتئین ایزوله')
    expect(container.textContent).toContain('چاپ فاکتور')
  })
})
