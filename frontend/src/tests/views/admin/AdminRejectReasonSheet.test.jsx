// @vitest-environment happy-dom
// Overlay wave, RejectReasonModal: the dialog now lives in the app's shared sheet container, so
// the queue's reject action cannot bury it and a tap behind it cannot lose a typed reason.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RejectReasonModal, { openRejectReason } from '../../../views/admin/tabs/coaches/RejectReasonModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ sheets: [] }))
vi.mock('../../../store/ui/useUI.js', () => {
  const snap = () => ({
    toast: () => {},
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

const base = () => ({
  title: 'Reject the request',
  meta: <>User: <strong>Ali</strong></>,
  noteLabel: 'What the trainee reads:',
  reasons: ['Coach is full', 'Missing documents'],
  confirmLabel: 'Send the rejection',
  initialNote: 'Coach is full',
  submit: vi.fn().mockResolvedValue(true)
})

const buttonByColour = (host, colour) =>
  Array.from(host.querySelectorAll('button')).find(b => (b.getAttribute('style') || '').includes(colour))
const area = host => host.querySelector('textarea')

async function openSheetFor(over = {}) {
  const opts = { ...base(), ...over }
  const close = vi.fn()
  await act(async () => openRejectReason(opts))
  const sheet = mocks.sheets[0]
  const host = await mount(sheet.render(close))
  return { opts, close, host, sheet }
}

describe('RejectReasonModal', () => {
  it('is the sheet content, not an overlay of its own', async () => {
    const host = await mount(
      <RejectReasonModal
        title="Reject the request"
        meta={<span>Ali</span>}
        noteLabel="What the trainee reads:"
        reasons={[]}
        value=""
        onChange={() => {}}
        confirmLabel="Send the rejection"
        busy={false}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    const panel = host.querySelector('.adm-modal')
    expect(panel).toBeTruthy()
    expect(panel.getAttribute('style')).not.toContain('position: fixed')
    expect(panel.getAttribute('style')).not.toContain('z-index')
    expect(area(host)).toBeTruthy()
  })

  it('keeps the quick reasons wired to the note', async () => {
    const onChange = vi.fn()
    const host = await mount(
      <RejectReasonModal
        title="Reject the request"
        meta={<span>Ali</span>}
        noteLabel="What the trainee reads:"
        reasons={['Coach is full', 'Missing documents']}
        value="Coach is full"
        onChange={onChange}
        confirmLabel="Send the rejection"
        busy={false}
        onCancel={() => {}}
        onConfirm={() => {}}
      />
    )
    const chip = Array.from(host.querySelectorAll('button')).find(b => b.textContent === 'Missing documents')
    await act(async () => chip.click?.())
    expect(onChange).toHaveBeenCalledWith('Missing documents')
    expect(area(host).value).toBe('Coach is full')
  })

  it('opens through the shared container and stays locked', async () => {
    const { sheet } = await openSheetFor()
    expect(sheet.opts.kind).toBe('center')
    expect(sheet.opts.locked).toBe(true)
  })

  it('starts from the queue default note and sends what the operator last chose', async () => {
    const { opts, close, host } = await openSheetFor()
    expect(area(host).value).toBe('Coach is full')
    const chip = Array.from(host.querySelectorAll('button')).find(b => b.textContent === 'Missing documents')
    await act(async () => chip.click())
    expect(area(host).value).toBe('Missing documents')
    const confirm = buttonByColour(host, 'var(--red)')
    await act(async () => confirm.click())
    expect(opts.submit).toHaveBeenCalledWith('Missing documents')
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('leaves the note on screen when the request fails', async () => {
    const submit = vi.fn().mockResolvedValue(false)
    const { close, host } = await openSheetFor({ submit })
    const confirm = buttonByColour(host, 'var(--red)')
    await act(async () => confirm.click())
    expect(submit).toHaveBeenCalledTimes(1)
    expect(close).not.toHaveBeenCalled()
    expect(area(host).value).toBe('Coach is full')
    expect(confirm.disabled).toBe(false)
  })

  it('refuses a second send while one is running', async () => {
    let finish
    const submit = vi.fn().mockImplementation(() => new Promise(resolve => { finish = resolve }))
    const { close, host } = await openSheetFor({ submit })
    const confirm = buttonByColour(host, 'var(--red)')
    await act(async () => confirm.click())
    expect(confirm.disabled).toBe(true)
    await act(async () => confirm.click())
    expect(submit).toHaveBeenCalledTimes(1)
    await act(async () => finish(true))
    expect(close).toHaveBeenCalledTimes(1)
  })
})
