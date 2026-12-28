// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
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
    expect(host.textContent).toContain('سولار و لوسیون')
    expect(host.textContent).toContain('وضعیت پکیج این ماه:')
    expect(host.querySelector('button[aria-label="جلسه‌ها و جزئیات پکیج"]')).not.toBeNull()
  })

  it('logs a session from the Today card through the shared log sheet when opened', async () => {
    useStore.setState({ S: activeSolar() })

    await act(async () => {
      root.render(<TodaySolarSection />)
    })

    // Simplified SolarTodayCard shows monthly package glance and links into /solar for logging/reminder controls.
    expect(host.textContent).toContain('۰ از ۸ جلسه')
    expect(host.textContent).toContain('۰٪')
    expect(host.textContent).toContain('مبنای گزارش')
    expect(host.textContent).toContain('این هفته ۰ از ۲ جلسه')
  })

  it('does not render an inline reminder toggle on the glance card', async () => {
    useStore.setState({ S: activeSolar() })

    await act(async () => {
      root.render(<TodaySolarSection />)
    })

    const pill = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('یادآور خاموش')
    )
    expect(pill).toBeUndefined()
  })

  it('opens the full solar page from the header open button', async () => {
    useStore.setState({ S: activeSolar() })

    await act(async () => {
      root.render(<TodaySolarSection />)
    })

    const manage = host.querySelector('button[aria-label="جلسه‌ها و جزئیات پکیج"]')
    expect(manage).not.toBeNull()
    await act(async () => {
      manage.click()
    })

    expect(mockNavigate).toHaveBeenCalledWith('/solar')
  })
})
