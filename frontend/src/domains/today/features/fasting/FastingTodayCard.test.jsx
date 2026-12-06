// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import FastingTodayCard from './FastingTodayCard.jsx'
import { useStore } from '@store/core/useStore.js'
import { DEF } from '@store/core/state.js'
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
    useStore.setState({ S: { ...DEF, ...S } })
    root.render(<FastingTodayCard />)
  })

describe('FastingTodayCard', () => {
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

  it('renders nothing while the addon is off and no diet style asks for it', async () => {
    await mount(root, state())
    expect(host.textContent).toBe('')
  })

  it('keeps the legacy fasting diet style without any addon state', async () => {
    useStore.setState({ user: { name: 'تست', dietaryStyle: 'fasting' } })
    await mount(root, state())
    expect(host.textContent).toContain('فستینگ متناوب')
    expect(host.textContent).toContain('پایان ناشتایی در صورت شروع الآن')
  })

  it('shows the idle schedule and setup button once the addon is active', async () => {
    await mount(root, state({ addons: { fasting_protocol: 'active' } }))
    expect(host.textContent).toContain('آماده شروع')
    expect(host.textContent).toContain('پایان ناشتایی در صورت شروع الآن')
    const buttons = host.querySelectorAll('button')
    expect(buttons).toHaveLength(1)
    expect(buttons[0].textContent).toBe('باز کردن فستینگ')
  })

  it('opens the fasting page from the setup button', async () => {
    await mount(root, state({ addons: { fasting_protocol: 'active' } }))
    await act(async () => {
      host.querySelector('button').click()
    })
    expect(navigate).toHaveBeenCalledWith('/fasting')
  })

  it('counts down a running fast with its absolute end clock', async () => {
    const startTime = Date.now() - 2 * 3600000
    await mount(root, state({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: true, startTime, reminder: false },
    }))
    const text = host.textContent
    expect(text).toContain('در حال ناشتایی')
    expect(text).toContain('پایان ناشتایی')
    expect(text).toContain('سپری‌شده')
  })

  it('shows the eating window info', async () => {
    const startTime = Date.now() - 3600000
    await mount(root, state({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: false, startTime, reminder: false },
    }))
    const text = host.textContent
    expect(text).toContain('پنجره تغذیه')
    expect(text).toContain('مانده تا پایان پنجره غذا')
  })

  it('shows the overdue eating window state with slate tone and guidance', async () => {
    const startTime = Date.now() - 25 * 3600000
    await mount(root, state({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: false, startTime, reminder: false },
    }))
    const section = host.querySelector('section')
    expect(section.getAttribute('data-tone')).toBe('slate')
    const text = host.textContent
    expect(text).toContain('پایان پنجره تغذیه')
    expect(text).toContain('از پایان پنجره غذا گذشته')
    expect(text).toContain('وقتی آماده‌ای، ناشتایی بعدی را از جزئیات شروع کن.')
  })

  it('switches to the goal state once the fast passes its target', async () => {
    const startTime = Date.now() - 17 * 3600000
    await mount(root, state({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: true, startTime, reminder: false },
    }))
    const text = host.textContent
    expect(text).toContain('هدف تکمیل شد')
    expect(text).toContain('از هدف گذشته')
    expect(text).toContain('زمان هدف')
  })

  it('warns about a fast older than 26 hours', async () => {
    const startTime = Date.now() - 27 * 3600000
    await mount(root, state({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '16_8', isFasting: true, startTime, reminder: false },
    }))
    const text = host.textContent
    expect(text).toContain('بیش از ۲۶ ساعت')
    expect(text).toContain('زمان پایان را ثبت کن')
  })

  it('shows a completed progress ring and one details action for an overdue fast', async () => {
    await mount(root, state({
      addons: { fasting_protocol: 'active' },
      fasting: { protocol: '14_10', isFasting: true, startTime: Date.now() - 37 * 3600000, reminder: true },
    }))
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('100')
    expect(host.querySelectorAll('button')).toHaveLength(1)
    await act(async () => host.querySelector('button').click())
    expect(navigate).toHaveBeenCalledWith('/fasting')
  })
})
