// @vitest-environment happy-dom
// Overlay wave, AdminPlanEditorModal: the plan editor sat on its own layer at z-index 9999, so
// the sheets it leans on (pickers, confirms) opened underneath it. It now comes through the
// shared sheet container, locked — a backdrop tap never closed it.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminTraineesTab from '../../../views/admin/tabs/AdminTraineesTab.jsx'
import AdminPlanEditorModal from '../../../views/admin/tabs/trainees/AdminPlanEditorModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ sheets: [] }))

vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({
    toast: vi.fn(),
    openSheet: (render, opts) => {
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
  api: () => Promise.resolve({ trainees: [{ id: 't1', name: 'Ali' }], coaches: [] })
}))
vi.mock('../../../store/core/useStore.js', () => {
  const snap = () => ({ user: { id: 'adm', name: 'Admin', admin: true }, S: {} })
  const useStore = selector => (selector ? selector(snap()) : snap())
  useStore.getState = snap
  return { useStore }
})
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))

// The editor's own panels, so this test is about the layer the modal sits in.
vi.mock('../../../views/admin/tabs/trainees/plan-editor/PlanEditorHeader.jsx', () => ({
  default: ({ onClose }) => React.createElement('button', { type: 'button', onClick: onClose }, 'header-close')
}))
vi.mock('../../../views/admin/tabs/trainees/plan-editor/PlanMetaFields.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-editor/PlanEditorTabs.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-editor/WorkoutTab.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-editor/NutritionTab.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-editor/TemplateCloneTab.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-editor/PlanEditorFooter.jsx', () => ({ default: () => null }))

// Tab-side: the table only needs to hand a trainee to the edit callback.
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesHeader.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesKpiBar.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesFilters.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesTable.jsx', () => ({
  default: ({ trainees, onEdit }) =>
    trainees.length
      ? React.createElement('button', { type: 'button', onClick: () => onEdit(trainees[0]) }, 'edit')
      : null
}))
vi.mock('../../../views/admin/tabs/trainees/AdminPlanComparisonModal.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineeDossierModal.jsx', () => ({ default: () => null }))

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

describe('AdminPlanEditorModal overlay wave', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(<AdminPlanEditorModal trainee={{ id: 't1' }} onClose={vi.fn()} onSave={vi.fn()} />)
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    const style = panel.getAttribute('style') || ''
    expect(style).not.toContain('position: fixed')
    expect(style).not.toContain('z-index')
    expect(document.querySelector('[style*="z-index: 9999"]')).toBeNull()
  })

  it('forwards its close handler to the header', async () => {
    const onClose = vi.fn()
    const host = await mount(<AdminPlanEditorModal trainee={{ id: 't1' }} onClose={onClose} onSave={vi.fn()} />)
    await act(async () => host.querySelector('button').click())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('is opened by the tab through the shared sheet container, locked', async () => {
    const host = await mount(<AdminTraineesTab />)
    await act(async () => { host.querySelector('button').click() })
    expect(mocks.sheets.length, 'the edit button opens a sheet').toBe(1)
    const { opts, render } = mocks.sheets[0]
    expect(opts.kind).toBe('center')
    // the editor never closed on a backdrop tap, so the sheet stays locked
    expect(opts.locked).toBe(true)

    const close = vi.fn()
    const el = render(close)
    expect(el.props.onClose).toBe(close)
    expect(el.props.trainee).toEqual({ id: 't1', name: 'Ali' })
    expect(typeof el.props.onSave).toBe('function')
    expect(host.querySelector('.adm-modal')).toBeNull()
  })
})
