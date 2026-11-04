// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminThirtyDayChallengesTab from '../../../views/admin/tabs/AdminThirtyDayChallengesTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const CHALLENGES = [
  { id: 'ch30_a', title: 'چالش کات', subtitle: 'هشت هفته فشار', category: 'fat_loss', categoryLabel: 'چربی‌سوزی', level: 'پیشرفته', daysPerWeek: 5, sessionMinutes: 40, image: '', accentColor: '#f97316', badge: 'VIP', participantsCount: 1200, active: true },
  { id: 'ch30_b', title: 'چالش میان‌تنه', subtitle: 'سی روز شکم', category: 'core', categoryLabel: 'میان‌تنه', level: 'مبتدی', daysPerWeek: 4, sessionMinutes: 25, image: '', accentColor: '#22d3ee', participantsCount: 0, active: false },
]

const calls = []
vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn((path, opts) => {
    calls.push({ path, body: opts?.body ? JSON.parse(opts.body) : null })
    if (path === '/api/admin/thirty-day-challenges') return Promise.resolve({ challenges: CHALLENGES.map(c => ({ ...c })) })
    if (path === '/api/admin/thirty-day-challenges/seed-defaults') return Promise.resolve({ ok: true, reseeded: 5, challenges: [] })
    return Promise.resolve({ ok: true })
  }),
}))

vi.mock('../../../store/ui/useUI.js', () => ({
  useUI: selector => (selector ? selector({ toast: vi.fn() }) : { toast: vi.fn() }),
}))

const confirmed = []
vi.mock('../../../app/sheets.jsx', () => ({
  confirmSheet: opts => { confirmed.push(opts) },
}))

const txt = host => host.innerText
const btn = (host, label) => [...host.querySelectorAll('button')].find(b => b.textContent.includes(label))
const tap = async (host, label) => {
  const el = btn(host, label)
  expect(el, `button "${label}"`).toBeTruthy()
  await act(async () => { el.click(); await new Promise(r => setTimeout(r, 0)) })
  return el
}
// React tracks the value it wrote, so a plain assignment never looks like a change to onChange.
const typeInto = async (el, value) => act(() => {
  Object.getOwnPropertyDescriptor(el.constructor.prototype, 'value').set.call(el, value)
  el.dispatchEvent(new window.Event('input', { bubbles: true }))
})

describe('AdminThirtyDayChallengesTab', () => {
  let host, root
  beforeEach(() => {
    calls.length = 0; confirmed.length = 0
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  })
  afterEach(() => { act(() => root.unmount()); host.remove() })

  const mount = async () => { await act(async () => { root.render(<AdminThirtyDayChallengesTab />) }) }

  it('loads the catalog and shows header, KPI cards and one card per challenge', async () => {
    await mount()
    expect(calls.some(c => c.path === '/api/admin/thirty-day-challenges')).toBe(true)
    expect(txt(host)).toContain('ساخت و مدیریت چالش‌های ۳۰ روزه')
    expect(txt(host)).toContain('چالش کات')
    expect(txt(host)).toContain('چالش میان‌تنه')
    expect(txt(host)).toContain('کل چالش‌های کاتالوگ')
    expect(txt(host)).toContain('مجموع شرکت‌کنندگان')
    expect(txt(host)).toContain('۵ روز/هفته • ~۴۰ دقیقه')
  })

  it('labels active and hidden challenges with the opposite action', async () => {
    await mount()
    expect(txt(host)).toContain('پنهان‌سازی')
    expect(txt(host)).toContain('نمایش در اپ')
  })

  it('posts the new state to the status route when hiding', async () => {
    await mount()
    const hide = [...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'پنهان‌سازی')
    await act(async () => { hide.click(); await new Promise(r => setTimeout(r, 0)) })
    const sent = calls.find(c => c.path === '/api/admin/thirty-day-challenges/status')
    expect(sent.body).toEqual({ id: 'ch30_a', active: false })
  })

  it('asks before deleting and only then posts the id', async () => {
    await mount()
    await tap(host, 'حذف')
    expect(calls.some(c => c.path === '/api/admin/thirty-day-challenges/delete')).toBe(false)
    expect(confirmed.length).toBe(1)
    await act(async () => { await confirmed[0].onConfirm() })
    const del = calls.find(c => c.path === '/api/admin/thirty-day-challenges/delete')
    expect(del.body).toEqual({ id: 'ch30_a' })
  })

  it('opens the create form from the header button and the edit form from a card', async () => {
    await mount()
    await tap(host, 'ایجاد چالش ۳۰ روزه')
    expect(txt(host)).toContain('ایجاد چالش ۳۰ روزه جدید')
    await tap(host, 'انصراف')
    expect(txt(host)).not.toContain('آدرس تصویر کاور')
    await tap(host, 'ویرایش')
    expect(txt(host)).toContain('ویرایش چالش ۳۰ روزه')
  })

  it('saves a new challenge through the form to the admin save route', async () => {
    await mount()
    await tap(host, 'ایجاد چالش ۳۰ روزه')
    const byPlaceholder = ph => [...host.querySelectorAll('input')].find(i => (i.placeholder || '').startsWith(ph))
    await typeInto(byPlaceholder('مثال: چالش ۳۰ روزه کات'), 'چالش آزمایشی مرورگر')
    await typeInto(byPlaceholder('https://images.unsplash.com'), 'https://img.example/cover.jpg')
    // The header's own «ایجاد چالش ۳۰ روزه» button carries the same words, so match the modal's exactly.
    const submit = [...host.querySelectorAll('button')].find(b => b.textContent.trim() === 'ایجاد چالش')
    expect(submit).toBeTruthy()
    await act(async () => { submit.click(); await new Promise(r => setTimeout(r, 0)) })
    const saved = calls.find(c => c.path === '/api/admin/thirty-day-challenges/save')
    expect(saved.body.title).toBe('چالش آزمایشی مرورگر')
    expect(saved.body.image).toBe('https://img.example/cover.jpg')
    expect(saved.body.durationDays).toBe(30)
  })

  it('filters the grid by the search box', async () => {
    await mount()
    const input = [...host.querySelectorAll('input')].find(i => i.placeholder.includes('جستجو'))
    await typeInto(input, 'میان‌تنه')
    expect(txt(host)).toContain('چالش میان‌تنه')
    expect(txt(host)).not.toContain('چالش کات')
  })

  it('confirms before rebuilding the seeded catalog', async () => {
    await mount()
    await tap(host, 'بازسازی کاتالوگ استاندارد')
    expect(calls.some(c => c.path.endsWith('/seed-defaults'))).toBe(false)
    await act(async () => { await confirmed[0].onConfirm() })
    expect(calls.some(c => c.path.endsWith('/seed-defaults'))).toBe(true)
  })
})
