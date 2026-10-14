// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CalorieModal from './CalorieCounterModal.jsx'
import { useUI } from '../../../../store/ui/useUI.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('CalorieModal coming soon countdown', () => {
  it('renders title, subtitle, 4 countdown boxes, and preview CTA', () => {
    act(() => { root.render(<CalorieModal close={() => {}} />) })

    expect(host.querySelector('.calorie-modal-title')).not.toBeNull()
    expect(host.querySelector('.calorie-modal-sub')).not.toBeNull()
    expect(host.querySelectorAll('.calorie-time-box')).toHaveLength(4)
    expect(host.querySelector('.calorie-modal-cta')).not.toBeNull()
  })

  it('triggers close when clicking the close button', () => {
    const closeSpy = vi.fn()
    act(() => { root.render(<CalorieModal close={closeSpy} />) })

    const closeBtn = host.querySelector('.calorie-modal-close')
    expect(closeBtn).not.toBeNull()
    act(() => { closeBtn.click() })
    expect(closeSpy).toHaveBeenCalled()
  })

  it('triggers toast and close when clicking preview button', () => {
    const closeSpy = vi.fn()
    act(() => { root.render(<CalorieModal close={closeSpy} />) })

    const ctaBtn = host.querySelector('.calorie-modal-cta')
    expect(ctaBtn).not.toBeNull()
    act(() => { ctaBtn.click() })
    expect(closeSpy).toHaveBeenCalled()
    expect(useUI.getState().toastMsg).toBeTruthy()
  })
})
