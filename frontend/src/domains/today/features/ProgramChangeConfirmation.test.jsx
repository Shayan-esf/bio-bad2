// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { useProgramChangeConfirmation } from './ProgramChangeConfirmation.jsx'

let root, host
 afterEach(() => { act(() => root?.unmount()); host?.remove(); vi.restoreAllMocks() })
it('keeps the existing program on cancel and only authorizes switching after confirmation', async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  HTMLDialogElement.prototype.showModal = vi.fn()
  const switched = vi.fn()
  function Harness() {
    const { confirm, modal } = useProgramChangeConfirmation()
    return <>{modal}<button onClick={async () => { if (await confirm({ currentTitle: 'کشش روزانه', nextTitle: 'چالش جدید' })) switched() }}>start</button></>
  }
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => root.render(<Harness />))
  await act(async () => host.querySelector('button').click())
  expect(document.querySelector('dialog').textContent).toContain('کشش روزانه')
  await act(async () => document.querySelector('.program-change-keep').click())
  expect(switched).not.toHaveBeenCalled()
  expect(document.querySelector('dialog')).toBeNull()
  await act(async () => host.querySelector('button').click())
  await act(async () => document.querySelector('.program-change-confirm').click())
  expect(switched).toHaveBeenCalledTimes(1)
  expect(document.querySelector('dialog')).toBeNull()
})
