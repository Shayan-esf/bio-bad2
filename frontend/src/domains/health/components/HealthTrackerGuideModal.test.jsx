// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import HealthTrackerGuideModal from './HealthTrackerGuideModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('HealthTrackerGuideModal', () => {
  let host, root

  beforeEach(async () => {
    await setLang('fa')
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(async () => {
    act(() => root.unmount())
    host.remove()
    await setLang('en')
  })

  it('does not render when isOpen is false', () => {
    act(() => {
      root.render(
        <HealthTrackerGuideModal
          isOpen={false}
          onClose={vi.fn()}
        />
      )
    })
    expect(host.textContent).toBe('')
  })

  it('renders guide modal with brand information when isOpen is true', () => {
    act(() => {
      root.render(
        <HealthTrackerGuideModal
          isOpen={true}
          onClose={vi.fn()}
          onOpenSettings={vi.fn()}
          isFa={true}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('راهنمای اتصال پایشگر به Health Connect')
    expect(text).toContain('سامسونگ')
    expect(text).toContain('Samsung Health')
    expect(text).toContain('راهنمای برندها')
    expect(text).toContain('چگونه کار می‌کند؟')
    expect(text).toContain('تنظیمات برنامه')
  })

  it('calls onClose when clicking close button', () => {
    const handleClose = vi.fn()
    act(() => {
      root.render(
        <HealthTrackerGuideModal
          isOpen={true}
          onClose={handleClose}
          isFa={true}
        />
      )
    })

    const closeBtn = host.querySelector('button[title="بستن"]')
    expect(closeBtn).toBeTruthy()
    act(() => {
      closeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(handleClose).toHaveBeenCalled()
  })
})
