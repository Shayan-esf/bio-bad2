// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import TodaySolarSection from '../../../domains/today/features/solar/TodaySolarSection.jsx'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

const mockToast = vi.fn()
vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: mockToast }),
}))

let host, root, originalS

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await setLang('fa')
  originalS = useStore.getState().S
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mockToast.mockClear()
  mockNavigate.mockClear()
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
  useStore.setState({ S: originalS })
})

const activeSolar = (patch = {}) => ({
  addons: { solar_lotion: 'active' },
  solar: { packageId: 'steady', visits: [], ...patch },
})

describe('TodaySolarSection', () => {
  it('renders the solar card only while the add-on is active', async () => {
    await act(async () => {
      useStore.setState({ S: { addons: { solar_lotion: 'removed' } } })
      root.render(<TodaySolarSection />)
    })
    expect(host.textContent).toBe('')

    await act(async () => {
      useStore.setState({ S: activeSolar() })
    })
    expect(host.textContent).toContain('ثبت جلسه')
    expect(host.textContent).toContain('مدیریت جلسات')
  })

  it('logs a session from the Today card through the shared log sheet', async () => {
    useStore.setState({ S: activeSolar() })

    await act(async () => {
      root.render(<TodaySolarSection />)
    })

    const openButton = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('ثبت جلسه')
    )
    await act(async () => {
      openButton.click()
    })

    const dialog = host.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()

    const confirm = Array.from(dialog.querySelectorAll('button')).find(button =>
      button.textContent.trim() === 'ثبت جلسه'
    )
    await act(async () => {
      confirm.click()
    })

    const visits = useStore.getState().S.solar.visits
    expect(visits).toHaveLength(1)
    expect(visits[0]).toMatchObject({ d: todayISO(), minutes: 12, uv: 5, spf: 30 })
    expect(host.querySelector('[role="dialog"]')).toBeNull()
  })

  it('turns the reminder on from the card', async () => {
    useStore.setState({ S: activeSolar() })

    await act(async () => {
      root.render(<TodaySolarSection />)
    })

    const pill = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('یادآور خاموش')
    )
    expect(pill).toBeDefined()

    await act(async () => {
      pill.click()
    })

    expect(useStore.getState().S.solar.reminder).toEqual({ on: true, time: '18:00' })
    expect(mockToast).toHaveBeenCalled()
  })

  it('opens the full solar page from the manage button', async () => {
    useStore.setState({ S: activeSolar() })

    await act(async () => {
      root.render(<TodaySolarSection />)
    })

    const manage = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('مدیریت جلسات')
    )
    await act(async () => {
      manage.click()
    })

    expect(mockNavigate).toHaveBeenCalledWith('/solar')
  })
})
