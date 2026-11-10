// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachWeeklyTimetableCard from './CoachWeeklyTimetableCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const classes = [
  {
    id: 'c1',
    title: 'سانس هایپرتروفی صبحگاهی (بدنسازی)',
    days: ['شنبه', 'دوشنبه'],
    time: '۰۸:۰۰ الی ۰۹:۳۰',
    capacity: 6,
    booked: 4,
  },
  {
    id: 'c2',
    title: 'کراس‌فیت عصر',
    schedule: 'روزهای فرد • ۱۷:۰۰ الی ۱۸:۳۰',
    capacity: 8,
    booked: 8,
  },
]

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = props =>
  act(() => root.render(<CoachWeeklyTimetableCard classes={classes} {...props} />))

const buttonByText = text =>
  [...container.querySelectorAll('button')].find(b => b.textContent.includes(text))

describe('CoachWeeklyTimetableCard', () => {
  it('fills the week table from class days and times', () => {
    render()

    expect(container.textContent).toContain('جدول هفتگی سانس‌ها')
    expect(container.textContent).toContain('خودکار از ۲ کلاس فعال')
    expect(container.textContent).toContain('۴ سانس در هفته')
    expect(container.textContent).toContain('۰۸:۰۰')
    expect(container.textContent).toContain('۱۷:۰۰')
    expect(container.textContent).toContain('سانس هایپرتروفی صبحگاهی')
    expect(container.textContent).toContain('کراس‌فیت عصر')
  })

  it('manages a session, an empty cell and the whole schedule', () => {
    const onManageClass = vi.fn()
    const onAddClass = vi.fn()
    const onManageSchedule = vi.fn()
    render({ onManageClass, onAddClass, onManageSchedule })

    act(() => buttonByText('کراس‌فیت عصر').click())
    expect(onManageClass).toHaveBeenCalledWith(classes[1])

    act(() => container.querySelector('[aria-label="افزودن سانس روز جمعه"]').click())
    expect(onAddClass).toHaveBeenCalled()

    act(() => buttonByText('مدیریت جدول هفتگی').click())
    expect(onManageSchedule).toHaveBeenCalled()
  })

  it('switches the phone day tab to that day’s sessions', () => {
    render()

    const saturdayTab = container.querySelector('[role="tab"][title="شنبه"]')
    expect(saturdayTab).toBeTruthy()

    act(() => saturdayTab.click())
    expect(saturdayTab.getAttribute('aria-selected')).toBe('true')
    expect(container.textContent).toContain('سانس هایپرتروفی صبحگاهی')
  })

  it('offers the first step when there is no class yet', () => {
    render({ classes: [] })

    expect(container.textContent).toContain('هنوز کلاسی برای چیدن جدول نیست')
    expect(buttonByText('ثبت اولین سانس')).toBeTruthy()
  })
})
