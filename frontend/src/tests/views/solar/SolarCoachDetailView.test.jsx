// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { useStore } from '@store/core/useStore.js'
import { api } from '@shared/api/api.js'
import SolarCoachDetailView from '../../../views/solar/SolarCoachDetailView.jsx'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
  useParams: () => ({ id: 'c1' }),
}))

const mockToast = vi.fn()
vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: mockToast }),
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(),
}))

const COACH = {
  id: 'c1',
  name: 'مرکز آفتاب',
  specialty: 'سولاریوم و مراقبت پوست',
  location: 'تهران',
  bio: 'مرکز تخصصی برنزه‌سازی ایمن با دستگاه‌های توربو و کلاژن.',
  solarEnabled: true,
  solarPublic: true,
}

let host, root, originalS

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await setLang('fa')
  originalS = useStore.getState().S
  useStore.setState({ S: { solar: { packageId: 'steady', visits: [] } } })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mockNavigate.mockClear()
  mockToast.mockClear()
  api.mockReset()
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
  useStore.setState({ S: originalS })
})

const mockCoach = (request = null) => {
  api.mockImplementation(async url => {
    if (String(url).includes('/api/coaches/my-request')) return { request }
    if (String(url).includes('/api/coaches/c1')) return { coach: COACH }
    return { ok: true }
  })
}

describe('SolarCoachDetailView', () => {
  it('shows the approved solar profile and opens the package request sheet', async () => {
    mockCoach()

    await act(async () => {
      root.render(<SolarCoachDetailView />)
    })

    expect(api).toHaveBeenCalledWith('/api/coaches/c1?solar=1')
    expect(host.textContent).toContain('پروفایل سولار تاییدشده')
    expect(host.textContent).toContain('مرکز آفتاب')
    expect(host.textContent).toContain('پکیج‌های سولار')
    expect(host.textContent).toContain('دستگاه‌ها و سانس‌ها')

    const requestButton = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('ثبت درخواست پکیج ۸ جلسه')
    )
    expect(requestButton).toBeDefined()

    await act(async () => {
      requestButton.click()
    })

    expect(host.textContent).toContain('نام و نام خانوادگی')
    expect(host.textContent).toContain('شماره موبایل')
    expect(host.textContent).toContain('ثبت درخواست پکیج')
  })

  it('shows the active package meter when this coach approved the request', async () => {
    mockCoach({
      id: 'r1',
      serviceType: 'solar',
      status: 'approved',
      coachId: 'c1',
      coachName: 'مرکز آفتاب',
      packageId: 'steady',
      packageTitle: 'پکیج ۸ جلسه',
      price: 690000,
    })

    await act(async () => {
      root.render(<SolarCoachDetailView />)
    })

    expect(host.textContent).toContain('پکیج فعال شما · پکیج ۸ جلسه')
    expect(host.textContent).toContain('از ۸ جلسه این ماه')
    expect(host.textContent).toContain('مشاهده پکیج و ثبت جلسه')
    expect(host.textContent).not.toContain('ثبت درخواست پکیج ۸ جلسه')
  })

  it('shows the pending state instead of a second request', async () => {
    mockCoach({
      id: 'r2',
      serviceType: 'solar',
      status: 'pending',
      coachId: 'c1',
      coachName: 'مرکز آفتاب',
      packageId: 'steady',
      packageTitle: 'پکیج ۸ جلسه',
    })

    await act(async () => {
      root.render(<SolarCoachDetailView />)
    })

    expect(host.textContent).toContain('درخواست پکیج تو برای این مرکز در صف تایید مربی است')
    expect(host.textContent).toContain('در انتظار تایید مربی')
  })

  it('hides a coach the admin has not published', async () => {
    api.mockImplementation(async url => {
      if (String(url).includes('/api/coaches/my-request')) return { request: null }
      throw new Error('Coach not found')
    })

    await act(async () => {
      root.render(<SolarCoachDetailView />)
    })

    expect(host.textContent).toContain('این پروفایل سولار در دسترس نیست')
  })
})
