// @vitest-environment happy-dom
// Overlay wave, ThirtyDayChallengeFormModal: the challenge form painted its own layer at
// z-index 9999, so any sheet opened while it was up sat underneath it. It now comes through the
// shared sheet container and keeps the backdrop tap that used to dismiss it.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminThirtyDayChallengesTab from '../../../views/admin/tabs/AdminThirtyDayChallengesTab.jsx'
import { ThirtyDayChallengeFormModal } from '../../../views/admin/tabs/ThirtyDayChallengeFormModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ sheets: [] }))

vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({
    toast: vi.fn(),
    openSheet: (render, opts) => {
      const sheet = { render, opts, id: 's' + mocks.sheets.length, lock: vi.fn(), close: vi.fn() }
      mocks.sheets.push(sheet)
      return sheet
    }
  })
  const useUI = selector => (selector ? selector(snap()) : snap())
  useUI.getState = snap
  return { useUI }
})
vi.mock('../../../shared/api/api.js', () => ({
  api: () => Promise.resolve({ challenges: [{ id: 'ch1', title: 'Thirty Days' }], thirtyDayChallenges: [{ id: 'ch1', title: 'Thirty Days' }] })
}))
vi.mock('../../../store/core/useStore.js', () => {
  const snap = () => ({ user: { id: 'adm', name: 'Admin', admin: true }, S: {} })
  const useStore = selector => (selector ? selector(snap()) : snap())
  useStore.getState = snap
  return { useStore }
})
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))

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
})

describe('ThirtyDayChallengeFormModal overlay wave', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(<ThirtyDayChallengeFormModal challenge={null} onClose={vi.fn()} onSaved={vi.fn()} />)
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    const style = panel.getAttribute('style') || ''
    expect(style).not.toContain('position: fixed')
    expect(style).not.toContain('z-index')
    expect(document.querySelector('[style*="z-index: 9999"]')).toBeNull()
  })

  it('keeps its close handlers on the panel', async () => {
    const onClose = vi.fn()
    const host = await mount(
      <ThirtyDayChallengeFormModal challenge={{ id: 'ch1', title: 'Thirty Days' }} onClose={onClose} onSaved={vi.fn()} />
    )
    const buttons = [...host.querySelectorAll('button')]
    await act(async () => buttons[0].click())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('is opened by the tab through the shared sheet container, unlockable', async () => {
    const host = await mount(<AdminThirtyDayChallengesTab />)
    let opened = false
    for (const b of [...host.querySelectorAll('button')]) {
      await act(async () => { b.click(); await new Promise(r => setTimeout(r, 0)) })
      if (mocks.sheets.length) { opened = true; break }
    }
    expect(opened, 'a button that opens the challenge form').toBe(true)
    const { opts, render } = mocks.sheets[0]
    expect(opts.kind).toBe('center')
    // a backdrop tap used to close the form, so the sheet stays unlockable
    expect(opts.locked).toBeFalsy()

    const close = vi.fn()
    const el = render(close)
    expect(el.props.onClose).toBe(close)
    expect(typeof el.props.onSaved).toBe('function')
    expect(host.querySelector('.adm-modal')).toBeNull()
  })
})
