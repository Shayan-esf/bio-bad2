// @vitest-environment happy-dom
// Overlay wave, UserCreateModal: the create form sat on its own layer (z-index 1000) and kept its
// seven fields in the users tab, which a sheet cannot follow — a sheet body only re-renders with
// its own state. The form state and the in-flight lock now live in UserCreateSheet.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminUsersTab from '../../../views/admin/tabs/AdminUsersTab.jsx'
import UserCreateModal from '../../../views/admin/tabs/users/UserCreateModal.jsx'
import { openUserCreate } from '../../../views/admin/tabs/users/UserCreateSheet.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({
  sheets: [],
  apiCalls: [],
  answers: {},
  toasts: [],
}))

vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({
    toast: m => mocks.toasts.push(m),
    openSheet: (render, opts) => {
      const sheet = {
        render,
        opts,
        id: 's' + mocks.sheets.length,
        locked: opts?.locked || false,
        lock: vi.fn(v => { sheet.locked = v }),
      }
      sheet.close = vi.fn(() => { sheet.closed = true })
      mocks.sheets.push(sheet)
      return sheet
    }
  })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})
vi.mock('../../../shared/api/api.js', () => ({
  api: (path, opts) => {
    mocks.apiCalls.push({ path, body: opts?.body ? JSON.parse(opts.body) : null })
    const answer = mocks.answers[path]
    return answer ? answer() : Promise.resolve({ ok: false })
  }
}))
vi.mock('../../../store/core/useStore.js', () => {
  const snap = () => ({ user: { id: 'adm', name: 'Admin', admin: true }, S: {} })
  const useStore = selector => (selector ? selector(snap()) : snap())
  useStore.getState = snap
  return { useStore }
})
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }))
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))
vi.mock('../../../views/admin/tabs/users/UsersTable.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/users/UsersToolbar.jsx', () => ({
  default: ({ onCreateClick }) => React.createElement('button', { type: 'button', onClick: onCreateClick }, 'create')
}))

const typeText = async (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  await act(async () => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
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
afterEach(() => {
  for (const root of mounted.splice(0)) act(() => root.unmount())
  document.body.innerHTML = ''
  mocks.sheets.length = 0
  mocks.apiCalls.length = 0
  mocks.toasts.length = 0
  mocks.answers = {}
})

describe('UserCreateModal overlay wave', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(<UserCreateModal onClose={vi.fn()} onSubmit={vi.fn()} />)
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    const style = panel.getAttribute('style') || ''
    expect(style).not.toContain('position: fixed')
    expect(style).not.toContain('z-index')
    expect(document.querySelector('[style*="z-index: 1000"]')).toBeNull()
  })

  it('is opened by the tab through the shared sheet container, unlockable', async () => {
    const host = await mount(<AdminUsersTab users={[]} />)
    await act(async () => { host.querySelector('button').click() })
    expect(mocks.sheets.length, 'the create button opens a sheet').toBe(1)
    const sheet = mocks.sheets[0]
    expect(sheet.opts.kind).toBe('center')
    // a backdrop tap used to close the form, so the sheet starts unlocked
    expect(sheet.locked).toBeFalsy()

    const el = sheet.render(sheet.close || vi.fn())
    expect(el.props.canManageAdmins).toBe(true)
    expect(typeof el.props.close).toBe('function')
    expect(typeof el.props.lock).toBe('function')
    expect(host.querySelector('.adm-modal')).toBeNull()
  })

  it('keeps its own field state, submits the form it was shown, and closes on success', async () => {
    let resolvePost
    mocks.answers['/api/admin/user/create'] = () => new Promise(r => { resolvePost = r })
    const onCreated = vi.fn()
    const close = vi.fn()
    openUserCreate({ canManageAdmins: true, onCreated })
    const sheet = mocks.sheets[0]
    const host = await mount(sheet.render(close))

    await typeText(host.querySelector('input[type="text"]'), 'Ali Reza')
    await typeText(host.querySelector('input[type="password"]'), 'secret1')

    const submit = [...host.querySelectorAll('button')].find(b => b.textContent.includes('ثبت و ساخت'))
    expect(submit).toBeTruthy()
    await act(async () => {
      submit.closest('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })

    expect(mocks.apiCalls[0].path).toBe('/api/admin/user/create')
    expect(mocks.apiCalls[0].body.name).toBe('Ali Reza')
    expect(mocks.apiCalls[0].body.password).toBe('secret1')
    expect(mocks.apiCalls[0].body.tier).toBe('pro')
    expect(mocks.apiCalls[0].body.daysLeft).toBe(30)
    expect(sheet.lock).toHaveBeenLastCalledWith(true)
    expect(close).not.toHaveBeenCalled()

    resolvePost({ ok: true, user: { name: 'Ali Reza' } })
    await act(async () => { await Promise.resolve() })
    expect(close).toHaveBeenCalledTimes(1)
    expect(onCreated).toHaveBeenCalledTimes(1)
    expect(sheet.lock).toHaveBeenLastCalledWith(false)
  })

  it('refuses an empty name before it reaches the API', async () => {
    const close = vi.fn()
    openUserCreate({ canManageAdmins: false, onCreated: vi.fn() })
    const host = await mount(mocks.sheets[0].render(close))
    const submit = [...host.querySelectorAll('button')].find(b => b.textContent.includes('ثبت و ساخت'))
    await act(async () => {
      submit.closest('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    })
    expect(mocks.apiCalls.length).toBe(0)
    expect(mocks.toasts.length).toBe(1)
    expect(close).not.toHaveBeenCalled()
  })
})
