// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HealthSyncCard from './HealthSyncCard.jsx'
import { _setLangState } from '../../../../lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('HealthSyncCard', () => {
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

  it('renders connected state with active telemetry, sensor beacon, and last sync timestamp', () => {
    const fixedTime = new Date('2026-10-18T14:30:00').getTime()
    act(() => {
      root.render(
        <HealthSyncCard
          statusInfo={{ status: 'available', granted: true }}
          healthConfig={{ on: true, at: fixedTime }}
          syncing={false}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('پایشگر و اتصال Health Connect')
    expect(text).toContain('همگام‌سازی پیوسته')
    expect(text).toContain('جریان داده‌های زیستی ساعت هوشمند فعال و پایدار است')
    expect(text).toContain('ساعت ۱۴:۳۰')
    expect(text).toContain('۶') // active sensors in beacon
  })

  it('renders disconnected state when healthConfig is off or unsupported', () => {
    act(() => {
      root.render(
        <HealthSyncCard
          statusInfo={{ status: 'unsupported', granted: false }}
          healthConfig={{ on: false, at: 0 }}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('سرویس وصل نیست')
    expect(text).toContain('سرویس وصل نیست و به زودی وصل می‌شود')
    expect(text).toContain('به زودی وصل می‌شود')
  })

  it('triggers onManualSync callback when sync button is clicked', () => {
    const onManualSync = vi.fn()
    act(() => {
      root.render(
        <HealthSyncCard
          statusInfo={{ status: 'available', granted: true }}
          healthConfig={{ on: true, at: Date.now() }}
          onManualSync={onManualSync}
        />
      )
    })

    // Find the manual sync button (text: 'همگام‌سازی فوری')
    const syncBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('همگام‌سازی فوری'))
    expect(syncBtn).not.toBeUndefined()
    act(() => {
      syncBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onManualSync).toHaveBeenCalledTimes(1)
  })

  it('triggers onOpenSettings / onClick when header button or card is clicked', () => {
    const onOpenSettings = vi.fn()
    act(() => {
      root.render(
        <HealthSyncCard
          statusInfo={{ status: 'available', granted: true }}
          healthConfig={{ on: true, at: Date.now() }}
          onOpenSettings={onOpenSettings}
        />
      )
    })

    const headerBtn = host.querySelector('button[aria-label="مشاهده جزئیات همگام‌سازی"]')
    expect(headerBtn).not.toBeNull()
    act(() => {
      headerBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onOpenSettings).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.emerald')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onOpenSettings).toHaveBeenCalledTimes(2)
  })

  it('renders loading/checking state with animated indicator and disabled actions', () => {
    const onOpenSettings = vi.fn()
    const onManualSync = vi.fn()
    act(() => {
      root.render(
        <HealthSyncCard
          loading={true}
          statusInfo={{ status: 'checking', granted: false }}
          healthConfig={{ on: false, at: 0 }}
          onOpenSettings={onOpenSettings}
          onManualSync={onManualSync}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('در حال بررسی...')
    expect(text).toContain('در حال بررسی اتصال')
    expect(text).toContain('در حال ارتباط با سنسورهای سلامت و دریافت آخرین وضعیت...')
    expect(text).toContain('در حال اسکن سنسورها...')

    // Check header and sync buttons are disabled
    const headerBtn = host.querySelector('button[aria-label="مشاهده جزئیات همگام‌سازی"]')
    expect(headerBtn?.disabled).toBe(true)

    const syncBtn = Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('در حال بررسی...'))
    expect(syncBtn).not.toBeUndefined()
    expect(syncBtn?.disabled).toBe(true)

    // Clicking card does not fire callback when loading
    const card = host.querySelector('.card.sky')
    expect(card).not.toBeNull()
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onOpenSettings).not.toHaveBeenCalled()
  })
})
