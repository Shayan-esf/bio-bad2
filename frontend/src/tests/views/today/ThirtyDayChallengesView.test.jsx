// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const CATALOG = [
  { id: 'a', title: 'چالش کات', subtitle: 'کاهش چربی', category: 'fat_loss', categoryLabel: 'چربی‌سوزی', badge: 'محبوب', level: 'متوسط', durationDays: 30, daysPerWeek: 4, sessionMinutes: 35, equipment: 'دمبل', image: 'https://img/a.jpg', accentColor: '#f59e0b', participantsCount: 1840, tags: ['HIIT', 'کات', 'اضافه'], highlights: ['هسته‌ای', 'دومی', 'سومی', 'چهارمی'] },
  { id: 'b', title: 'چالش میان‌تنه', subtitle: 'شکم و پهلو', category: 'core', categoryLabel: 'میان‌تنه', durationDays: 30, daysPerWeek: 3, sessionMinutes: 20, image: 'https://img/b.jpg', highlights: [] },
]

const navigated = []
vi.mock('react-router-dom', () => ({
  useNavigate: () => path => navigated.push(path),
  // The detail view reaches for these too; the page itself only needs useNavigate.
  useParams: () => ({}), useLocation: () => ({ pathname: '/thirty-day-challenges' }),
}))

vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn(() => Promise.resolve({ challenges: CATALOG.map(c => ({ ...c })) })),
}))

// The workout detail screen owns stores, sheets and a plan hook; this page is under test, not it.
vi.mock('../../../domains/today/features/thirty-day-challenges/index.js', () => ({
  ThirtyDayChallengeDetailView: ({ challenge }) => <div data-testid="detail">جزئیات {challenge.title}</div>,
}))

import ThirtyDayChallengesView from '../../../views/today/ThirtyDayChallengesView.jsx'

describe('ThirtyDayChallengesView', () => {
  let host, root
  beforeEach(() => {
    navigated.length = 0
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  })
  afterEach(() => { act(() => root.unmount()); host.remove() })

  const mount = async () => { await act(async () => { root.render(<ThirtyDayChallengesView />) }) }

  it('lists every catalog challenge with its cover, meta and three highlights', async () => {
    await mount()
    expect(host.textContent).toContain('چالش‌های ۳۰ روزه')
    expect(host.textContent).toContain('چالش کات')
    expect(host.textContent).toContain('چالش میان‌تنه')
    expect(host.querySelectorAll('img')).toHaveLength(2)
    expect(host.textContent).toContain('۳۰ روز')
    expect(host.textContent).toContain('۱٬۸۴۰ شرکت‌کننده')
    // Four highlights on the data, three shown.
    expect(host.querySelectorAll('li')).toHaveLength(3)
  })

  it('opens the day plan of the challenge that was pressed', async () => {
    await mount()
    const card = [...host.querySelectorAll('div')].filter(d => d.className.includes('rounded-[24px]'))[0]
    expect(card.textContent).toContain('چالش کات')
    await act(async () => { card.click(); await new Promise(r => setTimeout(r, 0)) })
    expect(host.textContent).toContain('جزئیات چالش کات')
  })

  it('narrows the list with the category pills', async () => {
    await mount()
    const pill = [...host.querySelectorAll('button')].find(b => b.textContent.includes('میان‌تنه'))
    await act(async () => { pill.click(); await new Promise(r => setTimeout(r, 0)) })
    expect(host.textContent).toContain('چالش میان‌تنه')
    expect(host.textContent).not.toContain('چالش کات')
  })

  it('says so when the admin console has emptied the catalog', async () => {
    const { api } = await import('../../../shared/api/api.js')
    api.mockResolvedValueOnce({ challenges: [] })
    await mount()
    expect(host.textContent).toContain('در حال حاضر چالش ۳۰ روزه‌ای')
  })
})
