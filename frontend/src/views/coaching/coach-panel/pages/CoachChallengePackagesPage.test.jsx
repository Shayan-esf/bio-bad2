// @vitest-environment happy-dom
// The studio has two sources: the coach's own submissions (grouped by review status) and the
// admin's ready templates. A published coach package carries a coachId and must never show up
// as an admin template.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachChallengePackagesPage from './CoachChallengePackagesPage.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({
  api: vi.fn(),
  navigate: vi.fn(),
  toast: vi.fn(),
  setSearchParams: vi.fn(),
  search: '',
}))

vi.mock('@shared/api/api.js', () => ({ api: mocks.api }))
vi.mock('@app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))
vi.mock('react-router-dom', () => ({
  useNavigate: () => mocks.navigate,
  useSearchParams: () => [new URLSearchParams(mocks.search), mocks.setSearchParams],
}))
vi.mock('@store/ui/useUI.js', () => {
  const snap = { toast: mocks.toast }
  const useUI = selector => (selector ? selector(snap) : snap)
  useUI.getState = () => snap
  return { useUI }
})

const mine = [
  {
    id: 'sub_appr',
    title: 'پکیج کات پیشرفته',
    subtitle: 'چالش اختصاصی مربی',
    status: 'approved',
    price: 250000,
    daysPerWeek: 4,
    sessionMinutes: 35,
    category: 'fat_loss',
    categoryLabel: 'چربی‌سوزی و کات',
    image: '/cover-appr.jpg',
  },
  {
    id: 'sub_pend',
    title: 'پکیج حجم در انتظار',
    subtitle: 'در صف بررسی',
    status: 'pending',
    price: 300000,
    daysPerWeek: 5,
    sessionMinutes: 45,
    category: 'hypertrophy',
    categoryLabel: 'حجم و هایپرتروفی',
    image: '/cover-pend.jpg',
  },
  {
    id: 'sub_rej',
    title: 'پکیج نیازمند اصلاح',
    subtitle: 'برگشت خورده',
    status: 'rejected',
    price: 0,
    daysPerWeek: 3,
    sessionMinutes: 30,
    category: 'core',
    categoryLabel: 'فرم‌دهی شکم و پهلو',
    image: '/cover-rej.jpg',
    adminNote: 'عنوان را واضح‌تر کن',
  },
]

const catalog = [
  {
    id: 'ch30_admin_ready',
    title: 'قالب آماده چربی‌سوزی',
    subtitle: 'قالب رسمی ادمین',
    category: 'fat_loss',
    categoryLabel: 'چربی‌سوزی و کات',
    daysPerWeek: 4,
    sessionMinutes: 30,
    level: 'متوسط',
    price: 0,
    image: '/cover-admin.jpg',
    highlights: ['۴ جلسه در هفته', 'بدون تجهیزات'],
    participantsCount: 1200,
  },
  {
    id: 'ch30_other_coach',
    title: 'پکیج مربی دیگر',
    coachId: 'coach_2',
    image: '/cover-other.jpg',
  },
  {
    id: 'ch30_hidden',
    title: 'قالب پنهان',
    active: false,
    image: '/cover-hidden.jpg',
  },
]

let server

function renderPage() {
  return act(async () => {
    root.render(<CoachChallengePackagesPage ct={ct} />)
  })
}

async function flush() {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0))
  })
}

let host
let root
const ct = { activeCoach: { id: 'coach_1' }, user: { id: 'u1', name: 'مربی تست' }, toast: mocks.toast }

beforeEach(() => {
  server = { mine: [...mine], catalog: [...catalog] }
  mocks.search = ''
  mocks.api.mockImplementation(path => {
    if (String(path).startsWith('/api/coach/thirty-day-challenges?')) {
      return Promise.resolve({ submissions: server.mine })
    }
    if (path === '/api/thirty-day-challenges') {
      return Promise.resolve({ challenges: server.catalog })
    }
    return Promise.resolve({})
  })
  mocks.toast.mockClear()
  mocks.navigate.mockClear()
  mocks.setSearchParams.mockClear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

const buttonByText = text =>
  [...document.querySelectorAll('button')].find(button => button.textContent.includes(text))

describe('CoachChallengePackagesPage', () => {
  it('groups the coach submissions by review status', async () => {
    await renderPage()
    await flush()

    expect(mocks.api).toHaveBeenCalledWith('/api/coach/thirty-day-challenges?coachId=coach_1')
    expect(mocks.api).toHaveBeenCalledWith('/api/thirty-day-challenges')

    const groupTitles = [...document.querySelectorAll('h2')].map(node => node.textContent)
    expect(groupTitles).toContain('منتشرشده')
    expect(groupTitles).toContain('در انتظار تایید')
    expect(groupTitles).toContain('نیازمند اصلاح')

    expect(document.body.textContent).toContain('پکیج کات پیشرفته')
    expect(document.body.textContent).toContain('پکیج حجم در انتظار')
    expect(document.body.textContent).toContain('پکیج نیازمند اصلاح')
    expect(document.body.textContent).toContain('عنوان را واضح‌تر کن')
    expect(document.body.textContent).not.toContain('قالب آماده چربی‌سوزی')
  })

  it('offers only active admin templates, not published packages from other coaches', async () => {
    await renderPage()
    await flush()

    act(() => buttonByText('پکیج‌های آماده').click())

    expect(document.body.textContent).toContain('قالب آماده چربی‌سوزی')
    expect(document.body.textContent).toContain('قالب آماده ادمین')
    expect(document.body.textContent).not.toContain('پکیج مربی دیگر')
    expect(document.body.textContent).not.toContain('قالب پنهان')
  })

  it('seeds the package form from an admin template', async () => {
    await renderPage()
    await flush()

    act(() => buttonByText('پکیج‌های آماده').click())
    act(() => buttonByText('استفاده و شخصی‌سازی').click())

    expect(document.body.textContent).toContain('ساخت پکیج از قالب آماده')
    expect(document.body.textContent).toContain('این پکیج از قالب آماده «قالب آماده چربی‌سوزی» شروع شده')

    const titleInput = document.querySelector('input[placeholder*="مثال: چالش"]')
    expect(titleInput?.value).toBe('قالب آماده چربی‌سوزی')
  })

  it('opens on the ready library when the coach has no packages yet', async () => {
    server.mine = []
    await renderPage()
    await flush()

    expect(document.body.textContent).toContain('قالب آماده چربی‌سوزی')
    expect(document.body.textContent).not.toContain('هنوز پکیجی نساخته‌ای')
  })

  it('opens the creation form when another surface links in with ?new=1', async () => {
    mocks.search = 'new=1'
    await renderPage()
    await flush()

    expect(document.body.textContent).toContain('ساخت پکیج چالش ۳۰ روزه')
    expect(mocks.setSearchParams).toHaveBeenCalled()
  })
})
