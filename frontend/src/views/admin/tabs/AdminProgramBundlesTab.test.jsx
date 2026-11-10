// @vitest-environment happy-dom
// The admin desk for 360° bundles: the scope switch separates the published bank from the
// admin's private drafts, and both actions (publish, delete) go through the API that owns them.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminProgramBundlesTab from './AdminProgramBundlesTab.jsx'
import { ProgramBundleFormModal } from './ProgramBundleFormModal.jsx'
import { confirmSheet } from '@app/sheets.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ toast: vi.fn(), openSheet: vi.fn(), sheets: [], api: vi.fn() }))

vi.mock('@store/ui/useUI.js', () => {
  const snap = () => ({
    toast: mocks.toast,
    openSheet: (render, opts) => {
      mocks.openSheet(render, opts)
      const sheet = { render, opts }
      mocks.sheets.push(sheet)
      return sheet
    },
  })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})
vi.mock('@app/sheets.jsx', () => ({ confirmSheet: vi.fn(opts => opts.onConfirm()) }))
vi.mock('@shared/api/api.js', () => ({ api: (...args) => mocks.api(...args) }))

const publishedBundle = {
  id: 'bundle_pub',
  title: 'پکیج جامع تابستانه',
  subtitle: 'تمرین و رژیم و مکمل',
  category: 'hypertrophy',
  level: 'متوسط',
  duration: '۸ هفته',
  published: true,
  workout: { splitTitle: 'PPL ۵ روزه', daysCount: 5, data: [{ dayId: 'd1', title: 'روز اول', exercises: [{ id: 'e1', name: 'پرس سینه', sets: 4, reps: '8' }] }] },
  nutrition: { title: 'رژیم حجم', targetKcal: 2650, proteinG: 175, carbsG: 285, fatG: 65 },
  supplements: { title: 'استک حجم', items: [{ name: 'کراتین', dosage: '۵ گرم', timing: 'بعد تمرین' }] },
}

const draftBundle = {
  id: 'bundle_draft',
  title: 'پکیج پیش‌نویس خصوصی',
  subtitle: '',
  category: 'cutting',
  level: 'پیشرفته',
  duration: '۱۲ هفته',
  published: false,
  workout: { splitTitle: 'بالاتنه/پایین‌تنه', daysCount: 4, data: [{ dayId: 'd1', title: 'روز اول', exercises: [{ id: 'e2', name: 'اسکوات', sets: 5, reps: '5' }] }] },
  nutrition: { title: 'رژیم کات', targetKcal: 2100, proteinG: 190, carbsG: 160, fatG: 45 },
  supplements: { title: 'استک کات', items: [{ name: 'کارنیتین', dosage: '۲ گرم' }] },
}

const mounted = []
async function mount(el) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  await act(async () => root.render(el))
  return host
}

const buttonByText = (host, text) => [...host.querySelectorAll('button')].find(b => b.textContent.includes(text))

beforeEach(() => {
  mocks.api.mockReset()
  mocks.toast.mockReset()
  mocks.openSheet.mockReset()
  mocks.sheets.length = 0
  confirmSheet.mockClear()
  mocks.api.mockImplementation(async path => {
    if (path === '/api/admin/program-bundles') return { ok: true, bundles: [publishedBundle, draftBundle] }
    if (path === '/api/admin/system-routines') {
      return {
        systemRoutines: [{
          id: 'sys_ppl',
          nameFa: 'پوش پول لگز',
          routines: [{ key: 'r_1', name: 'روز سینه', ex: [{ id: '001', sets: 4, reps: 8, weight: 60 }] }],
        }],
      }
    }
    if (path === '/api/admin/diet-templates') {
      return { ok: true, templates: [{ id: 'tmpl_1', title: 'رژیم حجم', targetCalories: 2500, proteinGrams: 170, carbsGrams: 260, fatsGrams: 70 }] }
    }
    if (path === '/api/admin/supplement-stacks') {
      return { ok: true, stacks: [{ id: 'stack_1', name: 'استک حجم', supplements: [{ name: 'کراتین', dosage: '۵ گرم' }] }] }
    }
    if (path === '/api/admin/program-bundles/status') return { ok: true, bundle: { ...draftBundle, published: true } }
    if (path === '/api/admin/program-bundles/delete') return { ok: true }
    return { ok: true }
  })
})

afterEach(() => {
  for (const root of mounted.splice(0)) act(() => root.unmount())
  document.body.innerHTML = ''
})

describe('AdminProgramBundlesTab', () => {
  it('lists public and private bundles and filters by scope', async () => {
    const host = await mount(<AdminProgramBundlesTab />)
    await act(async () => { await Promise.resolve() })

    expect(host.textContent).toContain('پکیج جامع تابستانه')
    expect(host.textContent).toContain('پکیج پیش‌نویس خصوصی')
    expect(host.textContent).toContain('منتشرشده عمومی')
    expect(host.textContent).toContain('پیش‌نویس خصوصی')

    await act(async () => buttonByText(host, 'پکیج‌های خصوصی ادمین').click())
    expect(host.textContent).toContain('پکیج پیش‌نویس خصوصی')
    expect(host.textContent).not.toContain('پکیج جامع تابستانه')

    await act(async () => buttonByText(host, 'موارد عمومی ادمین').click())
    expect(host.textContent).toContain('پکیج جامع تابستانه')
    expect(host.textContent).not.toContain('پکیج پیش‌نویس خصوصی')
  })

  it('publishes a draft through the status route', async () => {
    const host = await mount(<AdminProgramBundlesTab />)
    await act(async () => { await Promise.resolve() })

    await act(async () => buttonByText(host, 'انتشار عمومی').click())

    expect(mocks.api).toHaveBeenCalledWith('/api/admin/program-bundles/status', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ id: 'bundle_draft', published: true }),
    }))
    expect(mocks.toast).toHaveBeenCalledWith(expect.stringContaining('منتشر شد'))
  })

  it('deletes a bundle only through the confirm sheet', async () => {
    const host = await mount(<AdminProgramBundlesTab />)
    await act(async () => { await Promise.resolve() })

    const deleteButtons = [...host.querySelectorAll('button')].filter(b => b.textContent.trim() === 'حذف')
    // Cards follow the list order: the published one first, the draft second.
    await act(async () => deleteButtons[1].click())

    expect(confirmSheet).toHaveBeenCalledTimes(1)
    expect(mocks.api).toHaveBeenCalledWith('/api/admin/program-bundles/delete', expect.objectContaining({
      body: JSON.stringify({ id: 'bundle_draft' }),
    }))
  })

  it('opens the bundle form through the shared sheet container', async () => {
    const host = await mount(<AdminProgramBundlesTab />)
    await act(async () => { await Promise.resolve() })

    await act(async () => buttonByText(host, 'ساخت پکیج جامع جدید').click())

    expect(mocks.openSheet).toHaveBeenCalledTimes(1)
    const { opts, render } = mocks.sheets[0]
    expect(opts.kind).toBe('center')
    const element = render(vi.fn())
    expect(element.type).toBe(ProgramBundleFormModal)
    expect(element.props.bundle).toBeNull()
    expect(typeof element.props.onSaved).toBe('function')
  })
})

describe('ProgramBundleFormModal', () => {
  it('snapshots the chosen routine, diet and stack into one bundle', async () => {
    const onSaved = vi.fn()
    const onClose = vi.fn()
    const host = await mount(<ProgramBundleFormModal bundle={null} onClose={onClose} onSaved={onSaved} />)
    await act(async () => { await Promise.resolve() })

    const title = host.querySelector('input[type="text"]')
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    await act(async () => {
      setValue.call(title, 'پکیج آزمایشی')
      title.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const selects = [...host.querySelectorAll('select')]
    const pick = async (index, value) => {
      const setSelect = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set
      await act(async () => {
        setSelect.call(selects[index], value)
        selects[index].dispatchEvent(new Event('change', { bubbles: true }))
      })
    }
    // The first select is the category; the three inside «اجزای پکیج» follow it.
    await pick(1, 'sys_ppl')
    await pick(2, 'tmpl_1')
    await pick(3, 'stack_1')

    await act(async () => {
      host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    const saveCall = mocks.api.mock.calls.find(([path]) => path === '/api/admin/program-bundles')
    expect(saveCall).toBeTruthy()
    const body = JSON.parse(saveCall[1].body)
    expect(body.title).toBe('پکیج آزمایشی')
    expect(body.workout).toMatchObject({
      splitTitle: 'پوش پول لگز',
      daysCount: 1,
      data: [expect.objectContaining({
        dayId: 'r_1',
        exercises: [expect.objectContaining({ id: '001', sets: 4, reps: '8', load: '60 kg' })],
      })],
    })
    expect(body.nutrition).toMatchObject({ title: 'رژیم حجم', targetKcal: 2500, proteinG: 170 })
    expect(body.supplements).toMatchObject({ title: 'استک حجم', items: [expect.objectContaining({ name: 'کراتین' })] })
    expect(body.published).toBe(true)
    expect(onSaved).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
