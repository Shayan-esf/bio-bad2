// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '../../../shared/lib/i18n/i18n.js'
import VideoCourseDetailView from '../../../views/courses/VideoCourseDetailView.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

/* A paid course as the member endpoint sends it to a caller without access: the locked session
   carries no videoUrl at all, and only the preview session may play. The screen must therefore
   open the purchase sheet on a locked row — and never invent a player for it. */
const LOCKED = {
  id: 'vc_paid',
  title: 'دوره پیشرفته کات',
  subtitle: 'فاز دوم چربی‌سوزی',
  description: 'دوره‌ای برای کسانی که فاز اول را تمام کرده‌اند.',
  price: 99000,
  access: 'locked',
  purchaseStatus: '',
  coachId: 'coach_1',
  coachName: 'مربی آرش',
  coachPhoto: '',
  coverImage: '',
  accentColor: '#8b5cf6',
  level: 'پیشرفته',
  introVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  sessionCount: 2,
  totalDurationSec: 1500,
  tags: ['کات'],
  highlights: ['بدون تجهیزات'],
  faqs: [{ q: 'آیا تجهیزات لازم است؟', a: 'نه، فقط وزن بدن.' }],
  sessions: [
    { id: 'vs_1', title: 'جلسه اول', description: 'معرفی دوره', durationSec: 600, isPreview: true, locked: false, videoUrl: 'https://cdn.example.com/one.mp4' },
    { id: 'vs_2', title: 'جلسه دوم', description: '', durationSec: 900, isPreview: false, locked: true },
  ],
}

const CHAPTERED = {
  ...LOCKED,
  price: 0,
  access: 'free',
  purchaseStatus: '',
  sessions: [
    { id: 'vs_a', title: 'معرفی فصل', chapter: 'آشنایی', description: '', durationSec: 60, isPreview: false, locked: false, hasVideo: true, videoUrl: 'https://cdn.example.com/a.mp4' },
    { id: 'vs_b', title: 'نکات متنی', chapter: 'آشنایی', description: '', durationSec: 0, isPreview: false, locked: false, hasText: true, textContent: 'پاراگراف اول متن درس.\n\nپاراگراف دوم با نکته مهم.' },
    { id: 'vs_c', title: 'تمرین ترکیبی', chapter: 'تمرین', description: '', durationSec: 120, isPreview: false, locked: false, hasVideo: true, hasText: true, videoUrl: 'https://cdn.example.com/c.mp4', textContent: 'متن کنار ویدیو.' },
  ],
}

const state = { course: LOCKED, posts: [] }
vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn((path, opts) => {
    if (opts?.method === 'POST') {
      state.posts.push({ path, body: JSON.parse(opts.body) })
      return Promise.resolve({ ok: true, purchase: { id: 'vcp_1', status: 'pending' } })
    }
    if (path === '/api/video-courses/vc_paid') return Promise.resolve({ course: { ...state.course } })
    return Promise.reject(new Error('not found'))
  }),
}))

const sheets = []
vi.mock('../../../store/ui/useUI.js', () => {
  // Stable actions, as the real store hands them out: a fresh closure per selector call would
  // make any `useCallback([toast])` re-run on every render.
  const toast = vi.fn()
  const openSheet = render => {
    const sheet = { render, close: vi.fn() }
    sheets.push(sheet)
    return sheet
  }
  const snap = () => ({ toast, openSheet })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})

const txt = host => host.innerText
const button = (host, label) => [...host.querySelectorAll('button')].find(b => b.textContent.includes(label))
const tap = async (host, label) => {
  const el = button(host, label)
  expect(el, `button "${label}"`).toBeTruthy()
  await act(async () => { el.click(); await new Promise(r => setTimeout(r, 0)) })
  return el
}

describe('VideoCourseDetailView', () => {
  let host, root
  const sheetHosts = []
  beforeEach(async () => {
    await setLang('fa')
    state.course = { ...LOCKED, sessions: LOCKED.sessions.map(session => ({ ...session })) }
    state.posts.length = 0
    sheets.length = 0
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })
  afterEach(() => {
    for (const entry of sheetHosts.splice(0)) { act(() => entry.root.unmount()); entry.host.remove() }
    act(() => root.unmount())
    host.remove()
  })

  const mount = async (id = 'vc_paid') => {
    await act(async () => {
      root.render(
          <MemoryRouter initialEntries={[`/video-courses/${id}`]}>
          <Routes>
            <Route path="/video-courses/:id" element={<VideoCourseDetailView />} />
          </Routes>
        </MemoryRouter>
      )
      await new Promise(r => setTimeout(r, 0))
    })
  }

  const openLastSheet = async () => {
    const sheet = sheets[sheets.length - 1]
    expect(sheet, 'a sheet was opened').toBeTruthy()
    const el = document.createElement('div')
    document.body.appendChild(el)
    const r = createRoot(el)
    // The app's sheet host lives inside the router, and the purchase sheet navigates.
    await act(async () => {
      r.render(<MemoryRouter>{sheet.render(sheet.close)}</MemoryRouter>)
      await new Promise(res => setTimeout(res, 0))
    })
    sheetHosts.push({ host: el, root: r, sheet })
    return el
  }

  it('renders the presentation: hero stats, coach, description, sessions and FAQ', async () => {
    await mount()
    expect(txt(host)).toContain('دوره پیشرفته کات')
    expect(txt(host)).toContain('تعداد جلسات')
    expect(txt(host)).toContain('زمان کل')
    expect(txt(host)).toContain('مربی دوره')
    expect(txt(host)).toContain('مربی آرش')
    expect(txt(host)).toContain('توضیحات دوره')
    expect(txt(host)).toContain('جلسه اول')
    expect(txt(host)).toContain('جلسه دوم')
    expect(txt(host)).toContain('آیا تجهیزات لازم است؟')
    const profile = host.querySelector('a[href="/coaches/coach_1"]')
    expect(profile, 'coach card links to the coach profile').toBeTruthy()
    expect(profile.textContent).toContain('مشاهده پروفایل')
  })

  it('marks a course without a coach as official BioPad content', async () => {
    state.course = { ...LOCKED, coachId: '', coachName: '', coachPhoto: '' }
    await mount()
    expect(txt(host)).toContain('کانال رسمی بیوپاد')
    expect(txt(host)).toContain('رسمی')
    expect(host.querySelector('a[href^="/coaches/"]')).toBeNull()
  })

  it('flags a self-published course as presented by the instructor themselves', async () => {
    state.course = { ...LOCKED, source: 'coach' }
    await mount()
    expect(txt(host)).toContain('ارائه مستقیم مدرس')
    expect(txt(host)).toContain('خود مدرس دوره')
    expect(host.querySelector('a[href="/coaches/coach_1"]')).toBeTruthy()
  })

  it('attributes an admin-entered coach course to the BioPad team', async () => {
    await mount()
    expect(txt(host)).toContain('گردآوری و انتشار توسط تیم بیوپاد')
  })

  it('groups sessions into chapters and labels each content type', async () => {
    state.course = { ...CHAPTERED, sessions: CHAPTERED.sessions.map(s => ({ ...s })) }
    await mount()
    expect(txt(host)).toContain('آشنایی')
    expect(txt(host)).toContain('تمرین')
    expect(txt(host)).toContain('فصل ۱')
    expect(txt(host)).toContain('ویدیو + متن')
    expect(txt(host)).toContain('معرفی فصل')
    expect(txt(host)).toContain('نکات متنی')
  })

  it('opens a text-only lesson in a reader, not a video player', async () => {
    state.course = { ...CHAPTERED, sessions: CHAPTERED.sessions.map(s => ({ ...s })) }
    await mount()
    await tap(host, 'نکات متنی')
    const reader = host.querySelector('[role="dialog"][aria-label="نکات متنی"]')
    expect(reader, 'the text reader overlay is open').toBeTruthy()
    expect(txt(reader)).toContain('درس متنی')
    expect(txt(reader)).toContain('پاراگراف اول متن درس.')
    expect(txt(reader)).toContain('پاراگراف دوم با نکته مهم.')
    expect(reader.querySelector('video')).toBeNull()
    expect(reader.querySelector('iframe')).toBeNull()
  })

  it('opens a mixed lesson with both its video and its text', async () => {
    state.course = { ...CHAPTERED, sessions: CHAPTERED.sessions.map(s => ({ ...s })) }
    await mount()
    await tap(host, 'تمرین ترکیبی')
    const player = host.querySelector('[role="dialog"][aria-label="تمرین ترکیبی"]')
    expect(player, 'the mixed player overlay is open').toBeTruthy()
    expect(player.querySelector('video')?.getAttribute('src')).toBe('https://cdn.example.com/c.mp4')
    expect(txt(player)).toContain('متن کنار ویدیو.')
  })

  it('marks the locked row and offers a free preview on the other one', async () => {
    await mount()
    expect(txt(host)).toContain('عدم دسترسی')
    expect(txt(host)).toContain('پیش‌نمایش رایگان')
  })

  it('opens the purchase sheet — not a player — when a locked session is tapped', async () => {
    await mount()
    await act(async () => {
      const lockedRow = button(host, 'جلسه دوم')
      expect(lockedRow).toBeTruthy()
      lockedRow.click()
      await new Promise(r => setTimeout(r, 0))
    })
    const sheet = await openLastSheet()
    expect(txt(sheet)).toContain('خرید دوره')
    expect(txt(sheet)).toContain('ثبت درخواست خرید دوره')
    expect(txt(sheet)).toContain('خرید یا ارتقای اشتراک پریمیوم')
  })

  it('plays the preview session in the overlay with its own url', async () => {
    await mount()
    await tap(host, 'جلسه اول')
    const player = host.querySelector('[role="dialog"][aria-label="جلسه اول"]')
    expect(player, 'the player overlay is open').toBeTruthy()
    const video = player.querySelector('video')
    expect(video?.getAttribute('src')).toBe('https://cdn.example.com/one.mp4')

    await act(async () => {
      window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }))
      await new Promise(r => setTimeout(r, 0))
    })
    expect(host.querySelector('[role="dialog"][aria-label="جلسه اول"]')).toBeNull()
  })

  it('renders attachments with download link when unlocked and lock button when locked', async () => {
    state.course = {
      ...LOCKED,
      attachments: [
        { id: 'att_1', title: 'جزوه رایگان', type: 'pdf', isPreview: true, locked: false, url: 'https://cdn.example.com/free.pdf' },
        { id: 'att_2', title: 'برنامه کامل اکسل', type: 'doc', isPreview: false, locked: true },
      ],
    }
    await mount()
    expect(txt(host)).toContain('فایل‌ها و مستندات دوره')
    expect(txt(host)).toContain('جزوه رایگان')
    expect(txt(host)).toContain('برنامه کامل اکسل')

    const downloadLink = host.querySelector('a[href="https://cdn.example.com/free.pdf"]')
    expect(downloadLink).toBeTruthy()

    const lockBtn = button(host, 'قفل دوره')
    expect(lockBtn).toBeTruthy()
    await act(async () => {
      lockBtn.click()
      await new Promise(r => setTimeout(r, 0))
    })
    const sheet = await openLastSheet()
    expect(txt(sheet)).toContain('خرید دوره')
  })

  it('plays the intro through the id-built YouTube embed, never the pasted link', async () => {
    // Detached: happy-dom would otherwise fetch the iframe's src over the network on connect.
    host.remove()
    await mount()
    await act(async () => {
      host.querySelector('[aria-label="پخش ویدیو معرفی"]').click()
      await new Promise(r => setTimeout(r, 0))
    })
    const frame = host.querySelector('iframe')
    expect(frame?.getAttribute('src')).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ')
  })

  it('posts the purchase request and then waits for admin approval', async () => {
    await mount()
    await tap(host, 'خرید دوره')
    const sheet = await openLastSheet()
    await tap(sheet, 'ثبت درخواست خرید دوره')

    const sent = state.posts.find(entry => entry.path === '/api/video-courses/purchase')
    expect(sent?.body).toEqual({ courseId: 'vc_paid' })
    expect(txt(host)).toContain('در انتظار تأیید ادمین')
  })

  it('lets visitors read an upcoming lesson without opening the player or purchase sheet', async () => {
    await mount('biopad-strong-at-home')
    expect(txt(host)).toContain('به‌زودی فعال می‌شود')
    expect(txt(host)).toContain('سرفصل‌های دوره')
    const lesson = await tap(host, 'اسکوات تا صندلی')
    expect(lesson.getAttribute('aria-expanded')).toBe('true')
    expect(txt(host)).toContain('نشستن و برخاستن کنترل‌شده')
    expect(button(host, 'خرید دوره')).toBeFalsy()
    expect(button(host, 'شروع تماشا')).toBeFalsy()
    expect(host.querySelector('video, iframe')).toBeNull()
    expect(sheets).toHaveLength(0)
  })

  it('shows the pending state without reopening the sheet', async () => {
    state.course = { ...LOCKED, purchaseStatus: 'pending' }
    await mount()
    const cta = button(host, 'در انتظار تأیید ادمین')
    expect(cta.disabled).toBe(true)
    await act(async () => { cta.click(); await new Promise(r => setTimeout(r, 0)) })
    expect(sheets.length).toBe(0)
  })
})
