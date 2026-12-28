// @vitest-environment happy-dom
// The coach's door on Today: who sees it, what it counts, and that the whole card opens the
// panel. An athlete must never see it, and an admin without a ghost coach must not be handed
// another coach's roster (the endpoints answer with everything when coachId is empty).
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const navigated = []
vi.mock('react-router-dom', () => ({ useNavigate: () => path => navigated.push(path) }))

const session = { user: null, S: null }
vi.mock('@store/core/useStore.js', () => ({ useStore: selector => selector(session) }))

const api = vi.fn()
vi.mock('@shared/api/api.js', () => ({ api: (...args) => api(...args) }))

import CoachPanelEntryCard from './CoachPanelEntryCard.jsx'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { GHOST_COACH_KEY } from '@domains/coaching/lib/trainer/trainer.js'

const TRAINEES = [
  { id: 't1', name: 'سهراب', membershipTier: 'private', churnRiskLevel: 'low', daysSinceLastSession: 1, planExpiryDays: 20 },
  { id: 't2', name: 'نیما', membershipTier: 'semi_private', churnRiskLevel: 'critical', daysSinceLastSession: 9, planExpiryDays: 3 },
]
const REQUESTS = [{ id: 'r1', status: 'pending' }, { id: 'r2', status: 'approved' }, { id: 'r3', status: 'pending' }]
const DIRECTORY = { coaches: [{ id: 'c1', status: 'verified' }], coachUsers: [{ id: 'u1' }] }

let host, root
beforeEach(async () => {
  await setLang('fa')
  navigated.length = 0
  api.mockReset()
  api.mockImplementation(path => Promise.resolve(
    path.startsWith('/api/coach/my-trainees') ? { trainees: TRAINEES }
      : path.startsWith('/api/admin/coaches') ? DIRECTORY
        : { requests: REQUESTS }
  ))
  session.user = { id: 'u1', name: 'شایان', role: 'coach', coachId: 'c1' }
  session.S = { trainer: { trainees: [], classes: [{ id: 'cls_1' }, { id: 'cls_2' }] } }
  localStorage.removeItem(GHOST_COACH_KEY)
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const mount = async () => { await act(async () => { root.render(<CoachPanelEntryCard />) }) }
const card = () => host.querySelector('button')
const stats = () => [...host.querySelectorAll('.grid > span')].map(s => s.textContent)

describe('CoachPanelEntryCard', () => {
  it('stays out of an athlete’s Today entirely', async () => {
    session.user = { id: 'u2', name: 'ورزشکار', role: 'athlete' }
    await mount()
    expect(host.innerHTML).toBe('')
    expect(api).not.toHaveBeenCalled()
  })

  it('shows the coach their roster, requests, urgent items and classes', async () => {
    await mount()
    expect(host.textContent).toContain('پنل مربی · شایان')
    expect(host.textContent).not.toContain('حساب مربی')
    expect(stats()).toEqual(['۲شاگرد', '۲درخواست', '۱اقدام فوری', '۲سانس'])
    expect(host.textContent).toContain('نیما')
    expect(host.textContent).toContain('۹ روز بدون ثبت تمرین')
    expect(card().getAttribute('aria-label')).toContain('ورود و بررسی ۱ مورد فوری')
  })

  it('opens the coach panel from the card itself', async () => {
    await mount()
    await act(async () => { card().click() })
    expect(navigated).toEqual(['/coach/trainees'])
  })

  it('asks the server for this coach only', async () => {
    await mount()
    expect(api.mock.calls.map(c => c[0])).toEqual([
      '/api/coach/my-trainees?coachId=c1',
      '/api/coach/requests?coachId=c1',
    ])
  })

  it('invites the first trainee when the roster is empty', async () => {
    api.mockImplementation(path => Promise.resolve(
      path.startsWith('/api/coach/my-trainees') ? { trainees: [] } : { requests: [] }
    ))
    session.S = { trainer: { trainees: [], classes: [] } }
    await mount()
    expect(host.textContent).toContain('اولین شاگرد را اضافه کن')
    expect(stats()).toEqual(['۰شاگرد', '۰درخواست', '۰اقدام فوری', '۰سانس'])
  })

  it('falls back to the local roster when the server does not answer', async () => {
    api.mockImplementation(() => Promise.reject(new Error('offline')))
    session.S = { trainer: { trainees: TRAINEES, classes: [{ id: 'cls_1' }] } }
    await mount()
    expect(stats()).toEqual(['۲شاگرد', '۰درخواست', '۱اقدام فوری', '۱سانس'])
    await act(async () => { card().click() })
    expect(navigated).toEqual(['/coach/trainees'])
  })

  it('names the ghost coach and reads their roster', async () => {
    localStorage.setItem(GHOST_COACH_KEY, JSON.stringify({ id: 'c9', name: 'مربی احمدی' }))
    session.user = { id: 'u3', name: 'شایان', admin: true }
    await mount()
    expect(host.textContent).toContain('پنل مربی · مربی احمدی')
    expect(host.textContent).not.toContain('حالت گوست')
    expect(api.mock.calls[0][0]).toBe('/api/coach/my-trainees?coachId=c9')
  })

  it('keeps the admin door short and opens the admin panel', async () => {
    session.user = { id: 'u3', name: 'شایان', admin: true }
    await mount()
    expect(host.textContent).toContain('پنل مربیان')
    expect(host.textContent).not.toContain('دسترسی ادمین')
    expect(host.textContent).not.toContain('مدیریت مربیان · ورود به پنل هر مربی')
    expect(host.textContent).not.toContain('صف بررسی ادمین')
    expect(stats()).toEqual(['۱مربی', '۰در انتظار', '۱دادهٔ واقعی'])
    expect(api.mock.calls.map(c => c[0])).toEqual(['/api/admin/coaches'])
    await act(async () => { card().click() })
    expect(navigated).toEqual(['/admin?tab=coaches'])
  })

  it('names each trainee once and folds the rest into a counter', async () => {
    api.mockImplementation(path => Promise.resolve(
      path.startsWith('/api/coach/my-trainees') ? { trainees: [
        { id: 'a', name: 'آرمان', churnRiskLevel: 'critical', daysSinceLastSession: 9, planExpiryDays: 2, hasPendingCheckin: true },
        { id: 'b', name: 'بهنام', hasPendingCheckin: true },
        { id: 'c', name: 'سارا', planExpiryDays: 3 },
      ] } : path.startsWith('/api/admin/coaches') ? DIRECTORY : { requests: REQUESTS }
    ))
    await mount()
    const rows = [...host.querySelectorAll('.rounded-2xl.flex-col > span.flex')]
    expect(rows).toHaveLength(2)
    expect(rows[0].textContent).toContain('آرمان')
    expect(rows[0].textContent).toContain('۹ روز بدون ثبت تمرین')
    expect(rows[1].textContent).toContain('بهنام')
    expect(host.textContent).toContain('+۲ مورد دیگر')
  })

  it('stays calm when nothing waits', async () => {
    api.mockImplementation(path => Promise.resolve(
      path.startsWith('/api/coach/my-trainees')
        ? { trainees: [{ id: 't1', name: 'سهراب', churnRiskLevel: 'low', daysSinceLastSession: 1, planExpiryDays: 20 }] }
        : { requests: [] }
    ))
    await mount()
    expect(host.textContent).toContain('همه‌چیز در مسیر')
    expect(host.textContent).toContain('مورد فوری برای امروز نیست')
    expect(card().getAttribute('aria-label')).toContain('ورود به پنل مربی')
    expect(host.textContent).not.toContain('مورد دیگر')
  })

  it('calls the admin to approve waiting profiles', async () => {
    api.mockImplementation(path => Promise.resolve(
      path.startsWith('/api/admin/coaches')
        ? { coaches: [{ id: 'c1', status: 'pending' }, { id: 'c2', status: 'verified', hasPendingUpdate: true }], coachUsers: [{ id: 'u1' }, { id: 'u2' }, { id: 'u3' }] }
        : { requests: [] }
    ))
    session.user = { id: 'u3', name: 'شایان', admin: true }
    await mount()
    expect(stats()).toEqual(['۳مربی', '۲در انتظار', '۱دادهٔ واقعی'])
    expect(card().getAttribute('aria-label')).toContain('بررسی ۲ پروفایل منتظر')
    await act(async () => { card().click() })
    expect(navigated).toEqual(['/admin?tab=coaches'])
  })
})
