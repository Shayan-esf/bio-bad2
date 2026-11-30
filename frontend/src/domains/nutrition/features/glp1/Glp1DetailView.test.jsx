// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { BrowserRouter } from 'react-router-dom'
import Glp1DetailView from './Glp1DetailView.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

// Mock useStore
vi.mock('@store/core/useStore.js', () => ({
  useStore: vi.fn(selector =>
    selector({
      S: {
        glp1: {
          protocol: { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5 },
          injections: [
            {
              id: 'inj_1',
              date: new Date().toISOString(),
              doseMg: 0.5,
              site: 'abdomen_left',
              drugId: 'semaglutide',
            },
          ],
          mealLogs: [
            {
              id: 'meal_1',
              description: 'فیله مرغ با ماست یونانی',
              portion: 'medium',
              proteinEstimateGrams: 35,
              feedback: 'پروتئین عالی',
              date: '2026-11-30',
            },
          ],
          symptoms: [],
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

describe('Glp1DetailView', () => {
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

  it('renders GLP-1 hub title, tabs and history', () => {
    act(() => {
      root.render(
        <BrowserRouter>
          <Glp1DetailView />
        </BrowserRouter>
      )
    })

    expect(host.textContent).toContain('همیار بیومتابولیک GLP-1')
    expect(host.textContent).toContain('پروتکل تزریق')
    expect(host.textContent).toContain('همراه وعده‌ها')
    expect(host.textContent).toContain('عوارض و علائم')
  })
})
