// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AiSandboxPlaygroundCard from './AiSandboxPlaygroundCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('AiSandboxPlaygroundCard', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders playground controls and simulated tiers', async () => {
    await act(async () => {
      root.render(
        <AiSandboxPlaygroundCard
          onRunSandbox={vi.fn()}
          loading={false}
          result={null}
        />
      )
    })

    expect(host.textContent).toContain('محیط تست و سندباکس زنده هوش مصنوعی')
    expect(host.textContent).toContain('شبیه‌سازی سطح کاربر')
    expect(host.textContent).toContain('پایه (رایگان)')
    expect(host.textContent).toContain('پلاس')
    expect(host.textContent).toContain('پریمیوم (VIP)')
  })

  it('submits prompt with selected tier', async () => {
    const onRun = vi.fn()
    await act(async () => {
      root.render(
        <AiSandboxPlaygroundCard
          onRunSandbox={onRun}
          loading={false}
          result={null}
        />
      )
    })

    const textarea = host.querySelector('textarea')
    expect(textarea).toBeTruthy()

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set
      setter.call(textarea, 'برنامه تمرینی مناسب افراد دیسک کمر')
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
      textarea.dispatchEvent(new Event('change', { bubbles: true }))
    })

    const submitBtn = host.querySelector('button[data-testid="sandbox-submit-btn"]')
    expect(submitBtn).toBeTruthy()

    await act(async () => {
      submitBtn.click()
    })

    expect(onRun).toHaveBeenCalledWith(
      expect.objectContaining({
        prompt: 'برنامه تمرینی مناسب افراد دیسک کمر',
        simulatedTier: 'basic',
      })
    )
  })

  it('displays response, latency, tokens and guardrail alerts', async () => {
    const result = {
      ok: true,
      reply: 'حرکات اصلاحی برای رفع فشار از مهره‌های کمری توصیه می‌شود.',
      latencyMs: 135,
      tokens: { promptTokens: 12, completionTokens: 48, totalTokens: 60 },
      simulatedTier: 'plus',
      modelUsed: 'gemini-3.8-flash-low',
      guardrailAlerts: [
        { type: 'medical_disclaimer', severity: 'info', messageFa: 'هشدار فیزیوتراپی و پزشکی فعال شد.' }
      ],
      tierQuotaRemaining: 59,
    }

    await act(async () => {
      root.render(
        <AiSandboxPlaygroundCard
          onRunSandbox={vi.fn()}
          loading={false}
          result={result}
        />
      )
    })

    expect(host.textContent).toContain('حرکات اصلاحی برای رفع فشار')
    expect(host.textContent).toContain('۱۳۵ میلی‌ثانیه')
    expect(host.textContent).toContain('۶۰ توکن')
    expect(host.textContent).toContain('هشدار فیزیوتراپی و پزشکی فعال شد')
  })
})
