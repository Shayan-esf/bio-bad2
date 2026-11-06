// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toPersianDigits as fa } from '@shared/lib/i18n/persian-date.js'
import ClassCard from './ClassCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const legacyClass = {
  id: 'cls_1',
  title: 'سانس هایپرتروفی و بدنسازی صبحگاهی',
  time: '۰۸:۰۰ الی ۰۹:۳۰',
  days: ['شنبه', 'دوشنبه', 'چهارشنبه'],
  venue: 'سالن وزنه‌های آزاد - جایگاه A',
  booked: 4,
  capacity: 6,
  waitlistCount: 1,
  totalPlannedSessions: 24,
  completedSessions: 22,
  coachName: 'استاد شایان',
  enrolledTrainees: ['علی رضایی', 'رضا کمالی', 'آرمین خسروی', 'نیما راد'],
}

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

const render = (cls = legacyClass, handlers = {}) =>
  act(() =>
    root.render(
      <ClassCard
        cls={cls}
        onOpenDetails={handlers.onOpenDetails || vi.fn()}
        onOpenAttendance={handlers.onOpenAttendance || vi.fn()}
        onCompleteSession={handlers.onCompleteSession || vi.fn()}
      />
    )
  )

const buttonByText = text =>
  [...container.querySelectorAll('button')].find(b => b.textContent.includes(text))

describe('ClassCard', () => {
  it('renders legacy time/days/venue when the class has no schedule/location', () => {
    render()
    const text = container.textContent

    expect(text).toContain(legacyClass.title)
    expect(text).toContain('۰۸:۰۰ الی ۰۹:۳۰ • شنبه، دوشنبه، چهارشنبه')
    expect(text).toContain('سالن وزنه‌های آزاد - جایگاه A')
    expect(text).toContain('استاد شایان')
  })

  it('shows capacity, term progress and waitlist in one card', () => {
    render()
    const text = container.textContent

    expect(text).toContain(`${fa(2)} جای خالی`)
    expect(text).toContain(`${fa(4)} از ${fa(6)} نفر`)
    expect(text).toContain(`${fa(22)} از ${fa(24)} جلسه`)
    expect(text).toContain(`${fa(2)} جلسه مانده`)
    expect(text).toContain(`${fa(1)} رزرو`)
    expect(container.querySelector('.coach-meter').getAttribute('aria-valuenow')).toBe('67')
  })

  it('marks a full class as finished and keeps only the chevron as a details affordance', () => {
    render({ ...legacyClass, booked: 6 })
    expect(container.textContent).toContain('تکمیل ظرفیت')
    expect(container.querySelector('.coach-meter').className).toContain('is-danger')

    expect(buttonByText('جزئیات')).toBeUndefined()
    expect(container.querySelector('button[aria-label="جزئیات و اعضا"]')).toBeTruthy()
  })

  it('routes each action without opening the details sheet by accident', () => {
    const onOpenDetails = vi.fn()
    const onOpenAttendance = vi.fn()
    const onCompleteSession = vi.fn()
    render(legacyClass, { onOpenDetails, onOpenAttendance, onCompleteSession })

    act(() => buttonByText('حضور و غیاب').click())
    expect(onOpenAttendance).toHaveBeenCalledTimes(1)
    expect(onOpenDetails).not.toHaveBeenCalled()

    act(() => buttonByText('برگزاری').click())
    expect(onCompleteSession).toHaveBeenCalledTimes(1)
    expect(onOpenDetails).not.toHaveBeenCalled()

    act(() => container.querySelector('button[aria-label="جزئیات و اعضا"]').click())
    expect(onOpenDetails).toHaveBeenCalledTimes(1)
  })

  it('opens details when the card body is tapped', () => {
    const onOpenDetails = vi.fn()
    render(legacyClass, { onOpenDetails })

    act(() => container.querySelector('.class-card__title').click())
    expect(onOpenDetails).toHaveBeenCalledTimes(1)
  })
})