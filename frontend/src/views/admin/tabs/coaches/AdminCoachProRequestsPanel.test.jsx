// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import AdminCoachProRequestsPanel from './AdminCoachProRequestsPanel.jsx'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn() }))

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

describe('AdminCoachProRequestsPanel', () => {
  it('renders pending requests and allows approval', async () => {
    const mockRequests = [
      {
        id: 'csr_1',
        coachId: 'c1',
        coachName: 'سارا احمدی',
        coachPhone: '09123456789',
        cycle: 'monthly',
        amount: 290000,
        refNumber: 'TX-777',
        status: 'pending',
        createdAt: new Date().toISOString(),
        receiptImage: 'data:image/png;base64,img',
      },
    ]

    api.mockImplementation((url, opts) => {
      if (url.includes('/api/admin/coach-subscriptions/requests')) {
        return Promise.resolve({ ok: true, requests: mockRequests })
      }
      if (url.includes('/api/admin/coach-subscriptions/review')) {
        return Promise.resolve({ ok: true })
      }
      return Promise.resolve({ ok: true })
    })

    const toast = vi.fn()
    const onRefresh = vi.fn()

    await act(async () => {
      root.render(<AdminCoachProRequestsPanel toast={toast} onRefresh={onRefresh} />)
    })

    expect(host.textContent).toContain('صف واریزی‌های کارت‌به‌کارت PRO')
    expect(host.textContent).toContain('سارا احمدی')
    expect(host.textContent).toContain('TX-777')
    expect(host.textContent).toContain('تایید و فعال‌سازی PRO')

    const approveBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('تایید و فعال‌سازی PRO'))
    expect(approveBtn).toBeTruthy()

    await act(async () => {
      approveBtn.click()
    })

    expect(api).toHaveBeenCalledWith('/api/admin/coach-subscriptions/review', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ requestId: 'csr_1', action: 'approve' }),
    }))
  })

  it('allows rejecting a request with a reason', async () => {
    const mockRequests = [
      {
        id: 'csr_2',
        coachId: 'c2',
        coachName: 'رضا محمدی',
        cycle: 'halfYear',
        amount: 1450000,
        refNumber: 'TX-888',
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
    ]

    api.mockImplementation((url, opts) => {
      if (url.includes('/api/admin/coach-subscriptions/requests')) {
        return Promise.resolve({ ok: true, requests: mockRequests })
      }
      if (url.includes('/api/admin/coach-subscriptions/review')) {
        return Promise.resolve({ ok: true })
      }
      return Promise.resolve({ ok: true })
    })

    const toast = vi.fn()
    await act(async () => {
      root.render(<AdminCoachProRequestsPanel toast={toast} />)
    })

    const rejectBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('رد فیش'))
    expect(rejectBtn).toBeTruthy()

    await act(async () => {
      rejectBtn.click()
    })

    expect(host.textContent).toContain('تایید رد')

    const confirmRejectBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('تایید رد'))
    await act(async () => {
      confirmRejectBtn.click()
    })

    expect(api).toHaveBeenCalledWith('/api/admin/coach-subscriptions/review', expect.objectContaining({
      method: 'POST',
      body: expect.stringContaining('"action":"reject"'),
    }))
  })
})
