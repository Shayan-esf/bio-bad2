// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import SolarDirectoryView from '../../../views/solar/SolarDirectoryView.jsx'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(),
}))

let host, root

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await setLang('fa')
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mockNavigate.mockClear()
  api.mockReset()
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
})

describe('SolarDirectoryView', () => {
  it('lists the admin-approved solar coaches and opens one', async () => {
    api.mockResolvedValue({
      coaches: [
        {
          id: 'c1',
          name: 'مرکز آفتاب',
          specialty: 'سولاریوم و مراقبت پوست',
          location: 'تهران',
          solarEnabled: true,
          solarPublic: true,
        },
      ],
    })

    await act(async () => {
      root.render(<SolarDirectoryView />)
    })

    expect(api).toHaveBeenCalledWith('/api/coaches?solar=1')
    expect(host.textContent).toContain('سولارهای تحت پوشش')
    expect(host.textContent).toContain('مرکز آفتاب')
    expect(host.textContent).toContain('مشاهده پروفایل سولار')

    const card = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('مرکز آفتاب')
    )
    expect(card).toBeDefined()

    await act(async () => {
      card.click()
    })

    expect(mockNavigate).toHaveBeenCalledWith('/solar/services/c1')
  })

  it('explains when the admin has published no solar centre yet', async () => {
    api.mockResolvedValue({ coaches: [] })

    await act(async () => {
      root.render(<SolarDirectoryView />)
    })

    expect(host.textContent).toContain('هنوز مرکزی برای نمایش تایید نشده')
  })
})
