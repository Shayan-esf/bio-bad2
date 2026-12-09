// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createRoot } from 'react-dom/client'

import { useStore, DEF } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { _setLangState } from '../../shared/lib/i18n/i18n-core.js'
import { exerciseDetailSheet } from '../../app/sheets.jsx'
import { EXIDX } from '../../domains/exercises/lib/exercises.js'

const mounted = []

function renderTop() {
  const sheet = useUI.getState().sheets.at(-1)
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push([root, host])
  act(() => root.render(sheet.render(() => useUI.getState().closeSheet(sheet.id))))
  return host
}

const EX = EXIDX['0025'] || Object.values(EXIDX).find(e => e.bp !== 'cardio' && !e.custom)
const DAY = 86400000
const T0 = Date.UTC(2026, 2, 1, 9)
const iso = i => new Date(T0 + i * DAY).toISOString().slice(0, 10)
const session = (i, rows) => ({
  id: 'w' + i,
  d: iso(i),
  start: T0 + i * DAY,
  end: T0 + i * DAY + 3600000,
  name: 'Push',
  vol: 0,
  entries: [{ id: EX.id, target: { mode: 'reps', bodyweight: false }, sets: rows }],
})

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  useUI.setState({ sheets: [], toastMsg: '' })
  useStore.setState({ S: { ...structuredClone(DEF), unit: 'kg', workouts: [], active: null }, user: null })
  _setLangState('en', null, null, null)
  document.body.innerHTML = ''
})

afterEach(() => {
  act(() => {
    mounted.splice(0).forEach(([root, host]) => {
      root.unmount()
      host.remove()
    })
  })
})

describe('ExerciseDetail inline history & improved training tools', () => {
  it('places the inline history section above Similar exercises and shows an empty state when unlogged', () => {
    exerciseDetailSheet(EX)
    const host = renderTop()
    const historyEl = host.querySelector('.exdetail-history-section')
    const similarEl = host.querySelector('.ex-similar-section')
    expect(historyEl).toBeTruthy()
    expect(similarEl).toBeTruthy()
    expect(historyEl.compareDocumentPosition(similarEl) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(historyEl.querySelector('.exdetail-history-empty')).toBeTruthy()
  })

  it('renders KPIs, latest session card initially, and expands chart & remaining sessions on click', () => {
    useStore.setState(s => ({
      S: {
        ...s.S,
        workouts: [
          session(0, [{ w: 60, r: 8, done: true }, { w: 60, r: 8, done: true }]),
          session(2, [{ w: 65, r: 8, done: true }]),
          session(4, [{ w: 70, r: 6, done: true }, { w: 70, r: 5, done: true }]),
          session(6, [{ w: 72.5, r: 5, done: true }]),
        ],
      },
    }))

    exerciseDetailSheet(EX)
    const host = renderTop()
    const historyEl = host.querySelector('.exdetail-history-section')
    expect(historyEl.querySelectorAll('.exdetail-history-kpi')).toHaveLength(3)
    // Shows KPIs, progress chart, and 1 latest session initially; hides full-view button
    expect(historyEl.querySelectorAll('.exdetail-history-row')).toHaveLength(1)
    expect(historyEl.querySelector('.exdetail-history-chart svg')).toBeTruthy()
    expect(historyEl.querySelector('.exdetail-history-all-btn')).toBeNull()

    const moreBtn = historyEl.querySelector('.exdetail-history-more-btn')
    expect(moreBtn).toBeTruthy()
    act(() => { moreBtn.click() })
    expect(historyEl.querySelectorAll('.exdetail-history-row')).toHaveLength(4)
  })

  it('renders enhanced training tools with minimal summary, grouped cards, and 1RM training zones', () => {
    exerciseDetailSheet(EX)
    const host = renderTop()
    const tools = host.querySelector('details.exdetail-tools')
    expect(tools).toBeTruthy()
    expect(tools.querySelector('.exdetail-tools-minimal-sub').textContent).toContain('Plate loading')
    expect(tools.querySelectorAll('.exdetail-tool-card').length).toBeGreaterThanOrEqual(2)
    expect(tools.querySelectorAll('.exdetail-onerm-zone')).toHaveLength(3)

    // Collapsible history section can toggle open/closed
    const historyDetails = host.querySelector('details.exdetail-history-details')
    expect(historyDetails).toBeTruthy()
    expect(historyDetails.open).toBe(true)
    act(() => { historyDetails.querySelector('summary.exdetail-history-summary').click() })
    expect(historyDetails.open).toBe(false)
  })

  it('opens as a full-screen sheet with a header back button and no History action button', () => {
    useStore.setState(s => ({
      S: {
        ...s.S,
        workouts: [session(0, [{ w: 60, r: 5, done: true }])],
      },
    }))
    exerciseDetailSheet(EX)
    const sheet = useUI.getState().sheets.at(-1)
    expect(sheet.cls).toBe('exdetail-sheet-full')
    const host = renderTop()
    const actionsBtns = [...host.querySelectorAll('.exdetail-actions button')]
    expect(actionsBtns.some(b => b.textContent.includes('History'))).toBe(false)

    const backBtn = host.querySelector('.exdetail-back-btn')
    expect(backBtn).toBeTruthy()
    act(() => { backBtn.click() })
    expect(useUI.getState().sheets).toHaveLength(0)
  })

  it('opens Exercise Settings from the detail sheet and persists per-exercise settings', () => {
    exerciseDetailSheet(EX)
    const host = renderTop()
    const settingsBtn = host.querySelector('.exdetail-settings-btn')
    expect(settingsBtn).toBeTruthy()
    act(() => { settingsBtn.click() })
    expect(useUI.getState().sheets).toHaveLength(2)

    const settingsHost = renderTop()
    expect(settingsHost.textContent).toContain('Settings for this exercise')
    expect(settingsHost.textContent).toContain('Reps only')
    expect(settingsHost.textContent).toContain('Each side')
    expect(settingsHost.textContent).toContain('Rest for this exercise')
    expect(settingsHost.textContent).toContain('Bar or sled weight')
    expect(settingsHost.textContent).toContain('Weight stack')
    expect(settingsHost.textContent).toContain('Suggest in quick workouts')
    expect(settingsHost.textContent).toContain('Count your body weight')
    expect(settingsHost.textContent).toContain('Share of body weight')
    expect(settingsHost.textContent).toContain('Assisted machine')
    expect(settingsHost.textContent).toContain('Progression')
    expect(settingsHost.textContent).toContain('Start with warm-up sets')

    // Toggle Reps only (first switch) and verify persistence in S.exSettings
    const firstSwitch = settingsHost.querySelector('input[type="checkbox"], [role="switch"]')
    expect(firstSwitch).toBeTruthy()
    act(() => { firstSwitch.click() })
    expect(useStore.getState().S.exSettings[EX.id].repsOnly).toBe(true)
  })
})
