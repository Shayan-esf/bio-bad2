// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import PlanStatsDetailModal from './PlanStatsDetailModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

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
  vi.restoreAllMocks()
})

const sampleStats = {
  routinesCount: 4,
  exTotal: 51,
  setsTotal: 195,
  estHours: 8.1,
}

describe('PlanStatsDetailModal', () => {
  it('does not render when isOpen is false', () => {
    act(() => {
      root.render(
        <PlanStatsDetailModal
          isOpen={false}
          initialStatKey="routines"
          stats={sampleStats}
          onClose={vi.fn()}
        />
      )
    })
    expect(host.innerHTML).toBe('')
  })

  it('renders modal with title, tabs, and 3D widget when isOpen is true', () => {
    act(() => {
      root.render(
        <PlanStatsDetailModal
          isOpen={true}
          initialStatKey="routines"
          stats={sampleStats}
          onClose={vi.fn()}
        />
      )
    })

    expect(host.textContent).toContain('روتین‌های تمرینی')
    expect(host.textContent).toContain('برنامه')
    expect(host.querySelector('svg')).toBeTruthy()
  })

  it('switches metric when tab is clicked', () => {
    act(() => {
      root.render(
        <PlanStatsDetailModal
          isOpen={true}
          initialStatKey="routines"
          stats={sampleStats}
          onClose={vi.fn()}
        />
      )
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    const setsTab = buttons.find((b) => b.textContent?.includes('ست‌ها'))
    expect(setsTab).toBeTruthy()

    act(() => {
      setsTab.click()
    })

    expect(host.textContent).toContain('مجموع ست‌های هفته')
    expect(host.textContent).toContain('حجم تمرینی (Volume)')
  })

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn()
    act(() => {
      root.render(
        <PlanStatsDetailModal
          isOpen={true}
          initialStatKey="routines"
          stats={sampleStats}
          onClose={onClose}
        />
      )
    })

    const closeBtn = host.querySelector('button[aria-label="بستن"]')
    expect(closeBtn).toBeTruthy()
    act(() => {
      closeBtn.click()
    })

    expect(onClose).toHaveBeenCalled()
  })
})
