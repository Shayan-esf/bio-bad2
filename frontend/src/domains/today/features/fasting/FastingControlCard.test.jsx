// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import FastingControlCard from './FastingControlCard.jsx'
import { useStore } from '@store/core/useStore.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { DEFAULT_FASTING_STATE } from '@domains/nutrition/lib/fasting/fasting.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('react-router-dom', () => ({ useNavigate: () => navigate }))
const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }))

const state = (patch = {}) => ({
  addons: {},
  fasting: { ...DEFAULT_FASTING_STATE },
  ...patch,
})

const mount = (root, S) =>
  act(async () => {
    root.render(<FastingControlCard S={S} />)
  })

describe('FastingControlCard', () => {
  let host, root

  beforeEach(() => {
    localStorage.clear()
    navigate.mockClear()
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    useStore.setState({ user: { name: 'تست' } })
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('stays visible while the addon is off — it is the only way back in', async () => {
    await mount(root, state())
    expect(host.textContent).toContain('فستینگ متناوب')
    expect(host.textContent).toContain('صفحه امروز')
  })

  it('mentions a saved session when the addon is off but data remains', async () => {
    await mount(root, state({ fasting: { ...DEFAULT_FASTING_STATE, startTime: Date.now() - 3600000 } }))
    expect(host.textContent).toContain('یک فست ثبت‌شده داری')
  })

  it('offers a start and a details link once enabled', async () => {
    await mount(root, state({ addons: { fasting_protocol: 'active' } }))
    expect(host.textContent).toContain('شروع از الان')
    expect(host.textContent).toContain('جزئیات')
    expect(host.textContent).toContain('پروتکل')
  })

  it('shows the running phase and its end clock', async () => {
    await mount(root, state({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: true, startTime: Date.now() - 2 * 3600000, reminder: false },
    }))
    expect(host.textContent).toContain('درحال ناشتایی')
    expect(host.textContent).toContain('پایان فست')
    expect(host.textContent).toContain('پایان ناشتایی و شروع غذا')
  })

  it('opens the details page from the details button', async () => {
    await mount(root, state({ addons: { fasting_protocol: 'active' } }))
    const details = [...host.querySelectorAll('button')].find(b => b.textContent.includes('جزئیات'))
    await act(async () => details.click())
    expect(navigate).toHaveBeenCalledWith('/fasting')
  })
})
