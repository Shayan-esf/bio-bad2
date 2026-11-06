// @vitest-environment happy-dom
// Overlay wave, ExerciseFormShell: the four-tab exercise form painted its own layer at z-index
// 9999, so the glyph picker or a delete confirm opened from it sat underneath and could not be
// pressed. The shell is now a plain panel and the exercises hook opens it through the sheet host.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ExerciseFormShell from '../../../views/admin/tabs/exercise-form/ExerciseFormShell.jsx'
import { ExerciseFormModal } from '../../../views/admin/tabs/ExerciseFormModal.jsx'
import { useAdminExercises } from '../../../views/admin/tabs/exercises/useAdminExercises.js'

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
  api: () => Promise.resolve({ exercises: [] })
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

describe('ExerciseFormShell overlay wave', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(
      <ExerciseFormShell existing={null} activeTab="basic" onSelectTab={vi.fn()} onClose={vi.fn()}>
        <div id="form-body">body</div>
      </ExerciseFormShell>
    )
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    const style = panel.getAttribute('style') || ''
    expect(style).not.toContain('position: fixed')
    expect(style).not.toContain('z-index')
    expect(document.querySelector('[style*="z-index: 9999"]')).toBeNull()
    // the form itself still arrives through children
    expect(host.querySelector('#form-body')).toBeTruthy()
  })

  it('keeps the header close button on onClose', async () => {
    const onClose = vi.fn()
    const host = await mount(
      <ExerciseFormShell existing={{ nameFa: 'Squat' }} activeTab="basic" onSelectTab={vi.fn()} onClose={onClose}>
        <div>body</div>
      </ExerciseFormShell>
    )
    const buttons = [...host.querySelectorAll('button')]
    await act(async () => buttons[0].click())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('is opened by the exercises hook through the shared sheet container, unlockable', async () => {
    let vm
    function Probe() {
      vm = useAdminExercises({})
      return null
    }
    await mount(<Probe />)

    vm.handleOpenCreate()
    expect(mocks.sheets.length, 'create opens a sheet').toBe(1)
    const sheet = mocks.sheets[0]
    expect(sheet.opts.kind).toBe('center')
    // a backdrop tap used to close the form, so the sheet stays unlockable
    expect(sheet.opts.locked).toBeFalsy()

    const close = vi.fn()
    const el = sheet.render(close)
    expect(el.type).toBe(ExerciseFormModal)
    expect(el.props.existing).toBeNull()
    expect(el.props.onClose).toBe(close)

    mocks.sheets.length = 0
    const exercise = { id: 'squat', nameFa: 'Squat' }
    vm.handleOpenEdit(exercise)
    const edited = mocks.sheets[0].render(vi.fn())
    expect(edited.props.existing).toBe(exercise)
    expect(typeof edited.props.onSaved).toBe('function')
  })

  it('drops the flags it used to be mounted with', async () => {
    let vm
    function Probe() {
      vm = useAdminExercises({})
      return null
    }
    await mount(<Probe />)
    expect(vm.modalOpen).toBeUndefined()
    expect(vm.editingEx).toBeUndefined()
    expect(vm.setModalOpen).toBeUndefined()
  })
})
