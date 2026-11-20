// @vitest-environment happy-dom
// The «مدیریت اشتراک مربیان» roster: the remaining days a PRO coach has left, the free plan's
// pay-per-send line, the dossier button, and the one-tap month grant.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachSubscriptionsPanel from '../../../views/admin/tabs/coaches/CoachSubscriptionsPanel.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ calls: [], sheets: [], toasts: [] }))

vi.mock('@shared/api/api.js', () => ({
  api: (path, opts) => {
    mocks.calls.push({ path, body: opts?.body ? JSON.parse(opts.body) : null })
    return Promise.resolve({
      ok: true,
      subscription: { tier: 'pro', status: 'active', cycle: 'monthly', expiresAt: '2030-01-01T12:00:00Z', events: [] },
    })
  },
}))

vi.mock('@store/ui/useUI.js', () => {
  const state = {
    toast: () => {},
    openSheet: (render, opts) => {
      mocks.sheets.push({ render, opts })
      return { close: () => {}, lock: () => {} }
    },
  }
  const useUI = selector => (selector ? selector(state) : state)
  useUI.getState = () => state
  return { useUI }
})

const PRO_COACH = {
  id: 'c_pro',
  name: 'استاد امینی',
  subscription: {
    tier: 'pro',
    status: 'active',
    cycle: 'monthly',
    periodStartedAt: '2029-12-02T12:00:00Z',
    expiresAt: '2030-01-01T12:00:00Z',
  },
}

const FREE_COACH = {
  id: 'c_free',
  name: 'سارا احمدی',
  subscription: { tier: 'pay_per_send', status: 'free' },
}

let container
let root

function render(element) {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root.render(element))
  return container
}

const settle = () => act(() => new Promise(resolve => setTimeout(resolve, 0)))

function clickByText(text) {
  const button = [...container.querySelectorAll('button')].find(el => el.textContent.includes(text))
  if (!button) throw new Error(`button not found: ${text}`)
  act(() => { button.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
}

beforeEach(() => {
  mocks.calls.length = 0
  mocks.sheets.length = 0
  mocks.toasts.length = 0
})

afterEach(() => {
  if (root) act(() => root.unmount())
  if (container) container.remove()
  container = null
  root = null
})

describe('CoachSubscriptionsPanel', () => {
  it('shows how much of PRO is left and keeps the pay-per-send line for free coaches', () => {
    render(<CoachSubscriptionsPanel coaches={[PRO_COACH, FREE_COACH]} toast={msg => mocks.toasts.push(msg)} />)

    const text = container.textContent
    expect(text).toContain('استاد امینی')
    expect(text).toContain('اعتبار تا')
    expect(text).toContain('روز مانده')
    expect(text).toContain('سارا احمدی')
    expect(text).toContain('بدون اشتراک فعال؛ پرداخت به ازای هر ارسال')
    expect(text).toContain('اعطای PRO ماهانه')
    expect(text).toContain('تمدید')
  })

  it('opens the subscription dossier from «جزئیات»', () => {
    render(<CoachSubscriptionsPanel coaches={[PRO_COACH]} toast={() => {}} />)

    clickByText('جزئیات')

    expect(mocks.sheets).toHaveLength(1)
    expect(mocks.sheets[0].opts).toEqual({ kind: 'center' })
  })

  it('grants a month through the admin route and refreshes the roster', async () => {
    const refreshed = vi.fn()
    render(<CoachSubscriptionsPanel coaches={[FREE_COACH]} toast={msg => mocks.toasts.push(msg)} onRefresh={refreshed} />)

    clickByText('اعطای PRO ماهانه')
    await settle()

    expect(mocks.calls).toHaveLength(1)
    expect(mocks.calls[0].path).toBe('/api/admin/coach/subscription')
    expect(mocks.calls[0].body).toMatchObject({ coachId: 'c_free', tier: 'pro', durationDays: 30, cycle: 'monthly' })
    expect(mocks.toasts.at(-1)).toContain('۳۰ روز')
    expect(refreshed).toHaveBeenCalled()
  })
})
