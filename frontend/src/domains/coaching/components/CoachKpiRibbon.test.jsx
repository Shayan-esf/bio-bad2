// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachKpiRibbon from './CoachKpiRibbon.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const stats = {
  activeTrainees: 3,
  privateTrainees: 2,
  semiPrivateTrainees: 1,
  atRisk: 2,
  pendingCheckins: 1,
  expiringPlans: 1,
  classes: 4,
  pendingRequests: 3,
  totalSessionsRemaining: 18,
}

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = (props = {}) => act(() => root.render(<CoachKpiRibbon stats={stats} {...props} />))

describe('CoachKpiRibbon', () => {
  it('makes all six tiles inspectable when a handler is given', () => {
    render({ onInspect: vi.fn() })

    const tiles = [...container.querySelectorAll('button[aria-haspopup="dialog"]')]
    expect(tiles).toHaveLength(6)
    expect(tiles.map(t => t.getAttribute('aria-label'))).toContain('توضیح شاخص در خطر ریزش')
  })

  it('hands the live metric payload to the handler', () => {
    const onInspect = vi.fn()
    render({ onInspect })

    const tile = [...container.querySelectorAll('button')].find(b =>
      b.textContent.includes('در خطر ریزش')
    )
    act(() => tile.click())

    expect(onInspect).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'atRisk', label: 'در خطر ریزش', value: 2, unit: 'نفر' })
    )
  })

  it('stays a read-only overview without a handler', () => {
    render()

    expect(container.querySelectorAll('button')).toHaveLength(0)
    expect(container.textContent).toContain('شاگردان فعال')
  })
})
