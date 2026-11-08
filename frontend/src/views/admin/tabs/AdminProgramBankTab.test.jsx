// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminProgramBankTab from './AdminProgramBankTab.jsx'
import {
  fetchAdminDietTemplates,
  saveAdminDietTemplate,
  deleteAdminDietTemplate,
} from '@domains/nutrition/lib/diet/diet-api.js'
import {
  fetchAdminSupplementStacks,
  saveAdminSupplementStack,
  deleteAdminSupplementStack,
} from '@domains/nutrition/lib/supplements/supplement-api.js'
import { confirmSheet } from '@app/sheets.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const toastMock = vi.hoisted(() => vi.fn())

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ toast: toastMock }),
}))

vi.mock('@app/sheets.jsx', () => ({
  confirmSheet: vi.fn(opts => opts.onConfirm()),
}))

vi.mock('@domains/nutrition/lib/diet/diet-api.js', () => ({
  fetchAdminDietTemplates: vi.fn(),
  saveAdminDietTemplate: vi.fn(),
  deleteAdminDietTemplate: vi.fn(),
}))

vi.mock('@domains/nutrition/lib/supplements/supplement-api.js', () => ({
  fetchAdminSupplementStacks: vi.fn(),
  saveAdminSupplementStack: vi.fn(),
  deleteAdminSupplementStack: vi.fn(),
}))

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  vi.clearAllMocks()
  fetchAdminDietTemplates.mockResolvedValue({ ok: true, templates: [publishedDiet, draftDiet] })
  fetchAdminSupplementStacks.mockResolvedValue({ ok: true, stacks: [publishedStack] })
  saveAdminDietTemplate.mockResolvedValue({ ok: true })
  saveAdminSupplementStack.mockResolvedValue({ ok: true })
  deleteAdminDietTemplate.mockResolvedValue({ ok: true })
  deleteAdminSupplementStack.mockResolvedValue({ ok: true })
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const publishedDiet = {
  id: 'tmpl_pub',
  title: 'رژیم عمومی منتشرشده',
  goal: 'hypertrophy',
  goalLabel: 'حجم خشک',
  targetCalories: 2400,
  proteinGrams: 170,
  carbsGrams: 250,
  fatsGrams: 65,
  generalNotes: '',
  published: true,
  meals: [{ id: 'slot_breakfast', key: 'breakfast', label: 'صبحانه', items: [{ id: 'f1', name: 'تخم مرغ', amount: '۳ عدد', kcal: 210, protein: 18, carbs: 2, fat: 14 }] }],
}

const draftDiet = {
  id: 'tmpl_draft',
  title: 'رژیم پیش‌نویس مخفی',
  goal: 'cutting',
  goalLabel: 'کات',
  targetCalories: 1800,
  proteinGrams: 160,
  carbsGrams: 140,
  fatsGrams: 60,
  generalNotes: '',
  published: false,
  meals: [],
}

const publishedStack = {
  id: 'stack_pub',
  name: 'استک عمومی منتشرشده',
  desc: 'ترکیب',
  target: 'حجم',
  published: true,
  supplements: [{ name: 'کراتین', dosage: '۵ گرم', timing: 'بعد تمرین', method: 'با آب' }],
}

async function renderTab() {
  await act(async () => {
    root.render(<AdminProgramBankTab />)
  })
}

function buttonByText(text) {
  return Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes(text))
}

function setInputValue(input, value) {
  const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  act(() => {
    setValue.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

async function submitDesigner() {
  await act(async () => {
    host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
}

describe('AdminProgramBankTab publishing desk', () => {
  it('lists diet templates with honest published/draft badges', async () => {
    await renderTab()

    expect(fetchAdminDietTemplates).toHaveBeenCalledTimes(1)
    expect(host.textContent).toContain('رژیم عمومی منتشرشده')
    expect(host.textContent).toContain('رژیم پیش‌نویس مخفی')
    expect(host.textContent).toContain('منتشرشده · برای همه مربیان')
    expect(host.textContent).toContain('پیش‌نویس · فقط ادمین')
  })

  it('publishes a draft into the public bank', async () => {
    await renderTab()

    await act(async () => buttonByText('انتشار در بانک عمومی').click())

    expect(saveAdminDietTemplate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'tmpl_draft', published: true })
    )
    expect(toastMock).toHaveBeenCalledWith(expect.stringContaining('منتشر شد'))
  })

  it('unpublishes a published template without deleting it', async () => {
    await renderTab()

    await act(async () => buttonByText('لغو انتشار').click())

    expect(saveAdminDietTemplate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'tmpl_pub', published: false })
    )
    expect(deleteAdminDietTemplate).not.toHaveBeenCalled()
  })

  it('authors and publishes a new public diet through the full-screen designer', async () => {
    await renderTab()

    act(() => buttonByText('طراحی رژیم عمومی جدید').click())
    expect(host.textContent).toContain('انتشار عمومی برای همه مربیان')
    expect(host.textContent).toContain('ذخیره در بانک عمومی رژیم')

    setInputValue(host.querySelector('#diet-title'), 'رژیم عمومی تازه')
    act(() => {
      Array.from(host.querySelectorAll('button')).filter(b => b.textContent.includes('افزودن ماده غذایی'))[0].click()
    })
    setInputValue(host.querySelector('[aria-label="نام ماده غذایی صبحانه 1"]'), 'برنج قهوه‌ای')
    await submitDesigner()

    expect(saveAdminDietTemplate).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'رژیم عمومی تازه',
        goal: 'hypertrophy',
        published: true,
        meals: [expect.objectContaining({ key: 'breakfast' })],
      })
    )
    expect(host.querySelector('form')).toBeFalsy()
    expect(toastMock).toHaveBeenCalledWith(expect.stringContaining('منتشر شد'))
  })

  it('saves a diet as a hidden draft when the publish switch is off', async () => {
    await renderTab()

    act(() => buttonByText('طراحی رژیم عمومی جدید').click())
    setInputValue(host.querySelector('#diet-title'), 'رژیم در حال آماده‌سازی')
    act(() => {
      Array.from(host.querySelectorAll('button')).filter(b => b.textContent.includes('افزودن ماده غذایی'))[0].click()
    })
    setInputValue(host.querySelector('[aria-label="نام ماده غذایی صبحانه 1"]'), 'جو دوسر')
    act(() => buttonByText('انتشار عمومی برای همه مربیان').click())
    await submitDesigner()

    expect(saveAdminDietTemplate).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'رژیم در حال آماده‌سازی', published: false })
    )
    expect(toastMock).toHaveBeenCalledWith(expect.stringContaining('پیش‌نویس'))
  })

  it('edits an existing template with its id and current values', async () => {
    await renderTab()

    act(() => host.querySelector('[aria-label="ویرایش رژیم عمومی منتشرشده"]').click())
    expect(host.querySelector('#diet-title').value).toBe('رژیم عمومی منتشرشده')
    expect(host.textContent).toContain('ذخیره تغییرات رژیم')

    setInputValue(host.querySelector('#diet-title'), 'رژیم عمومی ویرایش‌شده')
    await submitDesigner()

    expect(saveAdminDietTemplate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'tmpl_pub', title: 'رژیم عمومی ویرایش‌شده', targetCalories: 2400 })
    )
  })

  it('deletes a template only through the confirm sheet', async () => {
    await renderTab()

    await act(async () => host.querySelector('[aria-label="حذف رژیم پیش‌نویس مخفی"]').click())

    expect(confirmSheet).toHaveBeenCalledTimes(1)
    expect(deleteAdminDietTemplate).toHaveBeenCalledWith('tmpl_draft')
  })

  it('switches to the supplement bank and publishes a manual stack', async () => {
    await renderTab()

    await act(async () => buttonByText('بانک عمومی مکمل').click())
    expect(fetchAdminSupplementStacks).toHaveBeenCalledTimes(1)
    expect(host.textContent).toContain('استک عمومی منتشرشده')

    act(() => buttonByText('طراحی استک عمومی جدید').click())
    expect(host.textContent).toContain('ذخیره در بانک عمومی مکمل')
    setInputValue(host.querySelector('#stack-title'), 'استک عمومی تازه')
    act(() => buttonByText('مکمل دستی').click())
    setInputValue(host.querySelector('[aria-label="نام مکمل 1"]'), 'امگا ۳')
    await submitDesigner()

    expect(saveAdminSupplementStack).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'استک عمومی تازه',
        published: true,
        supplements: [expect.objectContaining({ name: 'امگا ۳' })],
      })
    )
  })

  it('shows an honest error state with retry when the server refuses', async () => {
    fetchAdminDietTemplates.mockResolvedValue({ ok: false, error: 'not signed in' })
    await renderTab()

    expect(host.textContent).toContain('بانک عمومی از سرور دریافت نشد')
    expect(host.textContent).toContain('not signed in')

    fetchAdminDietTemplates.mockResolvedValue({ ok: true, templates: [publishedDiet] })
    await act(async () => buttonByText('تلاش دوباره').click())
    expect(host.textContent).toContain('رژیم عمومی منتشرشده')
  })
})