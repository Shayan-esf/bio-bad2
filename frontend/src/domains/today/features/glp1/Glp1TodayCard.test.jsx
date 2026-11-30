// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { BrowserRouter } from 'react-router-dom'
import Glp1TodayCard from './Glp1TodayCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

// Mock useStore
vi.mock('@store/core/useStore.js', () => ({
  useStore: vi.fn(selector =>
    selector({
      S: {
        glp1: {
          protocol: { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5 },
          injections: [{ date: new Date().toISOString(), doseMg: 0.5, site: 'abdomen_left' }],
          mealLogs: [],
        },
      },
      update: vi.fn(),
    })
  ),
}))

// Mock useUI
vi.mock('@store/ui/useUI.js', () => ({
  useUI: vi.fn(selector =>
    selector({
      toast: vi.fn(),
      openSheet: vi.fn(),
    })
  ),
}))

describe('Glp1TodayCard', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host.remove()
  })

  it('renders drug name, protein progress and quick buttons', () => {
    const mockS = {
      glp1: {
        protocol: { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5 },
        injections: [{ date: new Date().toISOString(), doseMg: 0.5, site: 'abdomen_left' }],
        mealLogs: [],
      },
      calories: { days: {} },
      nutrition: { logs: {} },
    }

    act(() => {
      root.render(
        <BrowserRouter>
          <Glp1TodayCard S={mockS} todayISO={new Date().toISOString().split('T')[0]} />
        </BrowserRouter>
      )
    })

    expect(host.textContent).toContain('GLP-1')
    expect(host.textContent).toContain('ثبت سریع وعده')
    expect(host.textContent).toContain('سپر محافظت از عضله')
  })
})
