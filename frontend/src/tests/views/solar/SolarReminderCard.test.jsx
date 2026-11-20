// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import SolarReminderCard from '../../../domains/solar/components/SolarReminderCard.jsx'

let host, root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => {
    root?.unmount()
  })
  host?.remove()
})

describe('SolarReminderCard', () => {
  it('renders 24-hour time display when reminder is on', async () => {
    await act(async () => {
      root.render(
        <SolarReminderCard
          isFa={true}
          reminder={{ on: true, time: '19:30' }}
          nextLabel="جلسه مانده"
        />
      )
    })

    expect(host.textContent).toContain('۱۹:۳۰')
    expect(host.textContent).toContain('۲۴ ساعته')
  })

  it('allows opening custom 24h picker and selecting quick presets', async () => {
    const handleTimeChange = vi.fn()
    await act(async () => {
      root.render(
        <SolarReminderCard
          isFa={true}
          reminder={{ on: true, time: '18:00' }}
          onTimeChange={handleTimeChange}
        />
      )
    })

    const pickerBtn = Array.from(host.querySelectorAll('button')).find(btn =>
      btn.textContent.includes('تغییر ساعت')
    )
    expect(pickerBtn).toBeDefined()

    await act(async () => {
      pickerBtn.click()
    })

    // Look for preset like 21:00 or 14:00
    const presetBtn = Array.from(host.querySelectorAll('button')).find(btn =>
      btn.textContent.includes('۲۱:۰۰')
    )
    expect(presetBtn).toBeDefined()

    await act(async () => {
      presetBtn.click()
    })

    expect(handleTimeChange).toHaveBeenCalledWith(expect.objectContaining({ time: '21:00' }))
  })
})
