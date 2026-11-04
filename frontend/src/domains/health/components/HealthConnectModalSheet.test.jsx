// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HealthConnectModalSheet from './HealthConnectModalSheet.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('HealthConnectModalSheet', () => {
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

  it('does not render when isOpen is false', () => {
    act(() => {
      root.render(
        <HealthConnectModalSheet
          isOpen={false}
          onClose={vi.fn()}
        />
      )
    })
    expect(host.textContent).toBe('')
  })

  it('renders modal sheet and triggers onClose when close button clicked', () => {
    const handleClose = vi.fn()
    act(() => {
      root.render(
        <HealthConnectModalSheet
          isOpen={true}
          onClose={handleClose}
          isFa={true}
        />
      )
    })

    expect(host.textContent).toContain('مدیریت داده‌های')
    const closeBtn = host.querySelector('button[title="بستن"]')
    expect(closeBtn).not.toBeNull()

    act(() => {
      closeBtn.click()
    })
    expect(handleClose).toHaveBeenCalledTimes(1)
  })

  it('supports legacy close prop without isOpen', () => {
    const handleClose = vi.fn()
    act(() => {
      root.render(
        <HealthConnectModalSheet
          close={handleClose}
          isFa={false}
        />
      )
    })

    expect(host.textContent).toContain('Google Health Connect')
    const closeBtn = host.querySelector('button[title="Close"]')
    expect(closeBtn).not.toBeNull()

    act(() => {
      closeBtn.click()
    })
    expect(handleClose).toHaveBeenCalledTimes(1)
  })
})
