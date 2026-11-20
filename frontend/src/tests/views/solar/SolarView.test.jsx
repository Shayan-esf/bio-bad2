// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import { confirmSheet } from '@app/sheets.jsx'
import { api } from '@shared/api/api.js'
import SolarView from '../../../domains/solar/components/SolarView.jsx'

const mockNavigate = vi.fn()
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}))

const mockToast = vi.fn()
vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: mockToast }),
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(async () => ({ ok: true, checkins: [] })),
}))

vi.mock('@app/sheets.jsx', () => ({
  confirmSheet: vi.fn(options => options.onConfirm()),
}))

const shift = days => {
  const d = new Date(todayISO() + 'T12:00:00')
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

let host, root, originalS

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  await setLang('fa')
  originalS = useStore.getState().S
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  mockToast.mockClear()
  mockNavigate.mockClear()
  api.mockReset()
  api.mockResolvedValue({ ok: true, checkins: [] })
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
  useStore.setState({ S: originalS })
})

describe('SolarView', () => {
  it('shows self-declared package meter, remaining sessions, schedule and directory banner in normal mode', async () => {
    useStore.setState({
      S: {
        solar: {
          packageId: 'steady',
          visits: [{ id: 'v1', d: shift(-1), minutes: 12, uv: 5, spf: 30, areas: ['body'] }],
        },
      },
    })

    await act(async () => {
      root.render(<SolarView />)
    })

    expect(host.textContent).toContain('سولار و لوسیون بدن')
    expect(host.textContent).toContain('از ۸ جلسه')
    expect(host.textContent).toContain('۷ جلسه باقی')
    expect(host.textContent).toContain('پکیج خوداظهاری')
    expect(host.textContent).toContain('زمان‌بندی جلسه بعدی')
    expect(host.textContent).not.toContain('انتخاب پکیج جلسات')
    expect(host.textContent).toContain('از سولارهای تحت پوشش بیوپاد استفاده کن')
    expect(host.textContent).toContain('تاریخچه جلسات')

    const cta = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('مشاهده خدمات سولار')
    )
    expect(cta).toBeDefined()

    await act(async () => {
      cta.click()
    })

    expect(mockNavigate).toHaveBeenCalledWith('/solar/services')
  })

  it('shows the approved package meter, remaining sessions and next appointment after coach approves request', async () => {
    api.mockImplementation(async url => {
      if (String(url).includes('/api/coaches/my-request')) {
        return {
          request: {
            id: 'sr1',
            serviceType: 'solar',
            status: 'approved',
            coachId: 'c9',
            coachName: 'مرکز آفتاب',
            packageId: 'pro',
            packageTitle: 'پکیج ۱۲ جلسه',
            price: 940000,
            nextAppointment: {
              id: 'apt1',
              date: shift(1),
              startTime: '18:30',
              deviceName: 'دستگاه ایستاده ۱',
            },
          },
        }
      }
      return { ok: true, checkins: [] }
    })
    useStore.setState({ S: { solar: { packageId: 'starter', visits: [] } } })

    await act(async () => {
      root.render(<SolarView />)
    })

    expect(host.textContent).toContain('مصرف پکیج این ماه')
    expect(host.textContent).toContain('از ۱۲ جلسه')
    expect(host.textContent).toContain('۱۲ جلسه باقی')
    expect(host.textContent).toContain('پکیج مربی مرکز آفتاب')
    expect(host.textContent).toContain('وقت نوبت سولار بعدی')
    expect(host.textContent).toContain('۱۸:۳۰')
    expect(host.textContent).toContain('دستگاه ایستاده ۱')
    expect(host.textContent).toContain('انتخاب پکیج جلسات')
    expect(host.textContent).toContain('پکیج سولار شما')
    expect(host.textContent).toContain('با مربی مرکز آفتاب')
    expect(host.textContent).not.toContain('از سولارهای تحت پوشش بیوپاد استفاده کن')
    expect(useStore.getState().S.solar.packageId).toBe('pro')
  })

  it('keeps the package meter hidden while a solar request is pending', async () => {
    api.mockImplementation(async url => {
      if (String(url).includes('/api/coaches/my-request')) {
        return {
          request: {
            id: 'sr2',
            serviceType: 'solar',
            status: 'pending',
            coachId: 'c9',
            coachName: 'مرکز آفتاب',
            packageId: 'pro',
            packageTitle: 'پکیج ۱۲ جلسه',
            price: 940000,
          },
        }
      }
      return { ok: true, checkins: [] }
    })
    useStore.setState({ S: { solar: { packageId: 'starter', visits: [] } } })

    await act(async () => {
      root.render(<SolarView />)
    })

    expect(host.textContent).toContain('درخواست پکیج سولار تو در صف تایید است')
    expect(host.textContent).not.toContain('مصرف پکیج این ماه')
    expect(host.textContent).not.toContain('انتخاب پکیج جلسات')
  })

  it('logs a session into the store and shows it in history', async () => {
    useStore.setState({ S: { solar: { packageId: 'steady', visits: [] } } })

    await act(async () => {
      root.render(<SolarView />)
    })

    const logButton = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('ثبت جلسه امروز')
    )
    expect(logButton).toBeDefined()

    await act(async () => {
      logButton.click()
    })

    const visits = useStore.getState().S.solar.visits
    expect(visits).toHaveLength(1)
    expect(visits[0].minutes).toBe(12)
    expect(visits[0].spf).toBe(30)
    expect(mockToast).toHaveBeenCalled()
    expect(host.textContent).toContain('دقیقه')
  })

  it('shows the skin improvement trend and removes a session from history', async () => {
    useStore.setState({
      S: {
        solar: {
          packageId: 'steady',
          visits: [
            { id: 'new', d: shift(-1), minutes: 10, uv: 5, spf: 30, areas: ['body'], skin: 5 },
            { id: 'old', d: shift(-8), minutes: 10, uv: 5, spf: 30, areas: ['body'], skin: 3 },
          ],
        },
      },
    })

    await act(async () => {
      root.render(<SolarView />)
    })

    expect(host.textContent).toContain('بهبود رنگ پوست')
    expect(host.textContent).toContain('درخشان')
    expect(host.textContent).toContain('+۲')

    const deleteButton = Array.from(host.querySelectorAll('button')).find(button =>
      button.getAttribute('aria-label') === 'حذف این جلسه'
    )
    expect(deleteButton).toBeDefined()

    await act(async () => {
      deleteButton.click()
    })

    expect(confirmSheet).toHaveBeenCalledWith(expect.objectContaining({ danger: true }))
    expect(useStore.getState().S.solar.visits.map(v => v.id)).toEqual(['old'])
  })

  it('turns the session reminder on and reveals the time field', async () => {
    useStore.setState({ S: { solar: { packageId: 'steady', visits: [] } } })

    await act(async () => {
      root.render(<SolarView />)
    })

    expect(host.textContent).toContain('یادآور خاموش')

    const pill = Array.from(host.querySelectorAll('button')).find(button =>
      button.textContent.includes('یادآور خاموش')
    )
    expect(pill).toBeDefined()

    await act(async () => {
      pill.click()
    })

    expect(useStore.getState().S.solar.reminder).toEqual({ on: true, time: '18:00' })
    expect(host.querySelector('input[type="time"]')).not.toBeNull()
  })

  it('shows the coach name, the coach price and the coach pick in the package section', async () => {
    useStore.setState({ S: { solar: { packageId: 'steady', visits: [] } } })
    api.mockResolvedValueOnce({
      ok: true,
      solarProgram: {
        sessionsPerWeek: 2,
        minutesPerSession: 12,
        uvMax: 7,
        lotionSpf: 30,
        packageId: 'pro',
        prices: { steady: 750000 },
        coachName: 'استاد امینی',
      },
    })

    await act(async () => {
      root.render(<SolarView />)
    })

    expect(host.textContent).toContain('قیمت‌های مربی استاد امینی')
    expect(host.textContent).toContain('۷۵۰,۰۰۰')
    expect(host.textContent).toContain('۳۹۰,۰۰۰')
    expect(host.textContent).not.toContain('۶۹۰,۰۰۰')
    expect(host.textContent).toContain('پیشنهاد مربی')
    expect(host.textContent).toContain('با مربی استاد امینی')
    expect(host.textContent).not.toContain('۱۲٪ تخفیف')
  })

  it('adopts the coach package as the active package and shows the coach discount', async () => {
    useStore.setState({ S: { solar: { packageId: 'starter', visits: [] } } })
    api.mockResolvedValueOnce({
      ok: true,
      solarProgram: {
        sessionsPerWeek: 2,
        minutesPerSession: 12,
        packageId: 'steady',
        prices: { steady: 552000 },
        coachName: 'استاد امینی',
      },
    })

    await act(async () => {
      root.render(<SolarView />)
    })

    expect(useStore.getState().S.solar.packageId).toBe('steady')
    expect(host.textContent).toContain('پکیج سولار شما')
    expect(host.textContent).toContain('تخفیف مربی ۲۰٪')
  })
})
