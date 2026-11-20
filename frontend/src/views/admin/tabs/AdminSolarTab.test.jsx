// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { api } from '@shared/api/api.js'
import AdminSolarTab from './AdminSolarTab.jsx'

const mockToast = vi.fn()
vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: mockToast }),
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(async () => ({ ok: true })),
}))

const shift = days => {
  const d = new Date(todayISO() + 'T12:00:00')
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const COACHES = [
  { id: 'c1', name: 'استاد امینی', specialty: 'بدنسازی', solarEnabled: true },
  { id: 'c2', name: 'مربی دوم', specialty: 'فیتنس', solarEnabled: false },
]

let host, root

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await setLang('fa')
  mockToast.mockClear()
  api.mockReset()
  api.mockImplementation(async (url, opts) => {
    if (url === '/api/admin/coaches') return { coaches: COACHES }
    if (url.startsWith('/api/coach/solar-overview')) {
      return {
        ok: true,
        trainees: [
          {
            id: 't1',
            name: 'سهراب مرادی',
            solar: {
              packageId: 'steady',
              visits: [{ id: 'v1', d: shift(-1), minutes: 12, uv: 5, spf: 30, areas: ['body'] }],
            },
            program: { packageId: 'pro' },
          },
        ],
      }
    }
    if (url === '/api/admin/coaches/toggle-solar') return { ok: true, coach: COACHES[0] }
    return { ok: true }
  })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const buttonWith = text =>
  Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes(text))

describe('AdminSolarTab', () => {
  it('lists coaches with their solar service state', async () => {
    await act(async () => {
      root.render(<AdminSolarTab />)
    })
    expect(host.textContent).toContain('مدیریت سولار و لوسیون')
    expect(host.textContent).toContain('استاد امینی')
    expect(host.textContent).toContain('سرویس سولار فعال')
    expect(host.textContent).toContain('سرویس سولار غیرفعال')
  })

  it('drills into a coach desk and shows trainee remaining sessions', async () => {
    await act(async () => {
      root.render(<AdminSolarTab />)
    })
    await act(async () => {
      buttonWith('مشاهده میز').click()
    })
    expect(api).toHaveBeenCalledWith('/api/coach/solar-overview?coachId=c1')
    expect(host.textContent).toContain('سهراب مرادی')
    expect(host.textContent).toContain('جلسه باقی')
  })

  it('toggles the solar service through the admin endpoint', async () => {
    await act(async () => {
      root.render(<AdminSolarTab />)
    })
    await act(async () => {
      buttonWith('غیرفعال‌سازی').click()
    })
    expect(api).toHaveBeenCalledWith(
      '/api/admin/coaches/toggle-solar',
      expect.objectContaining({ method: 'POST' })
    )
  })
})