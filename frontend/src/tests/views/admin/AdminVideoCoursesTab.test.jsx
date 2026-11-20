// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminVideoCoursesTab from '../../../views/admin/tabs/AdminVideoCoursesTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

/* The admin desk has three jobs: publish the catalog, decide coach submissions (approval is the
   publish step) and confirm single-course purchases (approval is the entitlement step). Each
   action must reach its own route with the record's id — these tests pin the wiring, not the CSS. */
const COURSES = [
  {
    id: 'vc_1', title: 'دوره کات', subtitle: 'فاز دوم', price: 99000, active: true,
    coachName: 'مربی آرش', coachId: 'coach_1', categoryLabel: 'چربی‌سوزی', level: 'پیشرفته',
    coverImage: '', accentColor: '#8b5cf6', buyersCount: 3,
    sessions: [
      { id: 'vs_1', title: 'جلسه اول', durationSec: 600 },
      { id: 'vs_2', title: 'جلسه دوم', durationSec: 900 },
    ],
  },
  {
    id: 'vc_2', title: 'دوره پنهان', subtitle: '', price: 0, active: false,
    coachName: '', categoryLabel: '', level: '', coverImage: '', buyersCount: 0, sessions: [],
  },
]

const SUBMISSIONS = [
  {
    id: 'vcsub_1', title: 'دوره مربی سارا', subtitle: 'برنامه قدرتی', price: 50000,
    coachName: 'مربی سارا', categoryLabel: 'قدرتی', level: 'مبتدی', coverImage: '',
    sessions: [{ id: 'vs_a', title: 'جلسه اول' }, { id: 'vs_b', title: 'جلسه دوم' }],
  },
]

const PURCHASES = [
  {
    id: 'vcp_1', courseId: 'vc_1', courseTitle: 'دوره کات', price: 99000,
    userId: 'u1', userName: 'نیما', userPhone: '09120000000', note: 'لطفاً دسترسی را فعال کنید',
  },
]

const calls = []
vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn((path, opts) => {
    calls.push({ path, body: opts?.body ? JSON.parse(opts.body) : null, method: opts?.method || 'GET' })
    if (path === '/api/admin/video-courses') return Promise.resolve({ courses: COURSES.map(course => ({ ...course })) })
    if (path === '/api/admin/video-courses/submissions?status=pending') return Promise.resolve({ submissions: SUBMISSIONS.map(item => ({ ...item })) })
    if (path === '/api/admin/video-courses/purchases?status=pending') return Promise.resolve({ purchases: PURCHASES.map(item => ({ ...item })) })
    return Promise.resolve({ ok: true })
  }),
}))

const toasts = []
const sheets = []
vi.mock('../../../store/ui/useUI.js', () => {
  // Stable actions, as the real store hands them out — a fresh closure per call would make any
  // `useCallback([toast])` re-run its loaders on every render.
  const toast = message => toasts.push(message)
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

const confirmed = []
vi.mock('../../../app/sheets.jsx', () => ({
  confirmSheet: opts => { confirmed.push(opts) },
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

describe('AdminVideoCoursesTab', () => {
  let host, root
  const sheetHosts = []
  beforeEach(() => {
    calls.length = 0
    toasts.length = 0
    confirmed.length = 0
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
      root.render(<MemoryRouter><AdminVideoCoursesTab /></MemoryRouter>)
      await new Promise(r => setTimeout(r, 0))
    })
  }

  // The tab hands its dialog to the shared sheet host; these tests mount the captured render the
  // way the host does in the app.
  const openLastSheet = async () => {
    const sheet = sheets[sheets.length - 1]
    expect(sheet, 'the form opens as a sheet').toBeTruthy()
    const el = document.createElement('div')
    document.body.appendChild(el)
    const r = createRoot(el)
    await act(async () => {
      r.render(<MemoryRouter>{sheet.render(sheet.close)}</MemoryRouter>)
      await new Promise(res => setTimeout(res, 0))
    })
    sheetHosts.push({ host: el, root: r, sheet })
    return el
  }

  it('loads the catalog, the submissions and the purchases together', async () => {
    await mount()
    expect(calls.some(c => c.path === '/api/admin/video-courses')).toBe(true)
    expect(calls.some(c => c.path.startsWith('/api/admin/video-courses/submissions'))).toBe(true)
    expect(calls.some(c => c.path.startsWith('/api/admin/video-courses/purchases'))).toBe(true)
    expect(txt(host)).toContain('مدیریت دوره‌های ویدیویی')
    expect(txt(host)).toContain('کل دوره‌ها')
    expect(txt(host)).toContain('دوره کات')
    expect(txt(host)).toContain('مربی آرش')
    expect(txt(host)).toContain('۲ جلسه')
    expect(txt(host)).toContain('دوره پنهان')
  })

  it('hides a published course through the status route', async () => {
    await mount()
    await tap(host, 'پنهان کن')
    const sent = calls.find(c => c.path === '/api/admin/video-courses/status')
    expect(sent.body).toEqual({ id: 'vc_1', active: false })
  })

  it('asks before deleting, then posts the id', async () => {
    await mount()
    await act(async () => {
      host.querySelector('[aria-label="حذف دوره"]').click()
      await new Promise(r => setTimeout(r, 0))
    })
    expect(calls.some(c => c.path === '/api/admin/video-courses/delete')).toBe(false)
    expect(confirmed.length).toBe(1)
    await act(async () => { await confirmed[0].onConfirm() })
    const sent = calls.find(c => c.path === '/api/admin/video-courses/delete')
    expect(sent.body).toEqual({ id: 'vc_1' })
  })

  it('publishes a new course immediately, without an id', async () => {
    await mount()
    await tap(host, 'دوره ویدیویی جدید')
    const form = await openLastSheet()
    expect(txt(form)).toContain('دوره ویدیویی جدید')
    const title = [...form.querySelectorAll('input')].find(input => (input.placeholder || '').includes('تمرین با وزن بدن'))
    await typeInto(title, 'دوره آزمایشی')
    const submit = [...form.querySelectorAll('button')].find(b => b.textContent.trim() === 'انتشار دوره')
    await act(async () => { submit.click(); await new Promise(r => setTimeout(r, 0)) })
    const saved = calls.find(c => c.path === '/api/admin/video-courses/save')
    expect(saved.body.title).toBe('دوره آزمایشی')
    expect(saved.body.active).toBe(true)
    expect('id' in saved.body).toBe(false)
  })

  it('sends an edit with its id and keeps the published state', async () => {
    await mount()
    await tap(host, 'ویرایش')
    const form = await openLastSheet()
    expect(txt(form)).toContain('ویرایش دوره ویدیویی')
    const submit = [...form.querySelectorAll('button')].find(b => b.textContent.trim() === 'ذخیره تغییرات')
    await act(async () => { submit.click(); await new Promise(r => setTimeout(r, 0)) })
    const saved = calls.find(c => c.path === '/api/admin/video-courses/save')
    expect(saved.body.id).toBe('vc_1')
    expect(saved.body.title).toBe('دوره کات')
    expect(saved.body.active).toBe(true)
  })

  it('allows adding attachments and sends them in save payload', async () => {
    await mount()
    await tap(host, 'ویرایش')
    const form = await openLastSheet()
    await tap(form, 'افزودن فایل ضمیمه / داکیومنت')

    const titleInput = [...form.querySelectorAll('input')].find(input => (input.placeholder || '').includes('عنوان فایل یا جزوه دوره'))
    expect(titleInput).toBeTruthy()
    await typeInto(titleInput, 'برنامه تمرینی PDF')

    const urlInput = [...form.querySelectorAll('input')].find(input => (input.placeholder || '').includes('لینک مستقیم دانلود فایل دوره'))
    expect(urlInput).toBeTruthy()
    await typeInto(urlInput, 'https://example.com/plan.pdf')

    const submit = [...form.querySelectorAll('button')].find(b => b.textContent.trim() === 'ذخیره تغییرات')
    await act(async () => { submit.click(); await new Promise(r => setTimeout(r, 0)) })

    const saved = calls.find(c => c.path === '/api/admin/video-courses/save')
    expect(saved.body.attachments).toEqual([
      { title: 'برنامه تمرینی PDF', url: 'https://example.com/plan.pdf', description: '', type: 'pdf', isPreview: false }
    ])
  })

  it('approves a coach submission with the note the reviewer typed', async () => {
    await mount()
    await tap(host, 'در انتظار تایید')
    expect(txt(host)).toContain('دوره مربی سارا')
    expect(txt(host)).toContain('مربی سارا')

    const note = [...host.querySelectorAll('input')].find(input => (input.placeholder || '').includes('توضیح برای مربی'))
    await typeInto(note, 'کیفیت خوب است')
    await tap(host, 'تایید و انتشار')

    const sent = calls.find(c => c.path === '/api/admin/video-courses/submissions/review')
    expect(sent.body).toEqual({ id: 'vcsub_1', action: 'approve', note: 'کیفیت خوب است' })
    expect(txt(host)).not.toContain('دوره مربی سارا')
  })

  it('refuses to reject a submission without telling the coach why', async () => {
    await mount()
    await tap(host, 'در انتظار تایید')
    await tap(host, 'رد')
    expect(calls.some(c => c.path === '/api/admin/video-courses/submissions/review')).toBe(false)
    expect(toasts.at(-1)).toContain('توضیح')
  })

  it('approves a purchase request, which is what grants access', async () => {
    await mount()
    await tap(host, 'خریدها')
    expect(txt(host)).toContain('نیما')
    expect(txt(host)).toContain('دوره کات')
    // The sub-tab says «در انتظار تایید» too, so the row's action is matched exactly.
    const approve = [...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'تایید')
    await act(async () => { approve.click(); await new Promise(r => setTimeout(r, 0)) })
    const sent = calls.find(c => c.path === '/api/admin/video-courses/purchases/review')
    expect(sent.body).toEqual({ id: 'vcp_1', action: 'approve', note: '' })
    expect(txt(host)).not.toContain('نیما')
  })
})
