// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GYM_CLASSES } from '@data/coaching/trainer-defaults.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits as fa } from '@shared/lib/i18n/persian-date.js'
import GymClassesSection from './GymClassesSection.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const classes = [
  {
    id: 'cls_1',
    title: 'سانس هایپرتروفی صبحگاهی',
    time: '۰۸:۰۰ الی ۰۹:۳۰',
    days: ['شنبه', 'دوشنبه'],
    venue: 'سالن وزنه‌های آزاد',
    booked: 4,
    capacity: 6,
    waitlistCount: 1,
    totalPlannedSessions: 24,
    completedSessions: 14,
    coachName: 'استاد شایان',
    enrolledTrainees: ['علی رضایی', 'رضا کمالی'],
  },
  {
    id: 'cls_2',
    title: 'کراس‌فیت و آمادگی جسمانی',
    schedule: 'روزهای زوج • ۱۷:۰۰ الی ۱۸:۳۰',
    location: 'سالن فانکشنال',
    booked: 8,
    capacity: 8,
    waitlistCount: 3,
    totalPlannedSessions: 24,
    completedSessions: 22,
    coachName: 'استاد شایان',
    enrolledTrainees: ['سارا احمدی', 'مهسا کاظمی'],
  },
]

const mounted = []

function mount(el) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  act(() => root.render(el))
  return host
}

function mountTopSheet() {
  const sheet = useUI.getState().sheets.at(-1)
  return mount(sheet.render(() => useUI.getState().closeSheet(sheet.id)))
}

const buttonByText = (host, text) =>
  [...host.querySelectorAll('button')].find(b => b.textContent.includes(text))

const setInput = (el, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

const renderSection = props =>
  mount(
    <GymClassesSection
      gymClasses={classes}
      traineesList={[]}
      onAddClass={vi.fn()}
      onUpdateClass={vi.fn()}
      onDeleteClass={vi.fn()}
      onClassSessionComplete={vi.fn()}
      onSaveAttendance={vi.fn()}
      {...props}
    />
  )

beforeEach(() => {
  useUI.setState({ sheets: [], toasts: [] })
})

afterEach(() => {
  act(() => mounted.splice(0).forEach(root => root.unmount()))
  document.body.innerHTML = ''
})

describe('GymClassesSection', () => {
  it('keeps the two capacity stats visible above the list', () => {
    const host = renderSection()
    const text = host.textContent

    expect(text).toContain('اشغال سالن')
    expect(text).toContain(`${fa(12)} از ${fa(14)}`)
    expect(text).toContain('لیست انتظار')
    expect(text).toContain(fa(4))
    expect(host.querySelectorAll('.class-card')).toHaveLength(2)
  })

  it('renders the seeded class time and venue instead of blanks', () => {
    const host = renderSection({ gymClasses: [GYM_CLASSES[0]] })
    const text = host.textContent

    expect(text).toContain(GYM_CLASSES[0].title)
    expect(text).toContain(GYM_CLASSES[0].time)
    expect(text).toContain(GYM_CLASSES[0].venue)
  })

  it('filters by the search field and the status rail', () => {
    const host = renderSection()

    act(() => setInput(host.querySelector('input[aria-label="جستجوی کلاس"]'), 'وزنه'))
    expect(host.querySelectorAll('.class-card')).toHaveLength(1)
    expect(host.textContent).toContain('سانس هایپرتروفی صبحگاهی')

    act(() => setInput(host.querySelector('input[aria-label="جستجوی کلاس"]'), ''))
    act(() => buttonByText(host, 'تکمیل ظرفیت').click())
    expect(buttonByText(host, 'تکمیل ظرفیت').getAttribute('aria-pressed')).toBe('true')
    expect(host.querySelectorAll('.class-card')).toHaveLength(1)
    expect(host.textContent).toContain('کراس‌فیت و آمادگی جسمانی')
  })

  it('offers an empty state when the club has no classes yet', () => {
    const host = renderSection({ gymClasses: [] })

    expect(host.textContent).toContain('هنوز سانسی برای باشگاه تعریف نشده است.')
    expect(buttonByText(host, 'تعریف اولین سانس')).toBeTruthy()
  })

  it('opens details, then deletes the class through the confirm sheet', () => {
    const onDeleteClass = vi.fn()
    const host = renderSection({ onDeleteClass })

    act(() => host.querySelector('.class-card').click())
    expect(useUI.getState().sheets).toHaveLength(1)

    const details = mountTopSheet()
    expect(details.textContent).toContain('شاگردان ثبت‌نام‌شده')
    act(() => buttonByText(details, 'حذف این سانس').click())
    expect(useUI.getState().sheets).toHaveLength(2)

    const confirm = mountTopSheet()
    expect(confirm.textContent).toContain('این کار قابل بازگشت نیست')
    act(() => buttonByText(confirm, 'حذف سانس').click())

    expect(onDeleteClass).toHaveBeenCalledWith('cls_1')
    expect(useUI.getState().sheets).toHaveLength(0)
  })

  it('records attendance and burns a session from the card action', () => {
    const onSaveAttendance = vi.fn()
    const onClassSessionComplete = vi.fn()
    const host = renderSection({ onSaveAttendance, onClassSessionComplete })

    act(() => buttonByText(host.querySelector('.class-card'), 'حضور و غیاب').click())
    expect(useUI.getState().sheets).toHaveLength(1)

    const attendance = mountTopSheet()
    expect(attendance.textContent).toContain('ثبت حضور و غیاب')
    act(() => buttonByText(attendance, 'ثبت قطعی حضور و کسر جلسه').click())

    expect(onSaveAttendance).toHaveBeenCalledWith('cls_1', {
      'علی رضایی': 'present',
      'رضا کمالی': 'present',
    })
    expect(onClassSessionComplete).toHaveBeenCalledWith('cls_1')
  })
})