// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminPlanBannersTab from './AdminPlanBannersTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn().mockImplementation(url => {
    if (url === '/api/admin/plan-banners') {
      return Promise.resolve({
        ok: true,
        banners: {
          enabled: true,
          autoPlay: true,
          interval: 6500,
          slides: [
            {
              id: 'slide_1',
              title: 'مربیان برتر',
              subtitle: 'برنامه اختصاصی مربی',
              ctaText: 'مشاهده مربیان',
              ctaAction: 'route',
              ctaTarget: '/coaches',
              icon: 'dumbbell',
              grad: 'indigo',
              active: true,
            }
          ]
        }
      })
    }
    return Promise.resolve({ ok: true })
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

describe('AdminPlanBannersTab', () => {
  it('renders management header and slides controls', async () => {
    await act(async () => {
      root.render(<AdminPlanBannersTab />)
    })

    expect(host.textContent).toContain('مدیریت بنرهای اسلایدی صفحه برنامه')
    expect(host.textContent).toContain('تنظیمات عمومی اسلایدر')
    expect(host.textContent).toContain('مربیان برتر')
    expect(host.textContent).toContain('افزودن اسلاید جدید')
  })
})
