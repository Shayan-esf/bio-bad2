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
})
