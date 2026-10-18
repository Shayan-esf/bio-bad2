// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MenstrualCycleCard from './MenstrualCycleCard.jsx'
import { _setLangState } from '../../../../lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('MenstrualCycleCard', () => {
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

  it('renders current cycle day, total days, phase insight, and remaining days in Persian', () => {
    act(() => {
      root.render(
        <MenstrualCycleCard
          currentDay={14}
          cycleLength={28}
          phase="ovulation"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('روز ۱۴ از ۲۸')
    expect(text).toContain('پنجره تخمک‌گذاری')
    expect(text).toContain('۱۴ روز') // remaining
    expect(text).toContain('ثبت رکورد')
    expect(text).toContain('۵۰٪') // 3D SVG progress
  })

  it('renders follicular phase and heavy lifting strategy', () => {
    act(() => {
      root.render(
        <MenstrualCycleCard
          currentDay={8}
          cycleLength={28}
          phase="follicular"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('فاز فولیکولار')
    expect(text).toContain('تمرین سنگین')
  })

  it('triggers onClick handler on details button and container click', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<MenstrualCycleCard currentDay={14} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات چرخه"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.pink')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<MenstrualCycleCard currentDay={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('هنوز چرخه‌ای ثبت نشده است')
  })
})
