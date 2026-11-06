// @vitest-environment happy-dom
// Overlay wave, AdminPlanComparisonModal: the comparison engine painted its own layer at
// z-index 9999, so a confirm sheet opened while it was up landed underneath it. It now comes
// through the shared sheet container, locked — the engine never closed on a backdrop tap.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminTraineesTab from '../../../views/admin/tabs/AdminTraineesTab.jsx'
import AdminPlanComparisonModal from '../../../views/admin/tabs/trainees/AdminPlanComparisonModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ openSheet: vi.fn(), sheets: [], hookArgs: null }))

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
  api: () => Promise.resolve({ trainees: [{ id: 't1', name: 'Ali' }], coaches: [] })
}))
vi.mock('../../../store/core/useStore.js', () => {
  const snap = () => ({ user: { id: 'adm', name: 'Admin', admin: true }, S: {} })
  const useStore = selector => (selector ? selector(snap()) : snap())
  useStore.getState = snap
  return { useStore }
})
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn() }))

// The engine's own model and panels, so this test is about the layer the modal sits in.
vi.mock('../../../views/admin/tabs/trainees/plan-comparison/usePlanComparisonModel.js', () => ({
  usePlanComparisonModel: args => {
    mocks.hookArgs = args
    const noop = () => {}
    return {
      compareMode: 'history', setCompareMode: noop,
      selectedHistoryIdx: 0, setSelectedHistoryIdx: noop,
      selectedTemplateId: null, setSelectedTemplateId: noop,
      selectedTraineeBId: null, setSelectedTraineeBId: noop,
      activeTab: 'overview', setActiveTab: noop,
      routineBank: [], planA: null, planB: null, statsA: null, statsB: null,
    }
  }
}))
vi.mock('../../../views/admin/tabs/trainees/plan-comparison/PlanComparisonHeader.jsx', () => ({
  default: ({ onClose }) => React.createElement('button', { type: 'button', onClick: onClose }, 'header-close')
}))
vi.mock('../../../views/admin/tabs/trainees/plan-comparison/PlanComparisonControls.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-comparison/PlanComparisonOverviewTab.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-comparison/PlanComparisonWorkoutsTab.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-comparison/PlanComparisonNutritionTab.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/plan-comparison/PlanComparisonFooter.jsx', () => ({ default: () => null }))

// Tab-side: the table only needs to hand a trainee to the compare callback.
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesHeader.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesKpiBar.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesFilters.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesTable.jsx', () => ({
  default: ({ trainees, onCompare }) =>
    trainees.length
      ? React.createElement('button', { type: 'button', onClick: () => onCompare(trainees[0]) }, 'compare')
      : null
}))
vi.mock('../../../views/admin/tabs/trainees/AdminPlanEditorModal.jsx', () => ({ default: () => null }))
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
  mocks.openSheet.mockReset()
  mocks.hookArgs = null
})

describe('AdminPlanComparisonModal overlay wave', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(<AdminPlanComparisonModal trainee={{ id: 't1' }} onClose={vi.fn()} />)
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    const style = panel.getAttribute('style') || ''
    expect(style).not.toContain('position: fixed')
    expect(style).not.toContain('z-index')
    expect(document.querySelector('[style*="z-index: 9999"]')).toBeNull()
  })

  it('forwards its close handler to the header and its trainee to the model', async () => {
    const onClose = vi.fn()
    const trainee = { id: 't1', name: 'Ali' }
    const host = await mount(<AdminPlanComparisonModal trainee={trainee} allTrainees={[trainee]} onClose={onClose} />)
    await act(async () => host.querySelector('button').click())
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.hookArgs.trainee).toBe(trainee)
  })

  it('is opened by the tab through the shared sheet container, locked', async () => {
    const host = await mount(<AdminTraineesTab />)
    await act(async () => { host.querySelector('button').click() })
    expect(mocks.sheets.length, 'the compare button opens a sheet').toBe(1)
    const { opts, render } = mocks.sheets[0]
    expect(opts.kind).toBe('center')
    // the engine never closed on a backdrop tap, so the sheet stays locked
    expect(opts.locked).toBe(true)

    const close = vi.fn()
    const el = render(close)
    expect(el.props.onClose).toBe(close)
    expect(el.props.trainee).toEqual({ id: 't1', name: 'Ali' })
    expect(typeof el.props.onApplyPlanToTrainee).toBe('function')
  })

  it('leaves no inline comparison panel behind in the tab', async () => {
    const host = await mount(<AdminTraineesTab />)
    await act(async () => { host.querySelector('button').click() })
    expect(host.querySelector('.adm-modal')).toBeNull()
  })
})
