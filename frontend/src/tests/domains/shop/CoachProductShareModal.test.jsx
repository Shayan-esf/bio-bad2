// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import CoachProductShareModal from '@domains/shop/components/CoachProductShareModal.jsx'

describe('CoachProductShareModal', () => {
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

  it('renders product details and marketing share links', async () => {
    const product = {
      id: 'prod_whey_1',
      title: 'پروتئین وی گلد استاندارد',
      price: 3800000,
      image: 'https://example.com/whey.jpg'
    }

    await act(async () => {
      root.render(
        <CoachProductShareModal
          product={product}
          coachId="coach_123"
          onClose={() => {}}
        />
      )
    })

    expect(container.textContent).toContain('پروتئین وی گلد استاندارد')
    expect(container.textContent).toContain('اشتراک و بازاریابی کالا')
    expect(container.textContent).toContain('کپی لینک')
    expect(container.textContent).toContain('تلگرام')
    expect(container.textContent).toContain('متن آماده استوری و کانال')
  })
})
