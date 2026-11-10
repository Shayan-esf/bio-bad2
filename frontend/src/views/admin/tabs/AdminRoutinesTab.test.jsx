// @vitest-environment happy-dom
// Workout-pack scope: a stored plan keeps its movements in `ex`, so the card counts and the
// public/private split are read from the stored shape, not from `exercises`.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminRoutinesTab from './AdminRoutinesTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ toast: vi.fn(), openSheet: vi.fn(), api: vi.fn() }))

vi.mock('@store/ui/useUI.js', () => {
  const snap = () => ({ toast: mocks.toast, openSheet: mocks.openSheet })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})
vi.mock('@app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))
vi.mock('@shared/api/api.js', () => ({ api: (...args) => mocks.api(...args) }))
vi.mock('./RoutineProgramModal.jsx', () => ({ RoutineProgramModal: () => null }))

const publicRoutine = {
  id: 'sys_pub',
  name: 'Push Pull Legs',
  nameFa: 'پوش پول لگز',
  description: 'برنامه حجم',
  difficulty: 'intermediate',
  daysPerWeek: 3,
  published: true,
  routines: [{ key: 'r_1', name: 'روز سینه', ex: [{ id: '001', sets: 4, reps: 8 }] }],
}

const privateRoutine = {
  id: 'sys_private',
  name: 'Private Draft',
  nameFa: 'پیش‌نویس خصوصی',
  description: '',
  difficulty: 'advanced',
  daysPerWeek: 2,
  published: false,
  routines: [{ key: 'r_2', name: 'روز پا', ex: [{ id: '002', sets: 5, reps: 5 }, { id: '003', sets: 3, reps: 10 }] }],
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
  mocks.toast.mockReset()
  mocks.openSheet.mockReset()
  mocks.api.mockReset()
  mocks.api.mockImplementation(async path => {
    if (path === '/api/admin/system-routines') return { systemRoutines: [publicRoutine, privateRoutine] }
    if (path === '/api/admin/system-routines/status') return { ok: true, systemRoutine: { ...publicRoutine, published: false } }
    return { ok: true }
  })
})

afterEach(() => {
  for (const root of mounted.splice(0)) act(() => root.unmount())
  document.body.innerHTML = ''
})

describe('AdminRoutinesTab scope', () => {
  it('counts the movements stored under `ex`', async () => {
    const host = await mount(<AdminRoutinesTab />)
    await act(async () => { await Promise.resolve() })

    expect(host.textContent).toContain('پوش پول لگز')
    expect(host.textContent).toContain('۱ حرکت')
    expect(host.textContent).toContain('۲ حرکت')
  })

  it('separates the public bank from the admin private drafts', async () => {
    const host = await mount(<AdminRoutinesTab />)
    await act(async () => { await Promise.resolve() })

    await act(async () => buttonByText(host, 'پکیج‌های خصوصی ادمین').click())
    expect(host.textContent).toContain('پیش‌نویس خصوصی')
    expect(host.textContent).not.toContain('پوش پول لگز')
    expect(host.textContent).toContain('پیش‌نویس خصوصی')

    await act(async () => buttonByText(host, 'موارد عمومی ادمین').click())
    expect(host.textContent).toContain('پوش پول لگز')
    expect(host.textContent).not.toContain('Private Draft')
  })

  it('withdraws a published pack through the status route', async () => {
    const host = await mount(<AdminRoutinesTab />)
    await act(async () => { await Promise.resolve() })

    await act(async () => buttonByText(host, 'خصوصی‌سازی').click())

    expect(mocks.api).toHaveBeenCalledWith('/api/admin/system-routines/status', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ id: 'sys_pub', published: false }),
    }))
    expect(mocks.toast).toHaveBeenCalledWith(expect.stringContaining('پیش‌نویس خصوصی'))
  })
})
