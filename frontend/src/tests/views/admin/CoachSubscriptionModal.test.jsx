// @vitest-environment happy-dom
// The coach subscription dossier: the remaining-days header, the quota block, the history
// timeline built from the event log, and the grant presets. The API is mocked — this checks the
// admin screen reads the subscription shape the routes now write.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachSubscriptionModal, { openCoachSubscription } from '../../../views/admin/tabs/coaches/CoachSubscriptionModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ calls: [], sheets: [] }))

vi.mock('@shared/api/api.js', () => ({
  api: (path, opts) => {
    mocks.calls.push({ path, body: opts?.body ? JSON.parse(opts.body) : null })
    return Promise.resolve({ ok: true })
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

const COACH = {
  id: 'c1',
  name: 'استاد امینی',
  specialty: 'کراسفیت',
  phone: '09121234567',
  joinDate: '2025-04-01',
  subscription: {
    tier: 'pro',
    status: 'active',
    cycle: 'monthly',
    periodStartedAt: '2028-01-01T12:00:00Z',
    expiresAt: '2030-01-01T12:00:00Z',
    updatedAt: '2028-01-01T12:00:00Z',
    updatedByAdmin: 'مدیر کل',
    quota: {
      workoutPlans: { used: 2, max: 6 },
      dietPlans: { used: 1, max: 2 },
      supplementPlans: { used: 0, max: 2 },
      questionnaires: { used: 3, max: 10 },
    },
    invoices: [
      { id: 'inv_1', title: 'اشتراک PRO ماهانه', amount: 159200, date: '2028-01-01', status: 'paid', cycle: 'monthly' },
    ],
    events: [
      {
        id: 'sev_1',
        type: 'grant',
        at: '2028-01-01T12:00:00Z',
        cycle: 'monthly',
        days: 30,
        by: 'مدیر کل',
        source: 'admin',
        expiresAt: '2030-01-01T12:00:00Z',
        invoiceId: 'inv_1',
      },
    ],
  },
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

function clickByText(text) {
  const button = [...container.querySelectorAll('button')].find(el => el.textContent.includes(text))
  if (!button) throw new Error(`button not found: ${text}`)
  act(() => {
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

beforeEach(() => {
  mocks.calls.length = 0
  mocks.sheets.length = 0
})

afterEach(() => {
  if (root) act(() => root.unmount())
  if (container) container.remove()
  container = null
  root = null
})

describe('CoachSubscriptionModal', () => {
  it('shows what is left of PRO, the period dates and the monthly quota', () => {
    render(<CoachSubscriptionModal coach={COACH} onClose={() => {}} />)

    const text = container.textContent
    expect(text).toContain('استاد امینی')
    expect(text).toContain('روز باقی‌مانده')
    expect(text).toContain('اعتبار تا')
    expect(text).toContain('شروع دوره')
    expect(text).toContain('سهمیه ماهانه PRO')
    expect(text).toContain('۲ از ۶')
    expect(text).toContain('۳ از ۱۰')
  })

  it('lists the subscription history with the grant actor and the paid amount', () => {
    render(<CoachSubscriptionModal coach={COACH} onClose={() => {}} initialTab="history" />)

    const text = container.textContent
    expect(text).toContain('اعطای اشتراک PRO')
    expect(text).toContain('توسط مدیریت · مدیر کل')
    expect(text).toContain('مجموع پرداختی')
    expect(text).toContain('۱۵۹,۲۰۰')
    expect(text).toContain('۳۰ روز')
  })

  it('switches tabs and offers the grant presets', () => {
    render(<CoachSubscriptionModal coach={COACH} onClose={() => {}} />)

    clickByText('مدیریت و تمدید')

    const text = container.textContent
    expect(text).toContain('تمدید اشتراک PRO')
    expect(text).toContain('یک‌ماهه')
    expect(text).toContain('شش‌ماهه')
    expect(text).toContain('یک‌ساله')
    expect(text).toContain('لغو اشتراک PRO')
  })

  it('opens through the shared sheet host as a centered panel', () => {
    openCoachSubscription({ coach: COACH, initialTab: 'history', onChanged: () => {} })

    expect(mocks.sheets).toHaveLength(1)
    expect(mocks.sheets[0].opts).toEqual({ kind: 'center' })
  })
})
