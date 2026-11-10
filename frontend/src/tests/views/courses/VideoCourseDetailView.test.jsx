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

  const mount = async () => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/video-courses/vc_paid']}>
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

  it('renders the presentation: hero stats, channel, description, sessions and FAQ', async () => {
    await mount()
    expect(txt(host)).toContain('دوره پیشرفته کات')
    expect(txt(host)).toContain('تعداد جلسات')
    expect(txt(host)).toContain('زمان کل')
    expect(txt(host)).toContain('کانال دوره')
    expect(txt(host)).toContain('مربی آرش')
    expect(txt(host)).toContain('توضیحات دوره')
    expect(txt(host)).toContain('جلسه اول')
    expect(txt(host)).toContain('جلسه دوم')
    expect(txt(host)).toContain('آیا تجهیزات لازم است؟')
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

  it('shows the pending state without reopening the sheet', async () => {
    state.course = { ...LOCKED, purchaseStatus: 'pending' }
    await mount()
    const cta = button(host, 'در انتظار تأیید ادمین')
    expect(cta.disabled).toBe(true)
    await act(async () => { cta.click(); await new Promise(r => setTimeout(r, 0)) })
    expect(sheets.length).toBe(0)
  })
})
