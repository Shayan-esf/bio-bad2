// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import SolarLotionTrackerCard from '../../../domains/solar/components/SolarLotionTrackerCard.jsx'

let host, root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
})

describe('SolarLotionTrackerCard', () => {
  it('renders empty / zero stock state and allows quick setup', async () => {
    const S = { solar: { lotion: { type: 'bronzer', format: 'sachets', total: 0, remaining: 0, name: '' } } }
    const update = vi.fn()
    const toast = vi.fn()

    await act(async () => {
      root.render(
        <SolarLotionTrackerCard
          S={S}
          update={update}
          toast={toast}
          isFa={true}
        />
      )
    })

    expect(host.textContent).toContain('مدیریت و موجودی لوسیون')
    // Shows low/depleted warning or setup prompt
    expect(host.textContent).toContain('اتمام موجودی')
  })

  it('handles quick consume and quick refill actions', async () => {
    const S = { solar: { lotion: { type: 'bronzer', format: 'sachets', total: 10, remaining: 5, name: 'Gold' } } }
    const update = vi.fn(fn => fn(S))
    const toast = vi.fn()

    await act(async () => {
      root.render(
        <SolarLotionTrackerCard
          S={S}
          update={update}
          toast={toast}
          isFa={true}
        />
      )
    })

    expect(host.textContent).toContain('۵')
    expect(host.textContent).toContain('۱۰ ساشه')

    // Find consume button
    const consumeBtn = Array.from(host.querySelectorAll('button')).find(btn =>
      btn.getAttribute('aria-label')?.includes('مصرف') || btn.textContent.includes('مصرف ۱ ساشه')
    )
    expect(consumeBtn).toBeDefined()

    await act(async () => {
      consumeBtn.click()
    })

    expect(update).toHaveBeenCalled()
  })
})
