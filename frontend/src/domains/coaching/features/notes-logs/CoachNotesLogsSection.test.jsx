// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CoachNotesLogsSection from './CoachNotesLogsSection.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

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

function render(props) {
  act(() => {
    root.render(<CoachNotesLogsSection {...props} />)
  })
  return container.textContent
}

const emptyTrainee = { id: 'tr_1', name: 'شاگرد تازه‌وارد', notes: { coachLogs: [] } }

const recordedTrainee = {
  id: 'tr_2',
  name: 'آرش کمالی',
  weightKg: 80,
  coachName: 'مربی مریم',
  strengthProgress: [
    { exercise: 'پرس سینه هالتر', start1RM: 85, current1RM: 105 },
    { exercise: 'ددلیفت کلاسیک', start1RM: 130, current1RM: 160 },
  ],
  notes: {
    injuries: 'آسیب شانه راست',
    prohibitedExercises: 'پرس سرشانه هالتر',
    coachLogs: [{ date: '۱۴۰۵/۰۸/۱۰', author: 'مربی مریم', text: 'پیشرفت در ست پایانی' }],
  },
}

const buttonByText = text =>
  Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes(text))

describe('CoachNotesLogsSection data honesty', () => {
  it('does not pre-fill invented medical history', () => {
    render({ selectedTrainee: emptyTrainee })
    expect(container.textContent).not.toContain('L5-S1')
    expect(container.textContent).not.toContain('آسیب‌دیدگی قدیمی مهره')
    expect(container.textContent).toContain('آسیب‌دیدگی خاصی ثبت نشده است.')
  })

  it('shows only medical notes that are actually stored', () => {
    const text = render({ selectedTrainee: recordedTrainee })
    expect(text).toContain('آسیب شانه راست')
    expect(text).toContain('پرس سرشانه هالتر')
  })

  it('does not invent a first FMS score or verdict', () => {
    const text = render({ selectedTrainee: emptyTrainee })
    expect(text).toContain('امتیاز کل: ثبت نشده')
    expect(text).toContain('نمره‌ای برای این حرکت ثبت نشده است')
    expect(text).not.toContain('بیومکانیک عالی و ریسک آسیب حداقل')
    expect(text).not.toContain('هشدار ریسک بالای آسیب')
    expect(text).not.toContain('۱۶ / ۲۱')
  })

  it('sums only the movements the coach actually scored', () => {
    render({ selectedTrainee: emptyTrainee })
    act(() => buttonByText('ثبت نمرات تست FMS').click())

    const firstCardScoreButtons = Array.from(container.querySelectorAll('button')).filter(
      b => b.textContent.trim() === toPersianDigits(3)
    )
    act(() => firstCardScoreButtons[0].click())

    expect(container.textContent).toContain('۳ از ۲۱')
    expect(container.textContent).toContain('۱ از ۷ حرکت نمره‌گیری شده')
    expect(container.textContent).not.toContain('بیومکانیک عالی و ریسک آسیب حداقل')
  })

  it('does not fabricate 1RM records or power-to-weight ratios', () => {
    const text = render({ selectedTrainee: emptyTrainee })
    expect(text).not.toContain('۱۲۵')
    expect(text).not.toContain('۹۵')
    expect(text).not.toContain('۱.۵۴× BW')
    expect(text).toContain('وزن بدن این شاگرد ثبت نشده است')
    expect(text).toContain('ثبت اولین رکورد')
  })

  it('reads 1RM records from the trainee strength history', () => {
    const text = render({ selectedTrainee: recordedTrainee })
    expect(text).toContain(`رشد دوره:+${toPersianDigits(23.5)}٪`)
    expect(text).toContain(toPersianDigits(105))
    expect(text).toContain(toPersianDigits(160))
    // squat was never recorded for this trainee
    expect(text).toContain('ثبت نشده')
  })

  it('does not seed fake coach log entries', () => {
    const text = render({ selectedTrainee: emptyTrainee })
    expect(text).not.toContain('اسکوات جعبه')
    expect(text).not.toContain('مربی شایان')
    expect(text).toContain('یادداشتی برای این شاگرد ثبت نشده است.')
  })

  it('stamps a new coach note with the real date and coach name', () => {
    const onAddCoachNote = vi.fn()
    render({ selectedTrainee: recordedTrainee, onAddCoachNote })

    act(() => buttonByText('ثبت یادداشت').click())
    const textarea = container.querySelector('textarea')
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set
      setter.call(textarea, 'تست فرم در ست آخر')
      textarea.dispatchEvent(new Event('input', { bubbles: true }))
    })
    act(() => buttonByText('ثبت در سوابق شاگرد').click())

    expect(onAddCoachNote).toHaveBeenCalledTimes(1)
    const note = onAddCoachNote.mock.calls[0][0]
    expect(note.text).toBe('تست فرم در ست آخر')
    expect(note.author).toBe('مربی مریم')
    expect(note.date).toMatch(/^۱۴[۰-۹]{2}\/[۰-۹]{2}\/[۰-۹]{2}$/)
    expect(note.date).not.toBe('۱۴۰۵/۰۱/۲۵')
  })
})
