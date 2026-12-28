// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { DietPromoSlider } from './DietPromoSlider.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

// The wrapper only reads `S.dietPlan`; everything else comes from the shared slider.
let state = { S: {} }

vi.mock('@store/core/useStore.js', () => ({
  useStore: selector => selector(state),
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn().mockResolvedValue({
    banners: {
      enabled: true,
      autoPlay: false,
      audience: { noPlan: true, hasPlan: false, coachPrescribed: true },
      slides: [
        {
          id: 'diet_coach_package',
          active: true,
          title: 'رژیم غذایی‌ات را به مربی رسمی بسپار',
          ctaText: 'درخواست پکیج از مربی',
          ctaAction: 'route',
          ctaTarget: '/coaches',
          icon: 'apple',
          grad: 'emerald',
        },
      ],
    },
  }),
}))

let host, root

const selfPlan = { id: 'plan_self', weeklyDays: {}, authorRole: 'athlete' }
const coachPlan = { id: 'plan_coach', weeklyDays: {}, authorRole: 'coach', isCoachPrescribed: true }

async function mount() {
  await act(async () => {
    root.render(
      <MemoryRouter>
        <DietPromoSlider />
      </MemoryRouter>
    )
  })
}

beforeEach(() => {
  localStorage.clear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

describe('DietPromoSlider', () => {
  it('pitches the coach package to an athlete with no diet plan', async () => {
    state = { S: { dietPlan: { plans: [], activePlanId: null } } }
    await mount()

    expect(host.querySelector('section')).not.toBeNull()
    expect(host.textContent).toContain('رژیم غذایی‌ات را به مربی رسمی بسپار')
    expect(host.querySelector('[data-banner-cta="true"]').getAttribute('aria-label')).toContain('درخواست پکیج از مربی')
  })

  it('stays hidden for the self-built plan when that state is not ticked', async () => {
    state = { S: { dietPlan: { plans: [selfPlan], activePlanId: 'plan_self' } } }
    await mount()

    expect(host.querySelector('section')).toBeNull()
  })

  it('shows again once the athlete holds a coach prescription', async () => {
    state = { S: { dietPlan: { plans: [coachPlan], activePlanId: 'plan_coach' } } }
    await mount()

    expect(host.querySelector('section')).not.toBeNull()
  })
})
