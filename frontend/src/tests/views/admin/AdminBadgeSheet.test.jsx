// @vitest-environment happy-dom
// Overlay wave, AdminBadgeModal: the badge studio painted its own layer at z-index 10000 and asked
// for confirmation with window.confirm, so nothing the app opened beside it was reachable. It now
// comes through the shared sheet container and the destructive remove goes through confirmSheet.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminBadgeModal from '../../../views/admin/components/AdminBadgeModal.jsx'
import { UserDetail } from '../../../views/admin/components/UserDetail.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ sheets: [], apiCalls: [], confirms: [], toasts: [] }))

vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({
    toast: m => mocks.toasts.push(m),
    openSheet: (render, opts) => {
      const sheet = { render, opts, id: 's' + mocks.sheets.length, lock: vi.fn() }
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
    if (path.startsWith('/api/admin/user?')) {
      return Promise.resolve({
        ok: true,
        user: {
          id: 'u1', name: 'Ali', email: 'ali@example.com', role: 'athlete', admin: false,
          badge: { id: 'gym_legend', title: 'Legend', description: 'For the record breaker' },
        },
        subscription: { tier: 'basic', daysLeft: 10 },
        workouts: [], bodyweight: [], measurements: [], routines: [],
      })
    }
    return Promise.resolve({ ok: true })
  }
}))
vi.mock('../../../store/core/useStore.js', () => {
  const snap = () => ({ user: { id: 'adm', name: 'Admin', admin: true }, S: {}, setUser: vi.fn() })
  const useStore = selector => (selector ? selector(snap()) : snap())
  useStore.getState = snap
  return { useStore }
})
vi.mock('../../../app/sheets.jsx', () => ({
  confirmSheet: opts => { mocks.confirms.push(opts) }
}))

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
  mocks.confirms.length = 0
  mocks.toasts.length = 0
})

describe('AdminBadgeModal overlay wave', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(<AdminBadgeModal user={{ id: 'u1', name: 'Ali' }} onSave={vi.fn()} onRemove={vi.fn()} onClose={vi.fn()} />)
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    const style = panel.getAttribute('style') || ''
    expect(style).not.toContain('position: fixed')
    expect(style).not.toContain('z-index')
    expect(document.querySelector('[style*="z-index: 10000"]')).toBeNull()
  })

  it('is opened by the user detail through the shared sheet container, unlockable', async () => {
    const host = await mount(<UserDetail id="u1" onChanged={vi.fn()} close={vi.fn()} />)
    const openButton = [...host.querySelectorAll('button')].find(b => b.textContent.includes('نشان'))
    expect(openButton, 'the badge section opens the studio').toBeTruthy()
    await act(async () => { openButton.click() })

    expect(mocks.sheets.length).toBe(1)
    const { opts, render } = mocks.sheets[0]
    expect(opts.kind).toBe('center')
    // a backdrop tap used to close the studio, so the sheet stays unlockable
    expect(opts.locked).toBeFalsy()

    const close = vi.fn()
    const el = render(close)
    expect(el.props.onClose).toBe(close)
    expect(el.props.user.id).toBe('u1')
    expect(typeof el.props.onSave).toBe('function')
    expect(typeof el.props.onRemove).toBe('function')
    // the flag mount is gone: the detail panel itself never paints the studio
    expect(host.querySelector('.adm-modal')).toBeNull()
  })

  it('removes the badge only after the confirm sheet is accepted', async () => {
    const onRemove = vi.fn().mockResolvedValue({ ok: true })
    const onClose = vi.fn()
    const host = await mount(
      <AdminBadgeModal user={{ id: 'u1', name: 'Ali' }} currentBadge={{ id: 'gym_legend' }} onRemove={onRemove} onSave={vi.fn()} onClose={onClose} />
    )
    const removeButton = [...host.querySelectorAll('button')].find(b => b.textContent.includes('حذف نشان کاربر'))
    expect(removeButton).toBeTruthy()
    await act(async () => { removeButton.click() })

    expect(mocks.confirms.length).toBe(1)
    expect(mocks.confirms[0].danger).toBe(true)
    expect(mocks.confirms[0].message).toContain('Ali')
    expect(onRemove).not.toHaveBeenCalled()
    expect(onClose).not.toHaveBeenCalled()

    await act(async () => { await mocks.confirms[0].onConfirm() })
    expect(onRemove).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('asks for a custom title before it saves', async () => {
    const onSave = vi.fn()
    const host = await mount(
      <AdminBadgeModal user={{ id: 'u1', name: 'Ali' }} onSave={onSave} onRemove={vi.fn()} onClose={vi.fn()} />
    )
    const customTab = [...host.querySelectorAll('button')].find(b => b.textContent.includes('طراحی نشان سفارشی'))
    await act(async () => { customTab.click() })
    const apply = [...host.querySelectorAll('button')].find(b => b.textContent.includes('تایید و اعطای نشان'))
    // happy-dom has no window.alert; the studio still guards an empty title with it
    const alertStub = vi.fn()
    window.alert = alertStub
    await act(async () => { apply.click() })
    expect(onSave).not.toHaveBeenCalled()
    expect(alertStub, 'the empty-title guard still fires').toHaveBeenCalledTimes(1)
  })
})
