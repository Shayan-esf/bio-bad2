// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AiTierLimitsCard from './AiTierLimitsCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('AiTierLimitsCard component', () => {
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders all three subscription tier cards and handles input changes', async () => {
    const tierLimits = {
      basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true, allowVoice: false, allowVision: false },
      plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true, allowVoice: true, allowVision: true },
      premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true, allowVoice: true, allowVision: true },
    }

    const planTiers = [
      { id: 'basic', titleFa: 'پایه (رایگان)', badgeFa: 'رایگان' },
      { id: 'plus', titleFa: 'پلاس (پولی)', badgeFa: 'پیشنهادی' },
      { id: 'premium', titleFa: 'پریمیوم (VIP)', badgeFa: 'ویژه' },
    ]

    const onChangeTierLimit = vi.fn()

    await act(async () => {
      root.render(
        <AiTierLimitsCard
          tierLimits={tierLimits}
          planTiers={planTiers}
          updateTierLimit={onChangeTierLimit}
        />
      )
    })

    // Check tier cards exist
    expect(host.textContent).toContain('پایه (رایگان)')
    expect(host.textContent).toContain('پلاس (پولی)')
    expect(host.textContent).toContain('پریمیوم (VIP)')
    expect(host.textContent).toContain('سقف پیام روزانه')

    // Find inputs
    const inputs = host.querySelectorAll('input[type="number"]')
    expect(inputs.length).toBeGreaterThanOrEqual(3)

    // Trigger change on the first input (basic dailyMessageCap) using native setter for React synthetic event
    await act(async () => {
      const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      nativeSetter.call(inputs[0], '25')
      inputs[0].dispatchEvent(new Event('input', { bubbles: true }))
      inputs[0].dispatchEvent(new Event('change', { bubbles: true }))
    })

    expect(onChangeTierLimit).toHaveBeenCalledWith('basic', 'dailyMessageCap', 25)
  })
})
