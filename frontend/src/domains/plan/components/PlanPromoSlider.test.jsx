// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import PlanPromoSlider from './PlanPromoSlider.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn().mockResolvedValue({
    banners: {
      enabled: true,
      autoPlay: false,
      slides: [
        {
          id: 'test_coach',
          active: true,
          tag: 'مربیان برتر',
          badge: 'اختصاصی',
          title: 'برنامه اختصاصی مربی',
          subtitle: 'توضیحات تست مربیگری',
          ctaText: 'مشاهده مربیان',
          ctaAction: 'route',
          ctaTarget: '/coaches',
          icon: 'dumbbell',
          grad: 'indigo',
        },
        {
          id: 'test_challenge',
          active: true,
          tag: 'چالش ویژه',
          badge: '۳۰ روزه',
          title: 'چالش ورزشی',
          subtitle: 'توضیحات تست چالش',
          ctaText: 'ورود به چالش',
          ctaAction: 'route',
          ctaTarget: '/thirty-day-challenges',
          icon: 'trophy',
          grad: 'amber',
        },
      ]
    }
  })
}))

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

describe('PlanPromoSlider', () => {
  it('renders active promo slide content and buttons', async () => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <PlanPromoSlider />
        </MemoryRouter>
      )
    })

    expect(host.textContent).toContain('مربی')
    expect(host.querySelector('section')).not.toBeNull()
    expect(host.querySelector('[aria-label="پیشنهادات و برنامه‌های ویژه"]')).not.toBeNull()
  })
})
