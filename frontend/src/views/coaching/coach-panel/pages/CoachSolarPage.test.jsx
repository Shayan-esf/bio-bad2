// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { todayISO } from '@shared/lib/i18n/format.js'
import { api } from '@shared/api/api.js'
import CoachSolarPage from './CoachSolarPage.jsx'

const mockToast = vi.fn()
vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: mockToast }),
}))

vi.mock('@shared/api/api.js', () => ({
  api: vi.fn(async () => ({ ok: true, trainees: [] })),
}))

vi.mock('../dossier/SolarProgramSheet.jsx', () => ({
  default: ({ trainee }) => <div data-testid="solar-sheet">sheet:{trainee.name}</div>,
}))

const shift = days => {
  const d = new Date(todayISO() + 'T12:00:00')
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const ct = overrides => ({
  activeCoach: { id: 'c1', name: 'استاد امینی', solarEnabled: true },
  ghostCoach: null,
  user: { coachId: 'c1' },
  toast: mockToast,
  ...overrides,
})

let host, root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  mockToast.mockClear()
  api.mockReset()
  api.mockResolvedValue({ ok: true, trainees: [] })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('CoachSolarPage', () => {
  it('blocks the desk when the solar service is not enabled', async () => {
    await act(async () => {
      root.render(<CoachSolarPage ct={ct({ activeCoach: { id: 'c1', solarEnabled: false }, user: {} })} />)
    })
    expect(host.textContent).toContain('سرویس سولار فعال نیست')
    expect(api).not.toHaveBeenCalled()
  })

  it('loads the coach trainees and shows their remaining sessions', async () => {
    api.mockResolvedValue({
      ok: true,
      trainees: [
        {
          id: 't1',
          name: 'سهراب مرادی',
          initials: 'سم',
          solar: {
            packageId: 'steady',
            visits: [{ id: 'v1', d: shift(-1), minutes: 12, uv: 5, spf: 30, areas: ['body'] }],
          },
          program: { packageId: 'pro' },
        },
      ],
    })

    await act(async () => {
      root.render(<CoachSolarPage ct={ct()} />)
    })

    expect(api).toHaveBeenCalledWith('/api/coach/solar-overview?coachId=c1')
    expect(host.textContent).toContain('میز سولار و لوسیون')
    expect(host.textContent).toContain('سهراب مرادی')
    expect(host.textContent).toContain('جلسه باقی')
    expect(host.textContent).toContain('برنامه مربی: پکیج ۱۲ جلسه')
  })

  it('opens the programme sheet for a trainee', async () => {
    api.mockResolvedValue({
      ok: true,
      trainees: [{ id: 't1', name: 'سهراب مرادی', initials: 'سم', solar: null, program: null }],
    })

    await act(async () => {
      root.render(<CoachSolarPage ct={ct()} />)
    })

    const button = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('برنامه و قیمت‌ها')
    )
    await act(async () => {
      button.click()
    })

    expect(host.querySelector('[data-testid="solar-sheet"]').textContent).toContain('سهراب مرادی')
  })

  it('switches to timesheet tab and displays time sheet grid', async () => {
    api.mockImplementation(async url => {
      if (url.includes('/api/coach/solar/timesheet')) {
        return {
          ok: true,
          devices: [{ id: 'device_stand_1', name: 'دستگاه ایستاده ۱' }],
          appointments: [],
        }
      }
      return { ok: true, trainees: [{ id: 't1', name: 'سهراب مرادی', initials: 'سم' }] }
    })

    await act(async () => {
      root.render(<CoachSolarPage ct={ct()} />)
    })

    const timesheetTabBtn = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('شیت تایم و نوبت‌دهی')
    )
    expect(timesheetTabBtn).toBeTruthy()

    await act(async () => {
      timesheetTabBtn.click()
    })

    expect(host.textContent).toContain('همه دستگاه‌ها')
    expect(host.textContent).toContain('+ نوبت جدید')
  })
})