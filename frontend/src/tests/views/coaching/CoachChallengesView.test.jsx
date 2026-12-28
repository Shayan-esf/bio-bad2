// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '../../../shared/lib/i18n/i18n.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const CATALOG = [
  { id: 'mine1', coachId: 'c1', title: 'چالش کات مربی', subtitle: 'کاهش چربی', category: 'fat_loss', categoryLabel: 'چربی‌سوزی', badge: 'محبوب', level: 'متوسط', durationDays: 30, daysPerWeek: 4, sessionMinutes: 35, equipment: 'دمبل', price: 0, participantsCount: 120, image: 'https://img/a.jpg', accentColor: '#f59e0b', tags: ['HIIT'], highlights: ['نکته اول', 'نکته دوم'] },
  { id: 'mine2', coachId: 'c1', title: 'چالش حجم مربی', subtitle: 'هایپرتروفی', category: 'hypertrophy', categoryLabel: 'حجم', durationDays: 30, daysPerWeek: 5, sessionMinutes: 45, price: 98000, participantsCount: 80, image: 'https://img/b.jpg', highlights: [] },
  { id: 'hidden', coachId: 'c1', active: false, title: 'چالش مخفی‌شده', durationDays: 30, daysPerWeek: 3, sessionMinutes: 20, image: 'https://img/h.jpg' },
  { id: 'other', coachId: 'c2', title: 'چالش مربی دیگر', durationDays: 30, daysPerWeek: 3, sessionMinutes: 20, image: 'https://img/c.jpg' },
]

const navigated = []
vi.mock('react-router-dom', () => ({
  useNavigate: () => path => navigated.push(path),
  Link: ({ to, children, ...rest }) => <a href={to} {...rest}>{children}</a>,
}))

const profileState = { coach: { id: 'c1', name: 'استاد امینی' }, loading: false, isFa: true }
vi.mock('../../../views/coaching/coach-profile/useCoachProfile.js', () => ({
  useCoachProfile: () => profileState,
}))

vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn(() => Promise.resolve({ challenges: CATALOG.map(c => ({ ...c })) })),
}))

vi.mock('../../../domains/today/features/thirty-day-challenges/index.js', async () => {
  const { useState } = await import('react')
  return {
    ThirtyDayChallengeFlow: ({ challenge, close }) => {
      const [joined, setJoined] = useState(false)
      return joined ? (
        <div data-testid="detail">جزئیات {challenge.title}</div>
      ) : (
        <div data-testid="presentation">
          معرفی {challenge.title}
          <button type="button" onClick={() => setJoined(true)}>شرکت در چالش</button>
          <button type="button" onClick={close}>بازگشت</button>
        </div>
      )
    },
  }
})

import CoachChallengesView from '../../../views/coaching/CoachChallengesView.jsx'

describe('CoachChallengesView', () => {
  let host, root
  beforeEach(async () => {
    await setLang('fa')
    navigated.length = 0
    profileState.coach = { id: 'c1', name: 'استاد امینی' }
    profileState.loading = false
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  })
  afterEach(async () => { act(() => root.unmount()); host.remove(); await setLang('en') })

  const mount = async () => { await act(async () => { root.render(<CoachChallengesView />) }) }

  it('lists only this coach’s active challenges with cover, meta and highlights', async () => {
    await mount()
    expect(host.textContent).toContain('چالش‌های ۳۰ روزه استاد امینی')
    expect(host.textContent).toContain('چالش کات مربی')
    expect(host.textContent).toContain('چالش حجم مربی')
    expect(host.textContent).not.toContain('چالش مخفی‌شده')
    expect(host.textContent).not.toContain('چالش مربی دیگر')
    expect(host.textContent).toContain('۳۰ روز')
    expect(host.textContent).toContain('۹۸۰۰۰ تومان')
    expect(host.textContent).toContain('رایگان')
    expect(host.querySelectorAll('li')).toHaveLength(2)
    expect(host.textContent).toContain('۲ چالش فعال')
  })

  it('summarizes participants and average session length across the coach’s challenges', async () => {
    await mount()
    expect(host.textContent).toContain('۲۰۰')
    expect(host.textContent).toContain('~۴۰ دقیقه')
  })

  it('opens the presentation first and the day plan only after joining', async () => {
    await mount()
    const card = [...host.querySelectorAll('[role="button"]')].find(el => el.textContent.includes('چالش حجم مربی'))
    await act(async () => { card.click(); await new Promise(r => setTimeout(r, 0)) })
    expect(host.querySelector('[data-testid="presentation"]').textContent).toContain('معرفی چالش حجم مربی')
    expect(host.querySelector('[data-testid="detail"]')).toBeNull()
    const join = [...host.querySelector('[data-testid="presentation"]').querySelectorAll('button')].find(b => b.textContent.includes('شرکت در چالش'))
    await act(async () => { join.click() })
    expect(host.querySelector('[data-testid="detail"]').textContent).toContain('جزئیات چالش حجم مربی')
  })

  it('links back to the full coach profile', async () => {
    await mount()
    const link = [...host.querySelectorAll('a')].find(a => a.textContent.includes('پروفایل کامل'))
    expect(link.getAttribute('href')).toBe('/coaches/c1')
  })

  it('offers the official catalog when the coach has published nothing', async () => {
    profileState.coach = { id: 'c3', name: 'مربی بدون چالش' }
    await mount()
    expect(host.textContent).toContain('مربی بدون چالش هنوز چالش ۳۰ روزه‌ای منتشر نکرده است.')
    const link = [...host.querySelectorAll('a')].find(a => a.getAttribute('href') === '/thirty-day-challenges')
    expect(link.textContent).toContain('مشاهده کاتالوگ چالش‌های ۳۰ روزه')
  })

  it('shows the not-found state for an unavailable coach', async () => {
    profileState.coach = null
    await mount()
    expect(host.textContent).toContain('این مربی پیدا نشد یا در دسترس نیست')
    const back = [...host.querySelectorAll('button')].find(b => b.textContent.includes('بازگشت به لیست مربیان'))
    await act(async () => { back.click() })
    expect(navigated).toContain('/coaches')
  })
})