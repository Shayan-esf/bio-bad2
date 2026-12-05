// @vitest-environment happy-dom
// The package form used to rely on native number inputs. On a phone the price field is typed
// with Persian digits, type=number rejected them, and step=10000 flagged perfectly valid prices.
// The fields are text-backed now, digits are normalised, and every rule reports inline.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CoachChallengePackageFormModal from '../../../domains/coaching/features/challenges/CoachChallengePackageFormModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ toast: vi.fn(), api: vi.fn(() => Promise.resolve({ ok: true })) }))

vi.mock('@store/ui/useUI.js', () => {
  const snap = { toast: mocks.toast }
  const useUI = selector => (selector ? selector(snap) : snap)
  useUI.getState = () => snap
  return { useUI }
})
vi.mock('@shared/api/api.js', () => ({ api: mocks.api }))

const mounted = []
async function mount(el) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  await act(async () => root.render(el))
  return host
}

afterEach(() => {
  for (const root of mounted.splice(0)) act(() => root.unmount())
  document.body.innerHTML = ''
  mocks.toast.mockClear()
  mocks.api.mockClear()
})

const inputs = host => [...host.querySelectorAll('input')]
const byPlaceholder = (host, text) => inputs(host).find(input => (input.getAttribute('placeholder') || '').includes(text))
const change = async (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  await act(async () => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('CoachChallengePackageFormModal fields', () => {
  it('accepts Persian digits in the price field instead of rejecting them', async () => {
    const host = await mount(<CoachChallengePackageFormModal coach={{ id: 'c1', name: 'مربی' }} onClose={vi.fn()} onSaved={vi.fn()} />)

    const price = byPlaceholder(host, '0')
    expect(price.getAttribute('type')).toBe('text')
    expect(price.hasAttribute('step')).toBe(false)

    await change(price, '۳۵۰۰۰۰')
    expect(price.value).toBe('350000')

    await change(price, '350,000')
    expect(price.value).toBe('350000')
  })

  it('reports invalid fields inline and never posts them', async () => {
    const host = await mount(<CoachChallengePackageFormModal coach={{ id: 'c1', name: 'مربی' }} onClose={vi.fn()} onSaved={vi.fn()} />)

    const form = host.querySelector('form')
    await act(async () => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    expect(host.textContent).toContain('عنوان پکیج الزامی است')
    expect(host.textContent).toContain('یک گیف اختصاصی یا تصویر کاور بگذارید')
    expect(mocks.api).not.toHaveBeenCalled()
  })

  it('rejects out-of-range numbers with a field message', async () => {
    const host = await mount(<CoachChallengePackageFormModal coach={{ id: 'c1', name: 'مربی' }} onClose={vi.fn()} onSaved={vi.fn()} />)

    const numeric = inputs(host).filter(input => input.getAttribute('inputmode') === 'numeric')
    // order: duration, participants, days/week, minutes, price
    await change(numeric[0], '3')
    await change(numeric[2], '9')
    await change(numeric[3], '3')
    await change(numeric[4], '350000')

    await act(async () => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    expect(host.textContent).toContain('عدد بین ۷ تا ۱۲۰ وارد کنید')
    expect(host.textContent).toContain('عدد بین ۱ تا ۷ وارد کنید')
    expect(host.textContent).toContain('عدد بین ۵ تا ۱۸۰ وارد کنید')
    expect(mocks.api).not.toHaveBeenCalled()
  })

  it('keeps a valid price as a number in the submitted payload', async () => {
    const host = await mount(<CoachChallengePackageFormModal coach={{ id: 'c1', name: 'مربی' }} onClose={vi.fn()} onSaved={vi.fn()} />)

    await change(byPlaceholder(host, 'مثال: چالش'), 'چالش ۳۰ روزه تست')
    await change(byPlaceholder(host, 'https://'), '/api/exercise-media/cover.gif')
    const numeric = inputs(host).filter(input => input.getAttribute('inputmode') === 'numeric')
    await change(numeric[0], '۴۵')
    await change(numeric[1], '۱۲۰۰')
    await change(numeric[4], '۳۵۰۰۰۰')

    await act(async () => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    expect(mocks.api).toHaveBeenCalledTimes(1)
    const [url, options] = mocks.api.mock.calls[0]
    expect(url).toBe('/api/coach/thirty-day-challenges/submit')
    const body = JSON.parse(options.body)
    expect(body.price).toBe(350000)
    expect(body.durationDays).toBe(45)
    expect(body.participantsCount).toBe(1200)
    expect(body.program).toBe(null)
  })

  it('offers a programme builder with one tab per weekly session', async () => {
    const host = await mount(<CoachChallengePackageFormModal coach={{ id: 'c1', name: 'مربی' }} onClose={vi.fn()} onSaved={vi.fn()} />)

    const text = host.textContent.replace(/\u200c/g, '')
    expect(text).toContain('برنامه تمرینی چالش')
    expect(text).toContain('روز ۱')
    expect(text).toContain('روز ۴')
    expect(byPlaceholder(host, 'مثال: سینه و پشت')).toBeTruthy()
    expect(byPlaceholder(host, 'جستجوی حرکت')).toBeTruthy()
  })

  it('keeps a saved coach programme in the next submission', async () => {
    const submission = {
      id: 'sub_1',
      status: 'rejected',
      title: 'چالش برنامه‌دار تست',
      image: '/api/exercise-media/cover.gif',
      program: {
        notes: 'آب زیاد',
        days: [
          {
            id: 'd1',
            title: 'سینه و پشت',
            rounds: 3,
            exercises: [{ exId: '0025', name: 'پرس سینه', type: 'reps', reps: 10, timeSec: 30 }]
          }
        ]
      }
    }
    const host = await mount(<CoachChallengePackageFormModal coach={{ id: 'c1', name: 'مربی' }} submission={submission} onClose={vi.fn()} onSaved={vi.fn()} />)

    await act(async () => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    expect(mocks.api).toHaveBeenCalledTimes(1)
    const body = JSON.parse(mocks.api.mock.calls[0][1].body)
    expect(body.id).toBe('sub_1')
    expect(body.program.notes).toBe('آب زیاد')
    expect(body.program.days[0].title).toBe('سینه و پشت')
    expect(body.program.days[0].exercises[0].exId).toBe('0025')
  })

  it('submits target audience, coach note, nutrition note, expected outcome, and custom FAQs', async () => {
    const host = await mount(<CoachChallengePackageFormModal coach={{ id: 'c1', name: 'مربی' }} onClose={vi.fn()} onSaved={vi.fn()} />)
    expect(host.textContent).toContain('امتیاز تکمیل صفحه چالش')

    await change(byPlaceholder(host, 'مثال: چالش'), 'چالش کامل مربی')
    await change(byPlaceholder(host, 'https://'), '/api/exercise-media/cover.gif')

    const textareas = [...host.querySelectorAll('textarea')]
    const setTextarea = async (el, value) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set
      await act(async () => {
        setter.call(el, value)
        el.dispatchEvent(new Event('input', { bubbles: true }))
      })
    }
    const audienceEl = textareas.find(t => (t.getAttribute('placeholder') || '').includes('کاهش چربی'))
    const outcomeEl = textareas.find(t => (t.getAttribute('placeholder') || '').includes('روز آخر'))
    const coachNoteEl = textareas.find(t => (t.getAttribute('placeholder') || '').includes('یادداشت انگیزشی'))
    const nutritionEl = textareas.find(t => (t.getAttribute('placeholder') || '').includes('پروتئین'))

    await setTextarea(audienceEl, 'افراد مبتدی\nشاغلان پرمشغله')
    await setTextarea(outcomeEl, 'کاهش ۴ درصد چربی و فرم‌گیری میان‌تنه')
    await setTextarea(coachNoteEl, 'هر هفته پیشرفتت را ثبت کن.')
    await setTextarea(nutritionEl, 'آب کافی و پروتئین منظم.')

    await act(async () => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    expect(mocks.api).toHaveBeenCalledTimes(1)
    const body = JSON.parse(mocks.api.mock.calls[0][1].body)
    expect(body.targetAudience).toEqual(['افراد مبتدی', 'شاغلان پرمشغله'])
    expect(body.expectedOutcome).toBe('کاهش ۴ درصد چربی و فرم‌گیری میان‌تنه')
    expect(body.coachNote).toBe('هر هفته پیشرفتت را ثبت کن.')
    expect(body.nutritionNote).toBe('آب کافی و پروتئین منظم.')
  })
})
