// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AiPromptAndParametersCard from './AiPromptAndParametersCard.jsx'
import AiLiveAnalyticsCard from './AiLiveAnalyticsCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('AiPromptAndParametersCard and AiLiveAnalyticsCard', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders system prompt card with presets and parameter controls', async () => {
    const setSystemPrompts = vi.fn()
    const setTemperature = vi.fn()
    const setStreamEnabled = vi.fn()

    await act(async () => {
      root.render(
        <AiPromptAndParametersCard
          systemPrompts={{ activePreset: 'strict_coach', customPrompt: 'مربی بدنسازی' }}
          setSystemPrompts={setSystemPrompts}
          temperature={0.7}
          setTemperature={setTemperature}
          streamEnabled={true}
          setStreamEnabled={setStreamEnabled}
        />
      )
    })

    expect(host.textContent).toContain('تنظیمات پرامپت سیستمی و پارامترها')
    expect(host.textContent).toContain('مربی سخت‌گیر')
    expect(host.textContent).toContain('دمای پاسخ (Temperature)')

    const textarea = host.querySelector('textarea')
    expect(textarea).not.toBeNull()
    expect(textarea.value).toBe('مربی بدنسازی')
  })

  it('renders live analytics card with telemetry numbers and tier breakdown', async () => {
    const stats = {
      totalRequestsToday: 154,
      tokensConsumedToday: 42100,
      activeUsersToday: 32,
      cacheHitRate: 38.5,
      avgLatencyMs: 390,
      tierBreakdown: {
        basic: { requests: 50, tokens: 10000 },
        plus: { requests: 74, tokens: 21000 },
        premium: { requests: 30, tokens: 11100 },
      },
    }

    await act(async () => {
      root.render(<AiLiveAnalyticsCard stats={stats} />)
    })

    expect(host.textContent).toContain('آمار زنده مصرف و سلامت سرویس هوش مصنوعی')
    expect(host.textContent).toContain('درخواست‌های امروز')
    expect(host.textContent).toContain('تفکیک بر اساس سطح اشتراک')
  })
})
