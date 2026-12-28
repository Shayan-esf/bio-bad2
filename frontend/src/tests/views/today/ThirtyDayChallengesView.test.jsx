// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const CATALOG = [
  { id: 'a', title: 'چالش کات', subtitle: 'کاهش چربی', category: 'fat_loss', categoryLabel: 'چربی‌سوزی', badge: 'محبوب', level: 'متوسط', durationDays: 30, daysPerWeek: 4, sessionMinutes: 35, equipment: 'دمبل', image: 'https://img/a.jpg', accentColor: '#f59e0b', participantsCount: 1840, tags: ['HIIT', 'کات', 'اضافه'], highlights: ['هسته‌ای', 'دومی', 'سومی', 'چهارمی'] },
  { id: 'b', title: 'چالش میان‌تنه', subtitle: 'شکم و پهلو', category: 'core', categoryLabel: 'میان‌تنه', durationDays: 30, daysPerWeek: 3, sessionMinutes: 20, equipment: 'وزن بدن', image: 'https://img/b.jpg', highlights: [] },
]

const navigated = []
vi.mock('react-router-dom', () => ({
  useNavigate: () => path => navigated.push(path),
  // The detail view reaches for these too; the page itself only needs useNavigate.
  useParams: () => ({}), useLocation: () => ({ pathname: '/thirty-day-challenges' }),
}))

// The studio is a coach-only surface; the catalog decides whether to offer its entry from the
// signed-in viewer's role.
const viewer = { user: null, S: null }
vi.mock('../../../store/core/useStore.js', () => ({
  useStore: selector => selector(viewer),
}))

vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn(() => Promise.resolve({ challenges: CATALOG.map(c => ({ ...c })) })),
}))

// The workout detail screen owns stores, sheets and a plan hook; this page is under test, not it.
// The flow stub keeps the real two-step contract: presentation first, day plan only after joining.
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

import ThirtyDayChallengesView from '../../../views/today/ThirtyDayChallengesView.jsx'

describe('ThirtyDayChallengesView', () => {
  let host, root
  beforeEach(() => {
    navigated.length = 0
    viewer.user = null
    viewer.S = null
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  })
  afterEach(() => { act(() => root.unmount()); host.remove() })

  const mount = async () => { await act(async () => { root.render(<ThirtyDayChallengesView />) }) }

  it('lists every catalog challenge with its cover and schedule meta', async () => {
    await mount()
    expect(host.textContent).toContain('چالش‌های ۳۰ روزه')
    expect(host.textContent).toContain('چالش کات')
    expect(host.textContent).toContain('چالش میان‌تنه')
    expect(host.querySelectorAll('img[src^="https://img/"]')).toHaveLength(2)
    expect(host.textContent).toContain('۴ روز در هفته')
    expect(host.textContent).toContain('۳۵ دقیقه')
    expect(host.textContent).toContain('۳ روز در هفته')
    expect(host.textContent).toContain('۲۰ دقیقه')
  })

  it('opens the presentation first and the day plan only after joining', async () => {
    await mount()
    const card = host.querySelector('[role="button"][aria-label="جزئیات چالش چالش کات"]')
    expect(card.textContent).toContain('چالش کات')
    await act(async () => { card.click(); await new Promise(r => setTimeout(r, 0)) })
    expect(host.querySelector('[data-testid="presentation"]').textContent).toContain('معرفی چالش کات')
    expect(host.querySelector('[data-testid="detail"]')).toBeNull()
    const join = [...host.querySelector('[data-testid="presentation"]').querySelectorAll('button')].find(b => b.textContent.includes('شرکت در چالش'))
    await act(async () => { join.click() })
    expect(host.querySelector('[data-testid="detail"]').textContent).toContain('جزئیات چالش کات')
  })

  it('narrows the list with the category pills inside the filter panel', async () => {
    await mount()
    const toggle = [...host.querySelectorAll('button')].find(b => b.textContent.includes('فیلترها'))
    await act(async () => { toggle.click() })
    const pill = [...host.querySelectorAll('button')].find(b => b.textContent.includes('میان‌تنه'))
    await act(async () => { pill.click(); await new Promise(r => setTimeout(r, 0)) })
    expect(host.textContent).toContain('چالش میان‌تنه')
    expect(host.textContent).not.toContain('چالش کات')
  })

  it('expands and collapses the filter panel from its toggle', async () => {
    await mount()
    const toggle = [...host.querySelectorAll('button')].find(b => b.textContent.includes('فیلترها'))
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
    await act(async () => { toggle.click() })
    expect(toggle.getAttribute('aria-expanded')).toBe('true')
    expect(host.textContent).toContain('دسته‌بندی')
    expect(host.textContent).toContain('ترتیب نمایش')
    await act(async () => { toggle.click() })
    expect(toggle.getAttribute('aria-expanded')).toBe('false')
  })

  it('says so when the admin console has emptied the catalog', async () => {
    const { api } = await import('../../../shared/api/api.js')
    api.mockResolvedValueOnce({ challenges: [] })
    await mount()
    const homeFilter = [...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'خانه')
    await act(async () => { homeFilter.click() })
    expect(host.textContent).toContain('در حال حاضر چالش ۳۰ روزه‌ای')
  })

  it('offers a coach the package-creation entry that opens the studio form', async () => {
    viewer.user = { id: 'u_coach', role: 'coach' }
    await mount()

    expect(host.textContent).toContain('پکیج اختصاصی بسازید')
    const cta = [...host.querySelectorAll('button')].find(b => b.textContent.includes('ساخت پکیج'))
    await act(async () => { cta.click() })
    expect(navigated).toContain('/coach/trainees?tab=challenge_studio&new=1')
  })

  it('keeps the package-creation entry away from trainees', async () => {
    viewer.user = { id: 'u_trainee', role: 'trainee' }
    await mount()

    expect(host.textContent).not.toContain('پکیج اختصاصی بسازید')
  })
})
