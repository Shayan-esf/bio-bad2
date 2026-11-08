// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AiFailoverCircuitCard from './AiFailoverCircuitCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('AiFailoverCircuitCard', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders provider circuit breaker status and failover controls', async () => {
    const circuitBreaker = {
      gemini: { state: 'OPEN', consecutiveFailures: 3, failureCount: 5, successCount: 12, lastError: 'Connect timeout' },
      thk: { state: 'CLOSED', consecutiveFailures: 0, failureCount: 1, successCount: 42, lastError: null },
    }

    await act(async () => {
      root.render(
        <AiFailoverCircuitCard
          circuitBreaker={circuitBreaker}
          fallbackProvider="thk"
          onUpdateFallback={vi.fn()}
          onResetCircuit={vi.fn()}
          resetting={false}
        />
      )
    })

    expect(host.textContent).toContain('کنترل سلامت و سرکیت‌بریکر ارائه‌دهندگان (Circuit Breaker)')
    expect(host.textContent).toContain('Connect timeout')
    expect(host.textContent).toContain('سالم (CLOSED)')
    expect(host.textContent).toContain('قطع خطا (OPEN)')
  })

  it('triggers reset on single provider and all providers', async () => {
    const onReset = vi.fn()
    const circuitBreaker = {
      gemini: { state: 'OPEN', consecutiveFailures: 3, lastError: '404' },
    }

    await act(async () => {
      root.render(
        <AiFailoverCircuitCard
          circuitBreaker={circuitBreaker}
          fallbackProvider="thk"
          onUpdateFallback={vi.fn()}
          onResetCircuit={onReset}
          resetting={false}
        />
      )
    })

    const resetAllBtn = host.querySelector('button[data-testid="reset-all-circuits-btn"]')
    expect(resetAllBtn).toBeTruthy()
    await act(async () => {
      resetAllBtn.click()
    })
    expect(onReset).toHaveBeenCalledWith('all')

    const resetGeminiBtn = host.querySelector('button[data-testid="reset-circuit-gemini"]')
    expect(resetGeminiBtn).toBeTruthy()
    await act(async () => {
      resetGeminiBtn.click()
    })
    expect(onReset).toHaveBeenCalledWith('gemini')
  })
})
