// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachProfileEditorPage from '../../../views/admin/tabs/coach-editor/CoachProfileEditorPage.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const calls = []
vi.mock('../../../shared/api/api.js', () => ({
  api: vi.fn((path, opts) => {
    calls.push({ path, body: opts?.body ? JSON.parse(opts.body) : null, method: opts?.method || 'GET' })
    return Promise.resolve({ ok: true })
  }),
}))

const toasts = []
vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({ toast: message => toasts.push(message) })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})

const COACH = {
  id: 'c_1',
  userId: 'u_9',
  name: 'استاد امینی',
  specialty: 'بدنسازی و فیتنس',
  category: 'bodybuilding',
  location: 'تهران، سعادت‌آباد',
  photoUrl: '/api/exercise-media/coach.jpg',
  bio: 'مربی حرفه‌ای بدنسازی با بیش از ده سال سابقه هدایت ورزشکاران در سطوح مبتدی تا مسابقات کشوری و بین‌المللی.',
  aboutStructured: { experienceYears: '10', methodology: 'اضافه بار تدریجی' },
  services: ['برنامه تمرینی', 'برنامه غذایی', 'آنالیز فرم'],
  gallery: [{ url: '/a.jpg' }, { url: '/b.jpg' }, { url: '/c.jpg' }],
  certificates: [{ title: 'مربیگری درجه ۱', issuer: 'فدراسیون' }],
  packages: [{ id: 'monthly_plan', title: 'پکیج ماهانه', period: 'ماهانه', desc: 'برنامه + رژیم', price: 1200000 }],
  maxCapacity: 20,
  commissionPct: 15,
  classesCount: 1,
  sessionPrice: 350000,
  monthlyPackagePrice: 1200000,
  vipPackagePrice: 2400000,
  gymClasses: [
    {
      id: 'class_1', title: 'سانس نوبت صبح', tier: 'نیمه‌خصوصی', level: 'تمام سطوح',
      days: ['شنبه', 'دوشنبه'], time: '۰۸:۰۰ الی ۰۹:۳۰', schedule: 'شنبه، دوشنبه • ۰۸:۰۰ الی ۰۹:۳۰',
      venue: 'سالن اصلی', price: 1800000, period: 'ترم ماهانه', capacity: 6, booked: 4, freeSeats: 2,
      isFull: false, category: 'in_person', features: [],
    },
  ],
  honors: [{ id: 'hnr_1', title: 'مدال طلای کشوری', issuer: 'فدراسیون', year: '۱۴۰۲', type: 'gold_medal', rank: 'قهرمان' }],
  careerTimeline: [{ id: 'career_1', club: 'باشگاه انرژی', role: 'مربی بدنسازی', period: '۱۳۹۹ تا ۱۴۰۲', isCurrent: false, highlights: [] }],
  caseStudies: [
    {
      id: 'cs_1', traineeName: 'سارا محمدی', traineeRole: 'کارمند', category: 'چربی‌سوزی',
      durationWeeks: 12, durationText: '۱۲ هفته', startWeight: 92, endWeight: 78,
      beforePhoto: '/before.jpg', afterPhoto: '/after.jpg', story: 'با برنامه منظم به نتیجه رسید.',
      keyResults: ['کاهش ۱۴ کیلو'], completedDate: '۱۴۰۴',
    },
  ],
  phone: '۰۹۱۲۱۲۳۴۵۶۷',
  email: 'coach@example.com',
  instagram: '@coach',
  telegram: '',
  whatsapp: '09121234567',
  bale: '',
  tiktok: '',
  showInDedicatedSheet: true,
  joinDate: '۱۴۰۳/۰۱/۱۵',
  status: 'verified',
}

const txt = host => host.innerText
const button = (host, label) => [...host.querySelectorAll('button')].find(item => item.textContent.includes(label))
const tap = async (host, label) => {
  const el = button(host, label)
  expect(el, `button "${label}"`).toBeTruthy()
  await act(async () => {
    el.click()
    await new Promise(resolve => setTimeout(resolve, 0))
  })
  return el
}

describe('CoachProfileEditorPage', () => {
  let host
  let root

  beforeEach(() => {
    calls.length = 0
    toasts.length = 0
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  const mount = async coach => {
    await act(async () => {
      root.render(
        <MemoryRouter>
          <CoachProfileEditorPage coach={coach} onClose={vi.fn()} onSaved={vi.fn()} />
        </MemoryRouter>
      )
      await new Promise(resolve => setTimeout(resolve, 0))
    })
  }

  it('opens as a full page with every profile section as a tab', async () => {
    await mount(COACH)
    const content = txt(host)
    expect(content).toContain('پروفایل مربی: استاد امینی')
    expect(content).toContain('هویت و برند')
    expect(content).toContain('درباره مربی')
    expect(content).toContain('گالری و مدارک')
    expect(content).toContain('قیمت و بسته‌ها')
    expect(content).toContain('کلاس‌های حضوری')
    expect(content).toContain('افتخارات و سابقه')
    expect(content).toContain('کیس‌استادی')
    expect(content).toContain('ارتباط و نمایش')
    expect(content).toContain('۱۰۰٪')
    expect(content).toContain('همه بخش‌ها تکمیل است')
  })

  it('switches tabs and shows the records of that section', async () => {
    await mount(COACH)

    await tap(host, 'کیس‌استادی')
    expect(txt(host)).toContain('سارا محمدی')

    await tap(host, 'کلاس‌های حضوری')
    expect(txt(host)).toContain('سانس نوبت صبح')
    expect(txt(host)).toContain('شنبه، دوشنبه • ۰۸:۰۰ الی ۰۹:۳۰')

    await tap(host, 'افتخارات و سابقه')
    expect(txt(host)).toContain('مدال طلای کشوری')
    expect(txt(host)).toContain('باشگاه انرژی')
  })

  it('sends the whole profile — media, credentials, classes and cleaned contacts — to the admin save route', async () => {
    await mount(COACH)
    await tap(host, 'ذخیره و انتشار')

    const saved = calls.find(call => call.path === '/api/admin/coaches/save')
    expect(saved, 'the editor posts to the admin save route').toBeTruthy()
    expect(saved.body).toMatchObject({
      id: 'c_1',
      userId: 'u_9',
      status: 'verified',
      name: 'استاد امینی',
      location: 'تهران، سعادت‌آباد',
      services: ['برنامه تمرینی', 'برنامه غذایی', 'آنالیز فرم'],
      maxCapacity: 20,
      classesCount: 1,
      showInDedicatedSheet: true,
      instagram: 'coach',
      phone: '09121234567',
      whatsapp: '09121234567',
    })
    expect(saved.body.gallery).toHaveLength(3)
    expect(saved.body.certificates).toHaveLength(1)
    expect(saved.body.honors).toHaveLength(1)
    expect(saved.body.careerTimeline).toHaveLength(1)
    expect(saved.body.caseStudies).toHaveLength(1)
    expect(saved.body.gymClasses[0].schedule).toBe('شنبه، دوشنبه • ۰۸:۰۰ الی ۰۹:۳۰')
    expect(saved.body.packages[0]).toMatchObject({ title: 'پکیج ماهانه', price: 1200000 })
    expect(saved.body.aboutStructured.experienceYears).toBe('10')
    expect(toasts.at(-1)).toContain('بروزرسانی')
  })

  it('blocks saving a new coach without a name and points at the identity tab', async () => {
    await mount(null)
    const content = txt(host)
    expect(content).toContain('ثبت مربی جدید در بیوپاد')
    expect(content).toContain('تصویر پرتره حرفه‌ای')

    await tap(host, 'ثبت مربی')
    expect(toasts.at(-1)).toContain('نام مربی الزامی است')
    expect(calls.some(call => call.path === '/api/admin/coaches/save')).toBe(false)
  })
})
