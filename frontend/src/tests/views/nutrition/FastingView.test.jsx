// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import FastingView from '@views/nutrition/FastingView.jsx'
import { useStore } from '@store/core/useStore.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import { DEFAULT_FASTING_STATE } from '@domains/nutrition/lib/fasting/fasting.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const makeS = (patch = {}) => ({
  addons: {},
  fasting: { ...DEFAULT_FASTING_STATE },
  ...patch,
})

describe('FastingView', () => {
  let host, root

  const mount = async S => {
    useStore.setState({ S, user: { name: 'تست' } })
    await act(async () => {
      root.render(
        <MemoryRouter>
          <FastingView />
        </MemoryRouter>
      )
    })
  }

  beforeEach(() => {
    localStorage.clear()
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('offers to turn fasting on when the addon is off', async () => {
    await mount(makeS())
    expect(host.textContent).toContain('فستینگ خاموش است')
    expect(host.textContent).toContain('فعال کردن فستینگ')
  })

  it('shows protocol choice and the phase timeline when idle', async () => {
    await mount(makeS({ addons: { fasting_protocol: 'active' } }))
    expect(host.textContent).toContain('شروع از الان')
    expect(host.textContent).toContain('۱۶:۸ استاندارد')
    expect(host.textContent).toContain('فازهای فست')
    expect(host.textContent).toContain('اتوفاژی عمیق و ترمیم سلولی')
  })

  it('counts a running fast and highlights its current phase', async () => {
    await mount(makeS({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: true, startTime: Date.now() - 14 * 3600000, reminder: false },
    }))
    expect(host.textContent).toContain('مانده تا پایان فست')
    expect(host.textContent).toContain('پایان ناشتایی و شروع غذا')
    expect(host.textContent).toContain('شروع فست')
    expect(host.textContent).toContain('اوج چربی‌سوزی و شروع اتوفاژی')
    expect(host.textContent).toContain('الان')
  })

  it('shows the eating window clocks while eating', async () => {
    await mount(makeS({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: false, startTime: Date.now() - 3600000, reminder: false },
    }))
    expect(host.textContent).toContain('مانده تا پایان پنجره غذا')
    expect(host.textContent).toContain('شروع فست بعدی')
    expect(host.textContent).toContain('شروع غذا')
  })
})
