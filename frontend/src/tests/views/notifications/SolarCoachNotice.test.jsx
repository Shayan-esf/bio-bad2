// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'
import NotificationsView from '../../../views/notifications/NotificationsView.jsx'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: vi.fn(), openSheet: vi.fn() }),
}))

vi.mock('@domains/today/index.js', () => ({
  detectTodayEvents: () => [],
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(async url => {
    if (url === '/api/checkins') {
      return {
        ok: true,
        checkins: [],
        solarProgram: {
          sessionsPerWeek: 2,
          minutesPerSession: 12,
          lotionSpf: 30,
          coachName: 'استاد رضایی',
        },
      }
    }
    if (url === '/api/changelog') return { ok: true }
    return {}
  }),
}))

let host, root, originalS

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await setLang('fa')
  originalS = useStore.getState().S
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mockNavigate.mockClear()
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
  useStore.setState({ S: originalS })
})

describe('solar coach programme notification', () => {
  it('surfaces the coach programme while the solar add-on is inactive', async () => {
    useStore.setState({ S: { addons: {} } })

    await act(async () => {
      root.render(<NotificationsView />)
    })

    expect(host.textContent).toContain('برنامه سولار و لوسیون مربی')
    expect(host.textContent).toContain('استاد رضایی')
    expect(host.textContent).toContain('۲ جلسه در هفته')
    expect(host.textContent).toContain('فعال‌سازی سولار و لوسیون')

    const actionButton = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('فعال‌سازی سولار و لوسیون')
    )
    expect(actionButton).toBeDefined()

    await act(async () => {
      actionButton.click()
    })
    expect(mockNavigate).toHaveBeenCalledWith('/addons/solar_lotion')
  })

  it('drops the notification once the add-on is active', async () => {
    useStore.setState({ S: { addons: { solar_lotion: 'active' } } })

    await act(async () => {
      root.render(<NotificationsView />)
    })

    expect(host.textContent).not.toContain('برنامه سولار و لوسیون مربی')
  })
})
