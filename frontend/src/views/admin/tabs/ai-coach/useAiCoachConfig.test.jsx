// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(),
  setRemoteAuth: vi.fn(),
}))

import { api } from '@shared/api/api.js'
import { useAiCoachConfig } from './useAiCoachConfig.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root, hookState

function HookProbe({ toast }) {
  hookState = useAiCoachConfig({ toast })
  return null
}

describe('useAiCoachConfig hook', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('loads config, tierLimits, and planTiers on mount', async () => {
    api.mockResolvedValueOnce({
      config: {
        activeProvider: 'gemini',
        providers: {
          gemini: { key: 'gemini-key', model: 'gemini-3.8-flash' },
        },
        tierLimits: {
          basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true },
          plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true },
          premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true },
        },
        maxTokens: 2048,
        temperature: 0.7,
      },
      planTiers: [
        { id: 'basic', titleFa: 'پایه (رایگان)' },
        { id: 'plus', titleFa: 'پلاس (پولی)' },
        { id: 'premium', titleFa: 'پریمیوم (VIP)' },
      ],
      stats: {
        totalRequestsToday: 150,
      },
    })

    const toast = vi.fn()
    await act(async () => {
      root.render(<HookProbe toast={toast} />)
    })

    expect(hookState.loading).toBe(false)
    expect(hookState.tierLimits.basic.dailyMessageCap).toBe(10)
    expect(hookState.planTiers.length).toBe(3)
    expect(hookState.stats.totalRequestsToday).toBe(150)
  })

  it('updates tierLimits and saves full config to API', async () => {
    api.mockResolvedValueOnce({
      config: {
        activeProvider: 'gemini',
        providers: { gemini: { key: 'test', model: 'gemini-3.8-flash' } },
        tierLimits: {
          basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000 },
          plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000 },
          premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000 },
        },
      },
      planTiers: [{ id: 'basic' }, { id: 'plus' }, { id: 'premium' }],
      stats: {},
    })

    const toast = vi.fn()
    await act(async () => {
      root.render(<HookProbe toast={toast} />)
    })

    act(() => {
      hookState.updateTierLimit('basic', 'dailyMessageCap', 25)
    })

    expect(hookState.tierLimits.basic.dailyMessageCap).toBe(25)

    api.mockResolvedValueOnce({
      ok: true,
      config: {
        activeProvider: 'gemini',
        tierLimits: hookState.tierLimits,
      },
    })

    await act(async () => {
      await hookState.handleSaveConfig(false)
    })

    expect(api).toHaveBeenCalledWith(
      '/api/admin/ai/config',
      expect.objectContaining({
        method: 'POST',
      })
    )
    const callBody = JSON.parse(api.mock.calls[1][1].body)
    expect(callBody.config.tierLimits.basic.dailyMessageCap).toBe(25)
  })

  it('manages guardrails, circuit breaker reset, and sandbox execution', async () => {
    api.mockResolvedValueOnce({
      config: {
        activeProvider: 'gemini',
        fallbackProvider: 'thk',
        providers: { gemini: { key: 'k1' } },
        guardrails: {
          medicalDisclaimer: true,
          antiDopingFilter: true,
          contextTurnsLimit: 12,
          rateLimitPerMinute: 30,
          prohibitedKeywords: ['استروئید', 'ناندرولون'],
        },
      },
      circuitBreaker: {
        gemini: { state: 'OPEN', consecutiveFailures: 3 },
        thk: { state: 'CLOSED', consecutiveFailures: 0 },
      },
    })

    const toast = vi.fn()
    await act(async () => {
      root.render(<HookProbe toast={toast} />)
    })

    expect(hookState.guardrails.medicalDisclaimer).toBe(true)
    expect(hookState.circuitBreaker.gemini.state).toBe('OPEN')

    act(() => {
      hookState.updateGuardrails('medicalDisclaimer', false)
      hookState.addProhibitedKeyword('تستوسترون')
    })
    expect(hookState.guardrails.medicalDisclaimer).toBe(false)
    expect(hookState.guardrails.prohibitedKeywords).toContain('تستوسترون')

    act(() => {
      hookState.removeProhibitedKeyword('استروئید')
    })
    expect(hookState.guardrails.prohibitedKeywords).not.toContain('استروئید')

    // Circuit reset test
    api.mockResolvedValueOnce({
      ok: true,
      circuitBreaker: {
        gemini: { state: 'CLOSED', consecutiveFailures: 0 },
        thk: { state: 'CLOSED', consecutiveFailures: 0 },
      },
    })

    await act(async () => {
      await hookState.handleResetCircuitBreaker('gemini')
    })

    expect(api).toHaveBeenCalledWith(
      '/api/admin/ai/circuit-reset',
      expect.objectContaining({
        method: 'POST',
      })
    )
    expect(hookState.circuitBreaker.gemini.state).toBe('CLOSED')

    // Sandbox execution test
    api.mockResolvedValueOnce({
      ok: true,
      reply: 'تست موفق پاسخ دستیار',
      latencyMs: 140,
      tokens: { promptTokens: 10, completionTokens: 20, totalTokens: 30 },
      simulatedTier: 'plus',
      guardrailAlerts: [],
    })

    await act(async () => {
      await hookState.handleRunSandbox({
        prompt: 'برنامه تمرینی',
        simulatedTier: 'plus',
      })
    })

    expect(api).toHaveBeenCalledWith(
      '/api/admin/ai/sandbox',
      expect.objectContaining({
        method: 'POST',
      })
    )
    expect(hookState.sandboxResult.reply).toBe('تست موفق پاسخ دستیار')
  })
})
