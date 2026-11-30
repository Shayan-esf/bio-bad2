// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TraineeNutritionMonitoringCenter from './TraineeNutritionMonitoringCenter.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('TraineeNutritionMonitoringCenter', () => {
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

  it('renders with all 6 required module tabs', async () => {
    await act(async () => {
      root.render(
        <TraineeNutritionMonitoringCenter
          trainee={{ name: 'رضا', nutritionLogs: { proteinAvg: 140, kcalAvg: 2200, loggedDaysCount: 5 } }}
          prescribedKcal={2400}
          prescribedProtein={160}
          weeklyDays={{}}
          onSendNudge={vi.fn()}
          onOpenCustomRecipeModal={vi.fn()}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('مانیتورینگ گزارش روزانه')
    expect(text).toContain('توصیه‌های روزانه طبق رژیم')
    expect(text).toContain('یادآوری و پیام انگیزشی')
    expect(text).toContain('دوربرگردون بعد از بی‌نظمی')
    expect(text).toContain('خوشمزه‌های وسوسه‌انگیز')
    expect(text).toContain('دستور پخت‌های سالم')
  })

  it('switches tabs and displays U-turn protocol content', async () => {
    await act(async () => {
      root.render(
        <TraineeNutritionMonitoringCenter
          trainee={{ name: 'رضا' }}
          prescribedKcal={2200}
          prescribedProtein={150}
        />
      )
    })

    const uTurnTab = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('دوربرگردون')
    )
    expect(uTurnTab).toBeTruthy()

    await act(async () => {
      uTurnTab.click()
    })

    const text = host.textContent
    expect(text).toContain('پروتکل دوربرگردون و بازگشت سریع به رژیم')
    expect(text).toContain('هرگز وعده غذایی را حذف نکنید')
  })

  it('allows sending motivation nudge via onSendNudge', async () => {
    const handleSendNudge = vi.fn()
    await act(async () => {
      root.render(
        <TraineeNutritionMonitoringCenter
          trainee={{ name: 'رضا' }}
          onSendNudge={handleSendNudge}
        />
      )
    })

    const motivationTab = Array.from(host.querySelectorAll('button')).find(b =>
      b.textContent.includes('یادآوری و پیام انگیزشی')
    )
    expect(motivationTab).toBeTruthy()

    await act(async () => {
      motivationTab.click()
    })

    const sendBtn = host.querySelector('button[data-testid="send-nudge-btn-0"]')
    expect(sendBtn).toBeTruthy()

    await act(async () => {
      sendBtn.click()
    })

    expect(handleSendNudge).toHaveBeenCalledTimes(1)
  })
})
