// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import WeightInteractiveLineChart, { ChartSkeletonLoader } from './WeightInteractiveLineChart.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root

beforeEach(async () => {
  await setLang('fa')
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(async () => {
  act(() => root.unmount())
  container.remove()
  await setLang('en')
})

const testPoints = [
  { t: 1710000000000, y: 80.5, d: '2024-03-10' },
  { t: 1710086400000, y: 80.2, d: '2024-03-11' },
  { t: 1710172800000, y: 79.9, d: '2024-03-12' },
  { t: 1710259200000, y: 79.5, d: '2024-03-13' },
]

describe('WeightInteractiveLineChart Component', () => {
  it('renders skeleton loader when isLoading is true', () => {
    act(() => {
      root.render(<WeightInteractiveLineChart points={testPoints} isLoading={true} isFa={true} />)
    })
    expect(container.textContent).toContain('در حال بارگذاری تحلیل منحنی...')
  })

  it('renders empty state when points array is empty', () => {
    act(() => {
      root.render(<WeightInteractiveLineChart points={[]} isFa={true} />)
    })
    expect(container.textContent).toContain('داده‌ای در این بازه زمانی موجود نیست')
  })

  it('renders SVG curves and target line when provided', () => {
    act(() => {
      root.render(
        <WeightInteractiveLineChart
          points={testPoints}
          targetW={78}
          showMa7={true}
          showGoal={true}
          isFa={true}
        />
      )
    })

    const svg = container.querySelector('svg')
    expect(svg).toBeTruthy()
    // Target goal value should be rendered
    expect(container.textContent).toContain('۷۸')
  })

  it('handles pointer hover and shows tooltip with weight and delta', () => {
    act(() => {
      root.render(
        <WeightInteractiveLineChart
          points={testPoints}
          targetW={78}
          showMa7={true}
          showGoal={true}
          displayUnit="ک‌گ"
          isFa={true}
        />
      )
    })

    // Simulate pointer move over chart
    const chartWrapper = container.firstElementChild
    act(() => {
      chartWrapper.dispatchEvent(
        new MouseEvent('mousemove', { bubbles: true, clientX: 100 })
      )
    })

    // Tooltip should appear
    expect(container.textContent).toContain('وزن:')
    expect(container.textContent).toContain('میانگین ۷ روزه')
  })
})
