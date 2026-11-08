// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import AiCostEstimatorCard from './AiCostEstimatorCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('AiCostEstimatorCard', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders cost estimates and tier breakdown', async () => {
    const stats = {
      tokensConsumedToday: 60000,
      totalRequestsToday: 180,
      tierBreakdown: {
        basic: { requests: 50, tokens: 12000 },
        plus: { requests: 80, tokens: 28000 },
        premium: { requests: 50, tokens: 20000 },
      },
    }

    await act(async () => {
      root.render(
        <AiCostEstimatorCard
          stats={stats}
          activeProvider="gemini"
        />
      )
    })

    expect(host.textContent).toContain('برآورد هوشمند هزینه‌ها و بودجه‌بندی توکن')
    expect(host.textContent).toContain('پیش‌بینی مصرف ماهانه')
    expect(host.textContent).toContain('سهم هزینه سطح پایه (رایگان)')
    expect(host.textContent).toContain('سهم هزینه سطح پلاس')
  })
})
