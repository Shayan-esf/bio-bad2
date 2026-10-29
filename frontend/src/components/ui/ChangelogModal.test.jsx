// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  state: { user: null, S: { profile: {} } },
}))

vi.mock('../../store/core/useStore.js', () => {
  const useStore = () => mocks.state
  useStore.getState = () => mocks.state
  return { useStore }
})

vi.mock('../../lib/api/api.js', () => ({ api: vi.fn(() => Promise.reject(new Error('offline'))) }))

import ChangelogModal, { CHANGELOG_SEEN_KEY, CHANGELOG_SHOWN_AT_KEY, AUTO_POPUP_DELAY_MS } from './ChangelogModal.jsx'

const DAY = 24 * 60 * 60 * 1000
const HEADLINE = 'به‌روزرسانی بیو پاد'

let container
let root

beforeEach(() => {
  vi.useFakeTimers()
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  mocks.state.user = null
  mocks.state.S = { profile: {} }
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

async function openAfterFirstTap() {
  await act(async () => {
    root.render(React.createElement(ChangelogModal, { autoCheck: true }))
  })
  // let the rejected changelog request settle and attach the first-interaction listeners
  await act(async () => { await Promise.resolve() })
  await act(async () => {
    window.dispatchEvent(new Event('click', { bubbles: true }))
  })
  await act(async () => { vi.advanceTimersByTime(AUTO_POPUP_DELAY_MS) })
}

describe('ChangelogModal auto popup', () => {
  it('stays away from a profile that registered within the week', async () => {
    mocks.state.user = { id: 'u1', created: new Date(Date.now() - 2 * DAY).toISOString() }
    await openAfterFirstTap()

    expect(document.body.textContent).not.toContain(HEADLINE)
    expect(localStorage.getItem(CHANGELOG_SEEN_KEY)).toBeNull()
    expect(localStorage.getItem(CHANGELOG_SHOWN_AT_KEY)).toBeNull()
  })

  it('shows it to a profile older than a week, once', async () => {
    mocks.state.user = { id: 'u1', created: new Date(Date.now() - 30 * DAY).toISOString() }
    await openAfterFirstTap()

    expect(document.body.textContent).toContain(HEADLINE)
    expect(localStorage.getItem(CHANGELOG_SHOWN_AT_KEY)).toEqual(expect.any(String))
  })

  it('falls back to the first-login stamp for a record without a creation time', async () => {
    mocks.state.S = { profile: { firstLoginAt: Date.now() - 2 * DAY } }
    await openAfterFirstTap()

    expect(document.body.textContent).not.toContain(HEADLINE)
  })
})
