// @vitest-environment happy-dom
// Home and Plan both offer the starter plan to someone who has no routines yet. Both used to
// wire the button straight to the loader, which quietly handed the click event in as the plan
// id and loaded nothing at all — so both entry points are pinned here.
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { useStore } from '../../../store/core/useStore.js'
import { starterPlanSheet } from '../../../app/sheets.jsx'
import Home from '../../../views/today/Home.jsx'
import Plan from '../../../views/plan/Plan.jsx'

vi.mock('react-router-dom', () => ({
  useNavigate: () => () => {},
  Link: ({ to, children, ...rest }) => <a href={typeof to === 'string' ? to : '#'} {...rest}>{children}</a>,
}))
vi.mock('../../../app/sheets.jsx', () => ({
  starterPlanSheet: vi.fn(), bwSheet: vi.fn(), goalSheet: vi.fn(), dayOverrideSheet: vi.fn(),
  calendarSheet: vi.fn(), startFlow: vi.fn(), bwDeltaColor: () => '', weighInsSheet: vi.fn(),
  dayAssignSheet: vi.fn(), planToolsSheet: vi.fn(),
}))

let host, root
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  starterPlanSheet.mockClear()
  useStore.setState(s => ({ S: { ...s.S, routines: [], week: {}, active: null }, user: null }))
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const createPlanButton = () => [...host.querySelectorAll('button')].find(b => b.textContent === 'Create my plan')

describe.each([['Home', Home], ['Plan', Plan]])('%s empty state', (_name, View) => {
  it('opens the plan builder dialog from the empty state', () => {
    act(() => root.render(<View />))
    const button = createPlanButton()
    expect(button).toBeTruthy()

    act(() => { button.click() })
    expect(document.body.querySelector('dialog[aria-label="Create plan"]')).toBeTruthy()
  })

  it('drops the offer once the user has scheduled routines', () => {
    useStore.setState(s => ({ S: { ...s.S, routines: [{ id: 'r', name: 'Mine', emoji: 'star', ex: [] }], week: { 1: ['r'] } } }))
    act(() => root.render(<View />))
    expect(createPlanButton()).toBeFalsy()
  })
})
