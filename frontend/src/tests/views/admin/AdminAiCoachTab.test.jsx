// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(),
  setRemoteAuth: vi.fn(),
}))

import { api } from '@shared/api/api.js'
import AdminAiCoachTab from '@views/admin/tabs/AdminAiCoachTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

describe('AdminAiCoachTab full integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    api.mockResolvedValue({
      config: {
        activeProvider: 'gemini',
        providers: {
          gemini: { key: 'test-gemini-key', model: 'gemini-3.8-flash' },
        },
        tierLimits: {
          basic: { dailyMessageCap: 10, maxTokens: 1024, monthlyCredit: 10000, allowAiCoach: true, allowVoice: false, allowVision: false },
          plus: { dailyMessageCap: 60, maxTokens: 2048, monthlyCredit: 100000, allowAiCoach: true, allowVoice: true, allowVision: true },
          premium: { dailyMessageCap: 200, maxTokens: 4096, monthlyCredit: 500000, allowAiCoach: true, allowVoice: true, allowVision: true },
        },
        maxTokens: 2048,
        temperature: 0.7,
        systemPrompts: {
          activePreset: 'default',
          customPrompt: 'مربی پیش‌فرض بیوپاد',
        },
      },
      planTiers: [
        { id: 'basic', titleFa: 'پایه (رایگان)', badgeFa: 'رایگان' },
        { id: 'plus', titleFa: 'پلاس (پولی)', badgeFa: 'پیشنهادی' },
        { id: 'premium', titleFa: 'پریمیوم (VIP)', badgeFa: 'ویژه' },
      ],
      stats: {
        totalRequestsToday: 180,
        tokensConsumedToday: 52000,
      },
    })

    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders complete advanced AI management page with tier limits, analytics and controls', async () => {
    await act(async () => {
      root.render(<AdminAiCoachTab />)
    })

    // Header
    expect(host.textContent).toContain('مرکز پیشرفته مدیریت هوش مصنوعی')
    // Live Analytics
    expect(host.textContent).toContain('آمار زنده مصرف و سلامت سرویس هوش مصنوعی')
    // Tier limits card
    expect(host.textContent).toContain('مدیریت سقف مصرف، اعتبار و توکن سطوح اشتراک')
    expect(host.textContent).toContain('پایه (رایگان)')
    expect(host.textContent).toContain('پریمیوم (VIP)')
    // Prompt card
    expect(host.textContent).toContain('تنظیمات پرامپت سیستمی و پارامترها')
    // Sandbox card
    expect(host.textContent).toContain('محیط تست و سندباکس زنده هوش مصنوعی')
    // Cost estimator card
    expect(host.textContent).toContain('برآورد هوشمند هزینه‌ها و بودجه‌بندی توکن')
    // Failover Circuit Breaker card
    expect(host.textContent).toContain('کنترل سلامت و سرکیت‌بریکر ارائه‌دهندگان')
    // Guardrails card
    expect(host.textContent).toContain('سیاست‌های ایمنی، گاردریل‌ها و فیلتر ضددوپینگ')
    // Action save button
    expect(host.textContent).toContain('ذخیره تمامی تنظیمات هوش مصنوعی')
  })
})
