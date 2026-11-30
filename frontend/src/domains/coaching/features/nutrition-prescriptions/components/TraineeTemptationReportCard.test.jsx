// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import TraineeTemptationReportCard from './TraineeTemptationReportCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('TraineeTemptationReportCard', () => {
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

  const sampleTrainee = {
    id: 'tr_1',
    name: 'سهراب مرادی',
    temptations: {
      logs: [
        { id: '1', date: '2026-11-30', time: '14:20', itemId: 'fast_food', points: 15, label: 'فست‌فود یا پیتزا' },
        { id: '2', date: '2026-11-30', time: '16:00', itemId: 'sweets', points: 15, label: 'شیرینی یا دسر' },
        { id: '3', date: '2026-11-28', time: '11:00', itemId: 'smoking', points: 15, label: 'سیگار یا قلیان' },
      ],
    },
  }

  it('renders temptation report card with trainee name and header', () => {
    act(() => {
      root.render(
        <TraineeTemptationReportCard
          selectedTrainee={sampleTrainee}
          todayIso="2026-11-30"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('خوشمزه‌های وسوسه‌انگیز')
    expect(text).toContain('فست‌فود یا پیتزا')
    expect(text).toContain('شیرینی یا دسر')
    expect(text).toContain('سیگار یا قلیان')
  })

  it('shows empty state when trainee has no logs', () => {
    act(() => {
      root.render(
        <TraineeTemptationReportCard
          selectedTrainee={{ id: 'tr_2', name: 'آرمان', temptations: { logs: [] } }}
          todayIso="2026-11-30"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('ثبتی در پرونده این شاگرد وجود ندارد')
  })
})
