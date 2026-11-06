// @vitest-environment happy-dom
// Overlay wave, RoutineProgramModal: the program editor used to paint its own full-screen layer
// at z-index 9999, so anything opened while it was up landed under it. It now comes through the
// shared sheet container, which keeps the backdrop tap that dismissed it and nothing else.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminRoutinesTab from '../../../views/admin/tabs/AdminRoutinesTab.jsx'
import { RoutineProgramModal } from '../../../views/admin/tabs/RoutineProgramModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ openSheet: vi.fn(), sheets: [], apiCalls: [] }))

vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({
    toast: vi.fn(),
    openSheet: (render, opts) => {
      mocks.openSheet(render, opts)
      const sheet = { render, opts }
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
    if (path === '/api/admin/system-routines') return Promise.resolve({ systemRoutines: [] })
    return Promise.resolve({ ok: true })
  }
}))
vi.mock('../../../store/core/useStore.js', () => {
  const snap = () => ({ user: { id: 'adm', name: 'Admin', admin: true }, S: {} })
  const useStore = selector => (selector ? selector(snap()) : snap())
  useStore.getState = snap
  return { useStore }
})
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))

// The editor's own hook and panels, so this test is about the layer the modal sits in.
vi.mock('../../../views/admin/tabs/routine-program/useRoutineProgramModal.js', () => ({
  useRoutineProgramModal: args => {
    mocks.hookArgs = args
    const noop = () => {}
    return {
      name: 'Push A', setName: noop, nameFa: 'پوش A', setNameFa: noop,
      description: '', setDescription: noop, difficulty: 'beginner', setDifficulty: noop,
      daysPerWeek: 3, setDaysPerWeek: noop,
      routines: [{ name: 'Day 1', exercises: [] }], saving: false,
      exSearch: '', setExSearch: noop, activeDayIdx: 0, setActiveDayIdx: noop,
      filteredExercises: [], handleAddDay: noop, handleRemoveDay: noop, handleDayNameChange: noop,
      handleAddExerciseToDay: noop, handleRemoveExercise: noop, handleExerciseParamChange: noop,
      handleApplySetScheme: noop, handleSubmit: noop,
    }
  }
}))
vi.mock('../../../views/admin/tabs/routine-program/RoutineProgramHeader.jsx', () => ({
  default: ({ onClose }) => React.createElement('button', { type: 'button', onClick: onClose }, 'header-close')
}))
vi.mock('../../../views/admin/tabs/routine-program/RoutineProgramMetaFields.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/routine-program/RoutineProgramDaysBuilder.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/routine-program/RoutineProgramFooter.jsx', () => ({ default: () => null }))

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
  mocks.openSheet.mockReset()
})

describe('RoutineProgramModal', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(<RoutineProgramModal program={null} onClose={vi.fn()} onSaved={vi.fn()} />)
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    const style = panel.getAttribute('style') || ''
    expect(style).not.toContain('position: fixed')
    expect(style).not.toContain('z-index')
    expect(document.querySelector('[style*="z-index: 9999"]')).toBeNull()
  })

  it('passes its close handler down and to the editor hook', async () => {
    const onClose = vi.fn()
    const host = await mount(<RoutineProgramModal program={null} onClose={onClose} onSaved={vi.fn()} />)
    await act(async () => host.querySelector('button').click())
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.hookArgs.onClose).toBe(onClose)
  })

  it('is opened by the tab through the shared sheet container', async () => {
    const host = await mount(<AdminRoutinesTab />)
    let opened = false
    for (const b of [...host.querySelectorAll('button')]) {
      await act(async () => { b.click(); await new Promise(r => setTimeout(r, 0)) })
      if (mocks.sheets.length) { opened = true; break }
    }
    expect(opened, 'a button that opens the program editor').toBe(true)
    const { opts, render } = mocks.sheets[0]
    expect(opts.kind).toBe('center')
    // backdrop tap dismissed the editor before this wave, so the sheet must stay unlockable
    expect(opts.locked).toBeFalsy()

    const close = vi.fn()
    const el = render(close)
    expect(el.props.onClose).toBe(close)
    expect(el.props.program).toBeNull()
    expect(typeof el.props.onSaved).toBe('function')
  })
})
