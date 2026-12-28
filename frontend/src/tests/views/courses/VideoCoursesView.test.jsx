// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '../../../shared/lib/i18n/i18n.js'
import VideoCoursesView from '../../../views/courses/VideoCoursesView.jsx'
import VideoCoursesCatalog from '../../../domains/video-courses/components/VideoCoursesCatalog.jsx'
import { courseErrorMessage } from '../../../domains/video-courses/lib/errors.js'
import { upcomingVideoCourses } from '../../../domains/video-courses/lib/upcoming-courses.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

/* The catalog is server-owned content: the list view renders exactly what the member endpoint
   returns for this caller, and an empty answer stays empty. The cards carry the access the
   server decided — the client never infers a lock from the price alone. */
const COURSES = [
  {
    id: 'vc_free', title: 'تمرین با وزن بدن', subtitle: 'چهار هفته بدون تجهیزات',
    category: 'strength', categoryLabel: 'قدرتی', level: 'مبتدی',
    coverImage: '', price: 0, coachName: '', coachId: '',
    sessionCount: 2, totalDurationSec: 1800, buyersCount: 10,
    access: 'free', purchaseStatus: '', createdAt: '2026-10-01T00:00:00Z',
  },
  {
    id: 'vc_paid', title: 'دوره پیشرفته کات', subtitle: 'فاز دوم چربی‌سوزی',
    category: 'fat_loss', categoryLabel: 'چربی‌سوزی', level: 'پیشرفته',
    coverImage: '', price: 99000, coachName: 'مربی آرش', coachId: 'coach_1',
    sessionCount: 5, totalDurationSec: 5400, buyersCount: 120,
    access: 'locked', purchaseStatus: '', createdAt: '2026-10-05T00:00:00Z',
  },
  {
    id: 'vc_bought', title: 'دوره خریداری‌شده', subtitle: 'برنامه میان‌تنه',
    category: 'core', categoryLabel: 'میان‌تنه', level: '',
    coverImage: '', price: 49000, coachName: '', coachId: '',
    sessionCount: 3, totalDurationSec: 3600, buyersCount: 4,
    access: 'purchased', purchaseStatus: 'approved', createdAt: '2026-10-03T00:00:00Z',
  },
]

const state = { courses: COURSES.map(course => ({ ...course })), reject: false, error: 'شبکه قطع است' }
vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn(path => {
    if (path === '/api/video-courses') {
      return state.reject
        ? Promise.reject(new Error(state.error))
        : Promise.resolve({ courses: state.courses.map(course => ({ ...course })) })
    }
    return Promise.resolve({ ok: true })
  }),
}))

const txt = host => host.innerText
const button = (host, label) => [...host.querySelectorAll('button')].find(b => b.textContent.includes(label))
const tap = async (host, label) => {
  const el = button(host, label)
  expect(el, `button "${label}"`).toBeTruthy()
  await act(async () => { el.click(); await new Promise(r => setTimeout(r, 0)) })
  return el
}
const typeInto = async (el, value) => act(() => {
  Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value').set.call(el, value)
  el.dispatchEvent(new window.Event('input', { bubbles: true }))
})

describe('VideoCoursesView', () => {
  let host, root
  beforeEach(async () => {
    await setLang('fa')
    state.courses = COURSES.map(course => ({ ...course }))
    state.reject = false
    state.error = 'شبکه قطع است'
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })
  afterEach(async () => {
    act(() => root.unmount())
    host.remove()
    await setLang('en')
  })

  const mountView = async () => {
    await act(async () => {
      root.render(<MemoryRouter><VideoCoursesView /></MemoryRouter>)
      await new Promise(r => setTimeout(r, 0))
    })
  }

  const mountCatalog = async (props = {}) => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <VideoCoursesCatalog courses={state.courses} error={state.reject ? courseErrorMessage(new Error(state.error)) : ''} {...props} />
        </MemoryRouter>
      )
      await new Promise(r => setTimeout(r, 0))
    })
  }

  it('renders the curated video courses list with free and upcoming tags', async () => {
    await mountView()
    expect(txt(host)).toContain('دوره‌های ویدیویی')
    expect(host.querySelectorAll('a[href^="/video-courses/"]')).toHaveLength(upcomingVideoCourses.length)
    expect(txt(host)).toContain('۵۰۰۰ قدم در ۴۰ دقیقه')
    expect(txt(host)).toContain('رایگان')
    expect(txt(host)).toContain('به‌زودی فعال می‌شود')
  })

  it('renders one card per course in the catalog', async () => {
    await mountCatalog()
    expect(txt(host)).toContain('تمرین با وزن بدن')
    expect(txt(host)).toContain('دوره پیشرفته کات')
    expect(txt(host)).toContain('دوره خریداری‌شده')
    expect(txt(host)).toContain('۳ دوره')
  })

  it('shows the access the server decided, not one inferred from the price', async () => {
    await mountCatalog()
    expect(txt(host)).toContain('خریداری‌شده')
    expect(txt(host)).toContain('مربی آرش')
    expect(txt(host)).toContain('۹۹,۰۰۰ تومان')
    expect(txt(host)).toContain('رایگان')
  })

  it('filters to free courses only', async () => {
    await mountCatalog()
    await tap(host, 'فیلترها')
    await tap(host, 'رایگان')
    expect(txt(host)).toContain('تمرین با وزن بدن')
    expect(txt(host)).not.toContain('دوره پیشرفته کات')
    expect(txt(host)).toContain('۱ دوره')
  })

  it('filters by the search box', async () => {
    await mountCatalog()
    const search = host.querySelector('input[type="search"]')
    await typeInto(search, 'کات')
    expect(txt(host)).toContain('دوره پیشرفته کات')
    expect(txt(host)).not.toContain('تمرین با وزن بدن')
  })

  it('is honest when the catalog is empty', async () => {
    state.courses = []
    await mountCatalog()
    expect(txt(host)).toContain('هنوز دوره‌ای منتشر نشده است')
  })

  it('shows the server error instead of an invented list', async () => {
    state.reject = true
    await mountCatalog()
    expect(txt(host)).toContain('شبکه قطع است')
  })

  it('words the API\'s English catch-all 404 in Persian', async () => {
    state.reject = true
    state.error = 'not found'
    await mountCatalog()
    expect(txt(host)).not.toContain('not found')
    expect(txt(host)).toContain('دوره‌ها در دسترس نیستند')
  })
})
