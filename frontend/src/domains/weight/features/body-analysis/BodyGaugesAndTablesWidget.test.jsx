// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import BodyGaugesAndTablesWidget from './BodyGaugesAndTablesWidget.jsx'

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

describe('BodyGaugesAndTablesWidget Component', () => {
  it('renders normal BMI and BFP values and categories correctly', () => {
    act(() => {
      root.render(
        <BodyGaugesAndTablesWidget
          bmi={22.5}
          bfp={15.0}
          gender="male"
          isFa={true}
        />
      )
    })

    expect(container.textContent).toContain('۲۲.۵')
    expect(container.textContent).toContain('۱۵٪')
    expect(container.textContent).toContain('وزن سالم')
    expect(container.textContent).toContain('فیت و سالم')
  })

  it('renders high BMI and BFP (e.g. 45.4 BMI, 43.8% BFP) without overflow and with severe obesity category', () => {
    act(() => {
      root.render(
        <BodyGaugesAndTablesWidget
          bmi={45.4}
          bfp={43.8}
          gender="male"
          isFa={true}
        />
      )
    })

    expect(container.textContent).toContain('۴۵.۴')
    expect(container.textContent).toContain('۴۳.۸٪')
    expect(container.textContent).toContain('چاقی شدید')
    expect(container.textContent).toContain('بالا (اضافه وزن/چاق)')

    // Check SVG gauges rendered
    const svgs = container.querySelectorAll('svg')
    expect(svgs.length).toBe(2)
  })
})
