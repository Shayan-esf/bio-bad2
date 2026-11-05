// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import TraineeAdherenceCard from './TraineeAdherenceCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('TraineeAdherenceCard', () => {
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

  it('shows empty states instead of invented adherence for a trainee with no logs', async () => {
    await act(async () => {
      root.render(<TraineeAdherenceCard trainee={{ name: 'Ali' }} prescribedKcal={null} prescribedProtein={null} />)
    })

    const text = host.textContent
    expect(text).toContain("ثبت نشده")
    expect(text).toContain("برای این شاگرد لاگ غذایی ثبت نشده است")
    expect(text).toContain("—")
    expect(text).not.toContain("۹۱٪")
    expect(text).not.toContain("۹۵٪")
    expect(text).not.toContain("۶ از ۷ روز")
    expect(text).not.toContain("۲۴۰۰")
    expect(text).not.toContain("۱۶۰g")
  })

  it('computes real ratios from the trainee logged nutrition history', async () => {
    await act(async () => {
      root.render(
        <TraineeAdherenceCard
          trainee={{ name: 'Ali', nutritionLogs: { proteinAvg: 144, kcalAvg: 2280, loggedDaysCount: 5 } }}
          prescribedKcal={2400}
          prescribedProtein={160}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain("۹۰٪")
    expect(text).toContain("۹۵٪")
    expect(text).toContain("۹۲٪")
    expect(text).toContain("عالی و پیوسته")
    expect(text).toContain("۱۴۴g / ۱۶۰g")
    expect(text).toContain("۲۲۸۰ / ۲۴۰۰ kcal")
    expect(text).toContain("۵ از ۷ روز")
    expect(text).not.toContain("—")
    expect(text).not.toContain("ثبت نشده")
  })
})
