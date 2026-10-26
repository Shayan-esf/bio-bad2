// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import BodyMetabolismChartsWidget from './BodyMetabolismChartsWidget.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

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

const mockComp = {
  lbmKg: 62.2,
  fatKg: 13.8,
  lbmPct: 81.8,
  fatPct: 18.2,
}

const mockEnergy = {
  bmr: 1758,
  tdee: 2725,
  tci: 3025,
}

const mockMacros = {
  protein: { pct: 30, g: 150 },
  fat: { pct: 25, g: 60 },
  carbs: { pct: 40, g: 220 },
  fiber: { pct: 5, g: 30 },
}

describe('BodyMetabolismChartsWidget Component', () => {
  it('renders all metrics with backend values', () => {
    act(() => {
      root.render(
        <BodyMetabolismChartsWidget
          comp={mockComp}
          energy={mockEnergy}
          macros={mockMacros}
          isFa={true}
        />
      )
    })

    // Check LBM and Fat values
    expect(container.textContent).toContain('۶۲.۲')
    expect(container.textContent).toContain('۱۳.۸')
    expect(container.textContent).toContain('۸۱.۸٪')
    expect(container.textContent).toContain('۱۸.۲٪')

    // Check Energy values
    expect(container.textContent).toContain('۳۰۲۵')
    expect(container.textContent).toContain('۲۷۲۵')
    expect(container.textContent).toContain('۱۷۵۸')

    // Check Macro percentages
    expect(container.textContent).toContain('۳۰٪')
    expect(container.textContent).toContain('۲۵٪')
    expect(container.textContent).toContain('۴۰٪')
    expect(container.textContent).toContain('۵٪')
  })

  it('renders donut SVG circles with distinct stroke-dasharray', () => {
    act(() => {
      root.render(
        <BodyMetabolismChartsWidget
          comp={mockComp}
          energy={mockEnergy}
          macros={mockMacros}
          isFa={true}
        />
      )
    })

    const circles = container.querySelectorAll('circle')
    expect(circles.length).toBeGreaterThan(4)

    // Ensure slices have strokeDasharray set
    const sliceWithDash = Array.from(circles).filter(c => c.getAttribute('stroke-dasharray'))
    expect(sliceWithDash.length).toBeGreaterThan(4)
  })
})
