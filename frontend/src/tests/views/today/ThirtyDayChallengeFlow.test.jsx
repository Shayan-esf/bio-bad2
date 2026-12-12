// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, useLocation } from 'react-router-dom'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const CHALLENGE = {
  id: 'ch30_test',
  title: 'چالش ۳۰ روزه کات',
  subtitle: 'تمرینات پرفشار چربی‌سوزی و کات عضلانی',
  category: 'fat_loss',
  categoryLabel: 'چربی‌سوزی و کات',
  badge: 'محبوب‌ترین',
  level: 'متوسط',
  durationDays: 30,
  daysPerWeek: 4,
  sessionMinutes: 35,
  equipment: 'دمبل و وزن بدن',
  participantsCount: 1840,
  price: 0,
  image: 'https://img/cover.jpg',
  accentColor: '#f59e0b',
  tags: ['HIIT', 'کات'],
  highlights: ['۴ جلسه در هفته', 'افزایش متابولیسم پایه'],
}

// The day plan owns stores, sheets and the plan hook; the flow under test only needs its shell.
vi.mock('../../../domains/today/features/thirty-day-challenges/ThirtyDayChallengeDetailView.jsx', () => ({
  default: ({ challenge, close }) => (
    <div data-testid="detail">
      برنامه روزانه {challenge.title}
      <button type="button" onClick={close}>بازگشت به معرفی</button>
    </div>
  ),
}))

// Only the coach card on the presentation reaches the network; offline keeps the challenge's own snapshot.
const mocks = vi.hoisted(() => ({ api: vi.fn(() => Promise.resolve({})) }))
vi.mock('../../../shared/api/api.js', () => ({ api: mocks.api }))

import ThirtyDayChallengeFlow from '../../../domains/today/features/thirty-day-challenges/ThirtyDayChallengeFlow.jsx'

const settle = () => act(async () => { await new Promise(r => setTimeout(r, 400)) })
const Location = () => <span data-testid="location">{useLocation().pathname}</span>

describe('ThirtyDayChallengeFlow', () => {
  let host, root, closed
  beforeEach(() => {
    closed = 0
    mocks.api.mockClear()
    mocks.api.mockResolvedValue({})
    host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host)
  })
  afterEach(() => { act(() => root.unmount()); host.remove() })

  const mount = async (challenge = CHALLENGE) => {
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/thirty-day-challenges']}>
          <Location />
          <ThirtyDayChallengeFlow challenge={challenge} dayNum={1} close={() => { closed += 1 }} />
        </MemoryRouter>,
      )
    })
  }

  const press = async el => { await act(async () => { el.click() }); await settle() }

  it('opens on the presentation, not the day plan', async () => {
    await mount()
    expect(host.textContent).toContain('چالش ۳۰ روزه کات')
    expect(host.textContent).toContain('تمرینات پرفشار چربی‌سوزی و کات عضلانی')
    expect(host.textContent).toContain('۴ جلسه در هفته')
    expect(host.textContent).toContain('افزایش متابولیسم پایه')
    expect(host.textContent).toContain('۳۰ روز')
    expect(host.textContent).toContain('~۳۵ دقیقه')
    expect(host.textContent).toContain('دمبل و وزن بدن')
    expect(host.textContent).toContain('۱٬۸۴۰ نفر تاکنون در این چالش شرکت کرده‌اند')
    expect(host.textContent).toContain('رایگان')
    expect(host.textContent).toContain('مسیر ۳۰ روزه تو')
    expect(host.textContent).toContain('سازگاری')
    expect(host.textContent).toContain('تثبیت و تحول')
    expect(host.textContent).toContain('چشم‌انداز روز ۳۰')
    expect(host.textContent).toContain('چربی‌سوزی عمیق و کات عضلانی')
    expect(host.textContent).toContain('۱۷ جلسه تمرین')
    expect(host.textContent).toContain('مرحله ۱')
    expect(host.textContent).toContain('چربی کمتر')
    expect(host.textContent).toContain('چطور شروع می‌کنی؟')
    expect(host.textContent).toContain('همین حالا شرکت کن')
    expect(host.textContent).toContain('قبل از شروع، خوب است بدانی')
    expect(host.querySelector('img').getAttribute('src')).toBe('https://img/cover.jpg')
    expect(host.querySelector('video')).toBeNull()
    expect(host.querySelector('[data-testid="detail"]')).toBeNull()
    expect([...host.querySelectorAll('button')].some(b => b.textContent.includes('شرکت در چالش'))).toBe(true)
  })

  it('adapts every duration label when the challenge is not 30 days', async () => {
    await mount({ ...CHALLENGE, durationDays: 45, category: 'general' })
    expect(host.textContent).toContain('چالش ۴۵ روزه')
    expect(host.textContent).toContain('مسیر ۴۵ روزه تو')
    expect(host.textContent).toContain('تقویم ۴۵ روزه')
    expect(host.textContent).toContain('روز ۴۵ نتیجه را ببین')
    expect(host.textContent).toContain('چشم‌انداز روز ۴۵')
    expect(host.textContent).toContain('یک تحول واقعی در ۴۵ روز')
  })

  it('plays the intro video above the presentation when the challenge has one', async () => {
    await mount({ ...CHALLENGE, videoUrl: 'https://cdn/intro.mp4' })
    const video = host.querySelector('video')
    expect(video.getAttribute('src')).toBe('https://cdn/intro.mp4')
    expect(video.getAttribute('poster')).toBe('https://img/cover.jpg')
    expect(host.querySelector('img')).toBeNull()
    const sound = host.querySelector('button[aria-label="پخش صدای ویدیو"]')
    expect(sound).toBeTruthy()
    await act(async () => { sound.click() })
    expect(host.querySelector('button[aria-label="قطع صدای ویدیو"]')).toBeTruthy()
  })

  it('falls back to the banner image when the video cannot load', async () => {
    await mount({ ...CHALLENGE, videoUrl: 'https://cdn/broken.mp4' })
    await act(async () => { host.querySelector('video').dispatchEvent(new Event('error')) })
    expect(host.querySelector('video')).toBeNull()
    expect(host.querySelector('img').getAttribute('src')).toBe('https://img/cover.jpg')
  })

  it('shows the coach behind the challenge and the package price', async () => {
    await mount({ ...CHALLENGE, coachName: 'استاد امینی', coachPhoto: 'https://img/coach.jpg', price: 98000 })
    expect(host.textContent).toContain('استاد امینی')
    expect(host.textContent).toContain('طراح و مربی این چالش')
    expect(host.textContent).toContain('۹۸٬۰۰۰ تومان')
  })

  it('turns the coach row into a profile card with the coach’s public details', async () => {
    mocks.api.mockResolvedValueOnce({
      coach: {
        id: 'c_1', name: 'استاد امینی', specialty: 'کات و آماده‌سازی استیج',
        bio: 'مربی رسمی فدراسیون با هدایت بیش از ۲۰۰ ورزشکار حرفه‌ای',
        experienceYears: 8, activeTrainees: 24, status: 'verified',
      },
    })
    await mount({ ...CHALLENGE, coachId: 'c_1', coachName: 'استاد امینی' })
    await settle()

    expect(mocks.api).toHaveBeenCalledWith('/api/coaches/c_1')
    expect(host.textContent).toContain('کات و آماده‌سازی استیج')
    expect(host.textContent).toContain('مربی رسمی فدراسیون')
    expect(host.textContent).toContain('۸ سال سابقه')
    expect(host.textContent).toContain('۲۴ شاگرد فعال')
    expect([...host.querySelectorAll('button')].some(b => b.textContent.includes('مشاهده پروفایل'))).toBe(true)
    expect([...host.querySelectorAll('button')].some(b => b.textContent.includes('چالش‌های دیگر این مربی'))).toBe(true)
  })

  it('opens the day plan only after the user joins', async () => {
    await mount()
    const join = [...host.querySelectorAll('button')].find(b => b.textContent.includes('شرکت در چالش'))
    await press(join)
    expect(host.querySelector('[data-testid="detail"]').textContent).toContain('برنامه روزانه چالش ۳۰ روزه کات')
    expect(host.textContent).not.toContain('شرکت در چالش')
    expect(closed).toBe(0)
  })

  it('returns to today when the day plan is closed', async () => {
    await mount()
    const join = [...host.querySelectorAll('button')].find(b => b.textContent.includes('شرکت در چالش'))
    await press(join)
    const back = [...host.querySelector('[data-testid="detail"]').querySelectorAll('button')].find(b => b.textContent.includes('بازگشت به معرفی'))
    await press(back)
    expect(closed).toBe(1)
    expect(host.querySelector('[data-testid="location"]').textContent).toBe('/home')
  })

  it('closes the whole flow from the presentation back button', async () => {
    await mount()
    await press(host.querySelector('button[aria-label="بازگشت"]'))
    expect(closed).toBe(1)
  })

  it('closes the presentation on Escape', async () => {
    await mount()
    await act(async () => { window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })) })
    expect(closed).toBe(1)
  })

  it('toggles the pre-start FAQ answers', async () => {
    await mount()
    const faqButtons = [...host.querySelectorAll('button[aria-expanded]')]
    expect(faqButtons).toHaveLength(3)
    expect(faqButtons[0].getAttribute('aria-expanded')).toBe('true')
    expect(host.textContent).toContain('چیزی از دست نمی‌رود')
    await press(faqButtons[1])
    expect(faqButtons[0].getAttribute('aria-expanded')).toBe('false')
    expect(faqButtons[1].getAttribute('aria-expanded')).toBe('true')
    expect(host.textContent).toContain('تجهیزات این چالش: دمبل و وزن بدن')
    await press(faqButtons[1])
    expect(faqButtons[1].getAttribute('aria-expanded')).toBe('false')
  })

  it('reveals the sticky mini header with its own join action once the hero scrolls away', async () => {
    await mount()
    const dialog = host.querySelector('[role="dialog"]')
    expect(host.querySelectorAll('button[aria-label="بازگشت"]')).toHaveLength(1)
    await act(async () => {
      dialog.scrollTop = 600
      dialog.dispatchEvent(new Event('scroll', { bubbles: true }))
    })
    await settle()
    expect(host.querySelectorAll('button[aria-label="بازگشت"]')).toHaveLength(2)
    const joins = [...host.querySelectorAll('button')].filter(b => b.textContent.includes('شرکت در چالش'))
    expect(joins).toHaveLength(2)
    const stickyJoin = joins.find(b => !b.closest('footer'))
    await press(stickyJoin)
    expect(host.querySelector('[data-testid="detail"]')).toBeTruthy()
  })

  it('renders interactive weekly curriculum preview, audience, nutrition, coach note, custom FAQs, and attachment locks', async () => {
    await mount({
      ...CHALLENGE,
      gif: 'https://cdn/preview.gif',
      price: 150000,
      coachName: 'استاد رضایی',
      coachNote: 'هفته اول روی فرم درست تمرکز کن.',
      nutritionNote: 'روزی ۱.۸ گرم پروتئین به‌ازای هر کیلو وزن بدن.',
      targetAudience: ['افراد شاغل با وقت محدود', 'علاقه‌مندان به چربی‌سوزی سریع'],
      faqs: [{ q: 'آیا پشتیبانی دارد؟', a: 'بله، در پنل مربی پاسخگو هستم.' }],
      attachments: [
        { id: 'a1', title: 'راهنمای رایگان', url: 'https://cdn/free.pdf', type: 'pdf', isPreview: true },
        { id: 'a2', title: 'برنامه غذایی کامل', url: 'https://cdn/paid.pdf', type: 'pdf', isPreview: false },
      ],
    })

    expect(host.querySelector('img').getAttribute('src')).toBe('https://cdn/preview.gif')
    expect(host.textContent).toContain('پیش‌نمایش برنامه تمرینی')
    expect(host.textContent).toContain('افراد شاغل با وقت محدود')
    expect(host.textContent).toContain('روزی ۱.۸ گرم پروتئین به‌ازای هر کیلو وزن بدن.')
    expect(host.textContent).toContain('هفته اول روی فرم درست تمرکز کن.')
    expect(host.textContent).toContain('آیا پشتیبانی دارد؟')
    expect(host.textContent).toContain('پیش‌نمایش رایگان')
    expect(host.textContent).toContain('پس از ثبت‌نام')

    const dayTabs = [...host.querySelectorAll('[role="tab"]')]
    expect(dayTabs.length).toBeGreaterThanOrEqual(7)
    expect(dayTabs[0].getAttribute('aria-selected')).toBe('true')
    await press(dayTabs[1])
    expect(dayTabs[1].getAttribute('aria-selected')).toBe('true')

    const saveBtn = host.querySelector('button[aria-label="ذخیره چالش"]')
    expect(saveBtn).toBeTruthy()
    await press(saveBtn)
    expect(host.querySelector('button[aria-label="حذف از ذخیره‌شده‌ها"]')).toBeTruthy()
  })
})
