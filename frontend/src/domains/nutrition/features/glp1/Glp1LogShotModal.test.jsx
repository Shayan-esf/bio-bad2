// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import Glp1LogShotModal from './Glp1LogShotModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('Glp1LogShotModal', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host.remove()
  })

  it('renders injection site selector and dose picker when open', () => {
    act(() => {
      root.render(
        <Glp1LogShotModal
          isOpen={true}
          onClose={vi.fn()}
          onSave={vi.fn()}
          lastSite="abdomen_right"
          currentDoseMg={0.5}
          drugId="semaglutide"
        />
      )
    })

    expect(document.body.textContent).toContain('ثبت تزریق')
    expect(document.body.textContent).toContain('محل تزریق')
    expect(document.body.textContent).toContain('دوز تزریق')
  })
})
