// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DossierContextStrip from './DossierContextStrip.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root
let onOpenSummary

beforeEach(() => {
  onOpenSummary = vi.fn()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = trainee =>
  act(() => root.render(<DossierContextStrip trainee={trainee} onOpenSummary={onOpenSummary} />))

describe('DossierContextStrip', () => {
  it('joins the live signals into one line with Persian digits', () => {
    render({
      id: 't1',
      daysSinceLastSession: 9,
      planExpiryDays: 3,
      sessionQuota: { totalPackageSessions: 12, completedSessions: 10 },
    })

    expect(container.textContent).toBe('۲ جلسه باقی · ۳ روز تا پایان دوره · ۹ روز بدون تمرین')
  })

  it('keeps only the quota when the plan is neither expiring nor idle', () => {
    render({
      id: 't2',
      daysSinceLastSession: 1,
      planExpiryDays: 21,
      sessionQuota: { totalPackageSessions: 24, completedSessions: 9 },
    })

    expect(container.textContent).toBe('۱۵ جلسه باقی')
  })

  it('opens the summary pane on tap', () => {
    render({ id: 't3', sessionQuota: { totalPackageSessions: 12, completedSessions: 12 } })

    act(() => container.querySelector('button').click())

    expect(onOpenSummary).toHaveBeenCalledTimes(1)
  })

  it('renders nothing without a trainee', () => {
    render(null)

    expect(container.textContent).toBe('')
  })
})
