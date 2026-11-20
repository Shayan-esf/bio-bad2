// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import CoachPackagesPage from './CoachPackagesPage.jsx'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn() }))

const payload = {
  ok: true,
  subscription: { tier: 'pay_per_send', expiresAt: null, quota: {} },
  traineeCount: 3,
  config: { festival: { active: false }, freeQuota: { trainees: 10 } },
}

let host, root

beforeAll(async () => { await setLang('fa') })
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  api.mockReset()
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const render = async data => {
  api.mockResolvedValue(data || payload)
  await act(async () => { root.render(<CoachPackagesPage ct={{ toast: vi.fn(), activeCoach: {} }} />) })
}

describe('CoachPackagesPage free trainee cap', () => {
  it('shows the free plan trainee cap and how much of it is used', async () => {
    await render()
    const text = host.textContent
    expect(text).toContain('۱۰ شاگرد رایگان')
    expect(text).toContain('تا ۱۰ شاگرد رایگان')
    expect(text).toContain('سقف شاگردان رایگان')
    expect(text).toContain('شاگردان فعال')
    expect(text).toContain('۳ از ۱۰')
  })

  it('honours an admin-configured cap', async () => {
    await render({ ...payload, traineeCount: 1, config: { festival: { active: false }, freeQuota: { trainees: 4 } } })
    expect(host.textContent).toContain('۴ شاگرد رایگان')
    expect(host.textContent).toContain('۱ از ۴')
  })

  it('omits the free cap bar for a PRO coach', async () => {
    await render({ ...payload, subscription: { tier: 'pro', expiresAt: null, quota: {} } })
    expect(host.textContent).not.toContain('سقف شاگردان رایگان')
  })

  it('offers the dedicated branded app and opens the Telegram brief', async () => {
    await render()
    expect(host.textContent).toContain('اپ اختصاصی با نام و نشان خودت')
    expect(host.textContent).toContain('فروشگاه اختصاصی')

    const cta = [...host.querySelectorAll('a')].find(a => a.textContent.includes('دریافت پیشنهاد'))
    expect(cta).toBeTruthy()
    expect(cta.getAttribute('href').startsWith('https://t.me/shayanesfd')).toBe(true)
    expect(cta.getAttribute('target')).toBe('_blank')
  })

  it('displays pending request banner when a PRO request is pending review', async () => {
    api.mockImplementation(url => {
      if (url.includes('/api/coach/subscription/my-request')) {
        return Promise.resolve({
          ok: true,
          request: {
            id: 'req_123',
            status: 'pending',
            cycle: 'monthly',
            amount: 290000,
            refNumber: 'TX-5555',
            receiptImage: 'data:image/png;base64,sample'
          }
        })
      }
      return Promise.resolve(payload)
    })
    await act(async () => { root.render(<CoachPackagesPage ct={{ toast: vi.fn(), activeCoach: {} }} />) })
    expect(host.textContent).toContain('درخواست اشتراک PRO در صف بررسی ادمین است')
    expect(host.textContent).toContain('TX-5555')
    expect(host.textContent).toContain('لغو درخواست')
  })

  it('displays rejected banner when PRO request was rejected', async () => {
    api.mockImplementation(url => {
      if (url.includes('/api/coach/subscription/my-request')) {
        return Promise.resolve({
          ok: true,
          request: {
            id: 'req_123',
            status: 'rejected',
            rejectReason: 'تصویر ناخوانا است',
            refNumber: 'TX-9999'
          }
        })
      }
      return Promise.resolve(payload)
    })
    await act(async () => { root.render(<CoachPackagesPage ct={{ toast: vi.fn(), activeCoach: {} }} />) })
    expect(host.textContent).toContain('درخواست ارتقا شما تایید نشد')
    expect(host.textContent).toContain('تصویر ناخوانا است')
  })
})
