// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, useNavigate } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => {
  const listeners = new Set()
  const state = {
    S: { subscription: {} },
    user: null,
    toast: vi.fn(),
    openSheet: vi.fn(),
    sheets: [],
  }
  state.update = mut => {
    const draft = structuredClone(state.S)
    mut(draft)
    state.S = draft
    listeners.forEach(listener => listener())
  }
  return {
    state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
})

vi.mock('@store/core/useStore.js', async () => {
  const React = await import('react')
  const useStore = (selector = s => s) => React.useSyncExternalStore(
    mocks.subscribe,
    () => selector(mocks.state),
    () => selector(mocks.state),
  )
  useStore.getState = () => mocks.state
  return { useStore }
})

vi.mock('@store/ui/useUI.js', async () => {
  const React = await import('react')
  const useUI = (selector = s => s) => React.useSyncExternalStore(
    mocks.subscribe,
    () => selector(mocks.state),
    () => selector(mocks.state),
  )
  useUI.getState = () => ({
    toast: mocks.state.toast,
    openSheet: mocks.state.openSheet,
    sheets: mocks.state.sheets,
    closeSheet: vi.fn(),
  })
  return { useUI }
})

vi.mock('./SubscriptionGem.jsx', () => ({ default: () => null }))
vi.mock('../../weight/components/ComprehensiveBodyAnalysisSheet.jsx', () => ({ default: () => null }))

import WelcomeSubscriptionModal, { WELCOME_MODAL_SEEN_KEY } from './WelcomeSubscriptionModal.jsx'
import { CHANGELOG_SHOWN_AT_KEY } from '@shared/ui/ChangelogModal.jsx'

const OFFER_HEADLINE = 'هدیه ۱۰ روز اشتراک رایگان پلاس'
const PLAIN_START = 'فعال‌سازی همین حالا و شروع با ۱۰ روز رایگان'

let container
let root

function Harness() {
  const navigate = useNavigate()
  return (
    <>
      <button type="button" onClick={() => navigate('/plan')}>to-plan</button>
      <button type="button" onClick={() => navigate('/stats')}>to-stats</button>
      <button type="button" onClick={() => navigate('/workout')}>to-workout</button>
      <button type="button" onClick={() => navigate('/onboarding')}>to-onboarding</button>
      <input aria-label="form" />
      <WelcomeSubscriptionModal />
    </>
  )
}

beforeEach(() => {
  vi.useFakeTimers()
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  mocks.state.S = { subscription: {} }
  mocks.state.user = null
  mocks.state.sheets = []
  mocks.state.toast.mockClear()
  mocks.state.openSheet.mockClear()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(async () => {
  await act(async () => { root.unmount() })
  container.remove()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

async function render() {
  await act(async () => {
    root.render(
      <MemoryRouter initialEntries={['/home']}>
        <Harness />
      </MemoryRouter>,
    )
  })
}

async function wait(ms) {
  await act(async () => { vi.advanceTimersByTime(ms) })
}

async function interact() {
  await act(async () => { window.dispatchEvent(new Event('pointerdown')) })
}

async function go(route) {
  const button = [...document.body.querySelectorAll('button')].find(b => (b.textContent || '').includes(route))
  await act(async () => { button.click() })
}

function buttonWith(text) {
  return [...document.body.querySelectorAll('button')].find(b => (b.textContent || '').includes(text))
}

describe('WelcomeSubscriptionModal is an offer, not a grant', () => {
  it('does nothing at all before sign-in, however long the app is open', async () => {
    await render()
    await wait(10 * 60 * 1000)

    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)
    expect(mocks.state.S.subscription.trialGrantedAt).toBeUndefined()
    expect(localStorage.getItem(WELCOME_MODAL_SEEN_KEY)).toBeNull()
  })

  it('does not interrupt a signed-in account that has only just arrived', async () => {
    mocks.state.user = { id: 'u1', created: '2026-01-01T00:00:00.000Z' }
    await render()
    await wait(19 * 1000)

    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)
    expect(mocks.state.S.subscription.trialGrantedAt).toBeUndefined()
  })

  it('waits for a look around, then offers the gift without claiming it', async () => {
    mocks.state.user = { id: 'u1', created: '2026-01-01T00:00:00.000Z' }
    await render()
    await wait(5 * 1000)
    await go('plan')
    await wait(2 * 1000)
    await go('stats')
    await wait(294 * 1000)
    await interact()
    await wait(2 * 1000)

    expect(document.body.textContent).toContain(OFFER_HEADLINE)
    expect(document.body.textContent).not.toContain('فعال شد')
    expect(mocks.state.S.subscription.trialGrantedAt).toBeUndefined()
    expect(localStorage.getItem(WELCOME_MODAL_SEEN_KEY)).toBeNull()
  })

  it('still offers it to someone who stays on one screen for a while', async () => {
    mocks.state.user = { id: 'u1', created: '2026-01-01T00:00:00.000Z' }
    await render()
    await wait(600 * 1000)
    await interact()
    await wait(2 * 1000)

    expect(document.body.textContent).toContain(OFFER_HEADLINE)
  })

  it('stays away while a workout is running', async () => {
    mocks.state.user = { id: 'u1', created: '2026-01-01T00:00:00.000Z' }
    await render()
    await wait(2000)
    await go('plan')
    await wait(2000)
    await go('workout')
    await wait(5 * 60 * 1000)
    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)

    await go('stats')
    await interact()
    await wait(5 * 60 * 1000)
    await interact()
    await wait(2 * 1000)
    expect(document.body.textContent).toContain(OFFER_HEADLINE)
  })

  it('does not count onboarding or interrupt an open form or sheet', async () => {
    mocks.state.user = { id: 'u1' }
    await render()
    await go('onboarding')
    await wait(12 * 60 * 1000)
    await interact()
    await wait(2000)
    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)
    await go('plan')
    await wait(2000)
    await go('stats')
    await wait(2000)
    mocks.state.sheets = [{}]
    await wait(6 * 60 * 1000)
    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)
    mocks.state.sheets = []
    document.querySelector('input').focus()
    await wait(6 * 60 * 1000)
    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)
    document.activeElement.blur()
    await wait(10 * 60 * 1000)
    await interact()
    await wait(2000)
    expect(document.body.textContent).toContain(OFFER_HEADLINE)
  })

  it('keeps its distance right after the changelog popup', async () => {
    mocks.state.user = { id: 'u1', created: '2026-01-01T00:00:00.000Z' }
    localStorage.setItem(CHANGELOG_SHOWN_AT_KEY, String(Date.now()))
    await render()
    await go('plan')
    await go('stats')
    await wait(30 * 1000)

    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)
  })

  it('leaves the gift unclaimed when dismissed, and asks again next launch', async () => {
    mocks.state.user = { id: 'u1', created: '2026-01-01T00:00:00.000Z' }
    await render()
    await wait(600 * 1000)
    await interact()
    await wait(2 * 1000)

    const close = document.body.querySelector('button[aria-label="بستن"]')
    await act(async () => { close.click() })

    expect(mocks.state.S.subscription.trialGrantedAt).toBeUndefined()
    expect(localStorage.getItem(WELCOME_MODAL_SEEN_KEY)).toBeNull()
    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)
  })

  it('activates the trial on the button press, and only then', async () => {
    mocks.state.user = { id: 'u1', created: '2026-01-01T00:00:00.000Z' }
    await render()
    await wait(600 * 1000)
    await interact()
    await wait(2 * 1000)

    await act(async () => { buttonWith(PLAIN_START).click() })

    const sub = mocks.state.S.subscription
    expect(sub.tier).toBe('plus')
    expect(sub.isTrial).toBe(true)
    expect(sub.daysLeft).toBe(10)
    expect(sub.trialGrantedAt).toEqual(expect.any(Number))
    expect(localStorage.getItem(WELCOME_MODAL_SEEN_KEY)).toBe('true')
    expect(mocks.state.toast).toHaveBeenCalledWith('۱۰ روز اشتراک پلاس فعال شد')
    expect(document.body.textContent).not.toContain(OFFER_HEADLINE)
  })
})
