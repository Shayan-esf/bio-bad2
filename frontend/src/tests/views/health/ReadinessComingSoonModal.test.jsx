// @vitest-environment happy-dom
// This file never ran: it imported @testing-library/react, which this repo does not depend on
// (see WorkplaceStretchCard.test.jsx for the same finding). Rendered with createRoot + act
// instead, the idiom every other component test here uses, and the language is pinned so the
// Persian branches of the component are the ones under test.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ReadinessComingSoonModal from '../../../views/health/readiness/ReadinessComingSoonModal.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('ReadinessComingSoonModal', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  const renderModal = (props) => act(() => root.render(<ReadinessComingSoonModal {...props} />))
  const buttonWith = text => [...host.querySelectorAll('button')].find(b => b.textContent.includes(text))
  const click = el => act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })))

  it('renders nothing when isOpen is false', () => {
    renderModal({ isOpen: false, onClose: vi.fn(), onBack: vi.fn() })
    expect(host.textContent).toBe('')
  })

  it('renders modal content and triggers callbacks when isOpen is true', () => {
    const onClose = vi.fn()
    const onBack = vi.fn()

    renderModal({ isOpen: true, onClose, onBack })

    expect(host.textContent).toContain('بخش ریکاوری بیولوژیک')
    expect(host.textContent).toContain('این بخش به‌زودی آماده می‌شود')

    const closeBtn = buttonWith('متوجه شدم')
    expect(closeBtn).toBeTruthy()
    click(closeBtn)
    expect(onClose).toHaveBeenCalled()
    expect(onBack).not.toHaveBeenCalled()

    const backBtn = buttonWith('بازگشت به خانه')
    expect(backBtn).toBeTruthy()
    click(backBtn)
    expect(onBack).toHaveBeenCalled()
  })
})
