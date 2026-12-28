// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import ActivityStatsDetailModal from './ActivityStatsDetailModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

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
  vi.restoreAllMocks()
})

const sampleProps = {
  workouts: [{ id: 1 }, { id: 2 }, { id: 3 }],
  monthW: 2,
  adherence: { score: 19, done: 2, target: 12, weeklyAvg: 0.5 },
  streak: 2,
  bwDelta30: -1.2,
  unit: 'kg',
}

describe('ActivityStatsDetailModal', () => {
  it('does not render when isOpen is false', () => {
    act(() => {
      root.render(
        <ActivityStatsDetailModal
          isOpen={false}
          initialStatKey="total"
          {...sampleProps}
          onClose={vi.fn()}
        />
      )
    })
    expect(host.innerHTML).toBe('')
  })

  it('renders modal with title, tabs, and 3D widget when isOpen is true', () => {
    act(() => {
      root.render(
        <ActivityStatsDetailModal
          isOpen={true}
          initialStatKey="total"
          {...sampleProps}
          onClose={vi.fn()}
        />
      )
    })

    expect(host.textContent).toContain('کل تمرین‌ها')
    expect(host.textContent).toContain('جلسه کامل‌شده')
    expect(host.querySelector('svg')).toBeTruthy()
  })

  it('switches metric when tab is clicked', () => {
    act(() => {
      root.render(
        <ActivityStatsDetailModal
          isOpen={true}
          initialStatKey="total"
          {...sampleProps}
          onClose={vi.fn()}
        />
      )
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    const adherenceTab = buttons.find((b) => b.textContent?.includes('وفاداری'))
    expect(adherenceTab).toBeTruthy()

    act(() => {
      adherenceTab.click()
    })

    expect(host.textContent).toContain('تداوم و پایبندی به برنامه')
    expect(host.textContent).toContain('شاخص تعهد')
  })

  it('calls onNavigateHistory when view history is clicked', () => {
    const onNavHistory = vi.fn()
    act(() => {
      root.render(
        <ActivityStatsDetailModal
          isOpen={true}
          initialStatKey="total"
          {...sampleProps}
          onClose={vi.fn()}
          onNavigateHistory={onNavHistory}
        />
      )
    })

    const historyBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('مشاهده تاریخچه')
    )
    expect(historyBtn).toBeTruthy()
    act(() => {
      historyBtn.click()
    })
    expect(onNavHistory).toHaveBeenCalled()
  })
})
