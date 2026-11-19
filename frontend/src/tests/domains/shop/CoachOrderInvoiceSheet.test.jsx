// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it } from 'vitest'
import CoachOrderInvoiceSheet from '@domains/shop/components/CoachOrderInvoiceSheet.jsx'

describe('CoachOrderInvoiceSheet', () => {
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

  it('renders invoice details and Iran Post shipping label', async () => {
    const order = {
      id: 'ord_123',
      number: 1005,
      createdAt: '2026-11-19T10:00:00Z',
      status: 'confirmed',
      seller: { name: 'فروشگاه مربی برتر' },
      items: [
        { title: 'پروتئین وی', price: 3000000, qty: 1 }
      ],
      shipping: {
        fullName: 'سهراب مرادی',
        phone: '09123334455',
        province: 'تهران',
        city: 'تهران',
        address: 'خیابان شریعتی، کوچه بهار، پلاک ۵',
        postalCode: '1234567890'
      },
      shippingCost: 35000,
      total: 3035000,
      trackingCode: 'TRK-9988'
    }

    const senderSettings = {
      senderName: 'مربی برتر',
      senderPhone: '09121112233',
      senderAddress: 'تهران، زعفرانیه',
      senderPostalCode: '1987654321'
    }

    await act(async () => {
      root.render(
        <CoachOrderInvoiceSheet
          order={order}
          senderSettings={senderSettings}
          onClose={() => {}}
        />
      )
    })

    expect(container.textContent).toContain('فاکتور و برچسب پستی')
    expect(container.textContent).toContain('سهراب مرادی')
    expect(container.textContent).toContain('پروتئین وی')
    expect(container.textContent).toContain('برچسب پستی مرسوله')
    expect(container.textContent).toContain('مربی برتر')
    expect(container.textContent).toContain('1234567890')
  })
})
