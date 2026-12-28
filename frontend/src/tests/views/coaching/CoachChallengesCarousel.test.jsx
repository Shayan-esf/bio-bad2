// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '../../../shared/lib/i18n/i18n.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const CATALOG = [
  { id: 'mine1', coachId: 'c1', title: 'چالش کات مربی', subtitle: 'کاهش چربی', category: 'fat_loss', categoryLabel: 'چربی‌سوزی', badge: 'محبوب', durationDays: 30, daysPerWeek: 4, sessionMinutes: 35, price: 0, image: 'https://img/a.jpg', accentColor: '#f59e0b' },
  { id: 'mine2', coachId: 'c1', active: false, title: 'چالش مخفی‌شده', durationDays: 30, daysPerWeek: 3, sessionMinutes: 20, image: 'https://img/b.jpg' },
  { id: 'other', coachId: 'c2', title: 'چالش مربی دیگر', durationDays: 30, daysPerWeek: 3, sessionMinutes: 20, image: 'https://img/c.jpg' },
  { id: 'official', title: 'چالش رسمی کاتالوگ', durationDays: 30, daysPerWeek: 3, sessionMinutes: 20, image: 'https://img/d.jpg' },
]

const navigated = []
vi.mock('react-router-dom', () => ({
  useNavigate: () => path => navigated.push(path),
  Link: ({ to, children, ...rest }) => <a href={to} {...rest}>{children}</a>,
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

import { CoachChallengesCarousel } from '../../../domains/coaching/features/profile/sections/CoachChallengesCarousel.jsx'

const COACH = { id: 'c1', name: 'استاد امینی' }

describe('CoachChallengesCarousel', () => {
  let host, root
  beforeEach(async () => {
    await setLang('fa')
    navigated.length = 0
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  })
  afterEach(async () => { act(() => root.unmount()); host.remove(); await setLang('en') })

  const mount = async (coach = COACH) => {
    await act(async () => { root.render(<CoachChallengesCarousel coach={coach} isFa />) })
  }

  it('stays out of the profile when the coach has no published challenge', async () => {
    await mount({ id: 'c3', name: 'مربی بدون چالش' })
    expect(host.innerHTML).toBe('')
  })

  it('shows only this coach’s active challenges, not other coaches or the official catalog', async () => {
    await mount()
    expect(host.textContent).toContain('چالش کات مربی')
    expect(host.textContent).not.toContain('چالش مخفی‌شده')
    expect(host.textContent).not.toContain('چالش مربی دیگر')
    expect(host.textContent).not.toContain('چالش رسمی کاتالوگ')
    expect(host.textContent).toContain('چالش‌های ۳۰ روزه این مربی')
    expect(host.textContent).toContain('استاد امینی')
  })

  it('links the header “view more” to the coach challenge list page', async () => {
    await mount()
    const link = [...host.querySelectorAll('a')].find(a => a.textContent.includes('مشاهده بیشتر'))
    expect(link.getAttribute('href')).toBe('/coaches/c1/challenges')
  })

  it('opens the presentation first and the day plan only after joining', async () => {
    await mount()
    const card = [...host.querySelectorAll('[role="button"]')].find(el => el.textContent.includes('چالش کات مربی'))
    await act(async () => { card.click(); await new Promise(r => setTimeout(r, 0)) })
    expect(host.querySelector('[data-testid="presentation"]').textContent).toContain('معرفی چالش کات مربی')
    expect(host.querySelector('[data-testid="detail"]')).toBeNull()
    const join = [...host.querySelector('[data-testid="presentation"]').querySelectorAll('button')].find(b => b.textContent.includes('شرکت در چالش'))
    await act(async () => { join.click() })
    expect(host.querySelector('[data-testid="detail"]').textContent).toContain('جزئیات چالش کات مربی')
  })

  it('sends the trailing see-all card to the coach challenge list page', async () => {
    await mount()
    const seeAll = [...host.querySelectorAll('[role="button"]')].find(el => el.textContent.includes('مشاهده همه چالش‌های مربی'))
    expect(seeAll.textContent).toContain('۱ چالش ۳۰ روزه')
    await act(async () => { seeAll.click() })
    expect(navigated).toContain('/coaches/c1/challenges')
  })
})