// @vitest-environment happy-dom
// Overlay wave, AdminTraineeDossierModal: the dossier painted its own layer at z-index 9999, so
// the editor and comparison sheets it launches landed underneath it and could not be pressed.
// It now comes through the shared sheet container, locked — a backdrop tap never closed it.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AdminTraineesTab from '../../../views/admin/tabs/AdminTraineesTab.jsx'
import AdminTraineeDossierModal from '../../../views/admin/tabs/trainees/AdminTraineeDossierModal.jsx'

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
vi.mock('@domains/coaching/features/trainees-directory/components/QuickFollowUpModal.jsx', () => ({
  default: props => {
    mocks.followUpProps = props
    return null
  },
}))

vi.mock('../../../views/admin/tabs/trainees/AdminTraineesHeader.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesKpiBar.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesFilters.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminTraineesTable.jsx', () => ({
  default: ({ trainees, onOpenDossier }) =>
    trainees.length
      ? React.createElement('button', { type: 'button', onClick: () => onOpenDossier(trainees[0]) }, 'dossier')
      : null
}))
vi.mock('../../../views/admin/tabs/trainees/AdminPlanEditorModal.jsx', () => ({ default: () => null }))
vi.mock('../../../views/admin/tabs/trainees/AdminPlanComparisonModal.jsx', () => ({ default: () => null }))

const trainee = {
  id: 't1',
  name: 'Ali',
  coachName: 'Raha',
  currentPlanName: 'Push A',
  biometrics: { weightKg: 80, heightCm: 180 },
  workouts: [],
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
})

describe('AdminTraineeDossierModal overlay wave', () => {
  it('is a panel, not a full-screen layer of its own', async () => {
    const host = await mount(<AdminTraineeDossierModal trainee={trainee} onClose={vi.fn()} />)
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    const style = panel.getAttribute('style') || ''
    expect(style).not.toContain('position: fixed')
    expect(style).not.toContain('z-index')
    expect(document.querySelector('[style*="z-index: 9999"]')).toBeNull()
  })

  it('keeps its close button working through onClose', async () => {
    const onClose = vi.fn()
    const host = await mount(<AdminTraineeDossierModal trainee={trainee} onClose={onClose} />)
    const closer = [...host.querySelectorAll('button')].find(b => b.textContent.includes('پرونده'))
    expect(closer).toBeTruthy()
    await act(async () => closer.click())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('is opened by the tab through the shared sheet container, locked', async () => {
    const host = await mount(<AdminTraineesTab />)
    await act(async () => { host.querySelector('button').click() })
    expect(mocks.sheets.length, 'the dossier button opens a sheet').toBe(1)
    const { opts, render } = mocks.sheets[0]
    expect(opts.kind).toBe('center')
    // the dossier never closed on a backdrop tap, so the sheet stays locked
    expect(opts.locked).toBe(true)

    const close = vi.fn()
    const el = render(close)
    expect(el.props.onClose).toBe(close)
    expect(el.props.trainee.id).toBe('t1')
    expect(typeof el.props.onOpenPlanEditor).toBe('function')
    expect(typeof el.props.onOpenComparison).toBe('function')
    expect(host.querySelector('.adm-modal')).toBeNull()
  })

  it('opens the quick follow-up as its own sheet, not inside the dialog box', async () => {
    const host = await mount(<AdminTraineeDossierModal trainee={trainee} onClose={vi.fn()} />)
    const opener = [...host.querySelectorAll('button')].find(b => b.textContent.includes('پیگیری سریع'))
    expect(opener).toBeTruthy()
    await act(async () => opener.click())
    expect(mocks.sheets.length, 'the follow-up button opens a sheet').toBe(1)
    const { opts, render } = mocks.sheets[0]
    // the follow-up brings its own full-screen layer, so it needs a frame-less sheet
    expect(opts.kind).toBe('viewer')

    mocks.followUpProps = null
    const el = render(vi.fn())
    await mount(el)
    expect(mocks.followUpProps.isOpen).toBe(true)
    expect(mocks.followUpProps.trainee).toBe(trainee)
    expect(typeof mocks.followUpProps.onClose).toBe('function')
  })
})
