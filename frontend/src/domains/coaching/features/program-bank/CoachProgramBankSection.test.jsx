// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachProgramBankSection from './CoachProgramBankSection.jsx'
import { STARTER_SPLITS } from './data/starter-splits.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.restoreAllMocks()
})

const sampleTrainees = [
  {
    id: 'tr_1',
    name: 'سهراب مرادی',
    split: 'PPL',
    workoutDays: [],
    nutrition: {},
  },
]

function renderBank(props = {}) {
  act(() => {
    root.render(
      <CoachProgramBankSection
        traineesList={sampleTrainees}
        starterSplits={STARTER_SPLITS}
        {...props}
      />
    )
  })
}

function buttonByText(text) {
  return Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes(text))
}

function setInputValue(input, value) {
  const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  act(() => {
    setValue.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

const bankRoutine = {
  id: 'cbank_own_1',
  kind: 'workout',
  title: 'الگوی سهراب',
  subtitle: 'حجم خشک مربی',
  payload: { days: [{ title: 'روز ۱: بالاتنه', exercises: [] }], split: 'الگوی سهراب' },
}

describe('CoachProgramBankSection per-kind pages', () => {
  it('renders the workout bank with its own header and only the routines tab', () => {
    renderBank({ bankKind: 'workout' })

    expect(host.textContent).toContain('بانک برنامه تمرینی')
    expect(host.textContent).toContain('بانک برنامه‌ها و اسپلیت‌های تمرینی مربی')
    expect(host.textContent).toContain('پوش / پول / لگز ۵ روزه تخصصی (PPL)')
    expect(host.textContent).not.toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
    expect(host.textContent).not.toContain('بانک الگوهای رژیم ورزشی و تغذیه مربی')
    expect(host.textContent).not.toContain('استک‌های تخصصی مکمل‌های ورزشی بیوپاد')
  })

  it('falls back to the workout bank when bankKind is omitted or unknown', () => {
    renderBank()
    expect(host.textContent).toContain('بانک برنامه تمرینی')

    act(() => root.unmount())
    root = createRoot(host)
    renderBank({ bankKind: 'mystery_bank' })
    expect(host.textContent).toContain('بانک برنامه تمرینی')
  })

  it('renders the diet bank without the routine designer action', () => {
    renderBank({ bankKind: 'diet' })

    expect(host.textContent).toContain('بانک رژیم')
    expect(host.textContent).toContain('بانک الگوهای رژیم ورزشی و تغذیه مربی')
    expect(host.textContent).not.toContain('طراحی روتین تمرینی جدید')
    expect(host.textContent).not.toContain('بانک برنامه‌ها و اسپلیت‌های تمرینی مربی')
  })

  it('renders the supplement bank with its stacks tab', () => {
    renderBank({ bankKind: 'supplement' })

    expect(host.textContent).toContain('بانک مکمل')
    expect(host.textContent).toContain('استک‌های تخصصی مکمل‌های ورزشی بیوپاد')
    expect(host.textContent).not.toContain('بانک الگوهای رژیم ورزشی و تغذیه مربی')
  })

  it('opens the routine designer only from the workout bank', () => {
    renderBank({ bankKind: 'workout' })

    act(() => buttonByText('طراحی روتین تمرینی جدید').click())
    expect(host.textContent).toContain('ذخیره در بانک روتین‌ها')
  })

  it('switches the bundles page between the 360 bundles and the comparison engine', () => {
    renderBank({ bankKind: 'bundle' })

    expect(host.textContent).toContain('پکیج ۳۶۰ درجه و مقایسه')
    expect(host.textContent).toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
    expect(host.textContent).not.toContain('مقایسه دو شاگرد با هم')

    act(() => buttonByText('مقایسه هوشمند برنامه‌ها').click())

    expect(host.textContent).toContain('مقایسه دو شاگرد با هم')
    expect(host.textContent).not.toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
  })

  it('filters the diet bank through its own search box', () => {
    renderBank({ bankKind: 'diet' })
    const input = host.querySelector('input[type="text"]')

    setInputValue(input, 'چاقی')

    expect(host.querySelector('input[type="text"]').value).toBe('چاقی')
    expect(buttonByText('✕')).toBeTruthy()
  })
})

describe('the coach’s own bank records', () => {
  it('lists bank workout records as the coach’s own routines', () => {
    renderBank({ bankKind: 'workout', coachWorkoutBank: [bankRoutine] })

    expect(host.textContent).toContain('الگوی سهراب')
    expect(host.textContent).toContain('حجم خشک مربی')
    expect(host.querySelector('[title="حذف از بانک"]')).toBeTruthy()
  })

  it('deletes through the bank callback, not device storage', () => {
    const onDeleteFromBank = vi.fn()
    renderBank({ bankKind: 'workout', coachWorkoutBank: [bankRoutine], onDeleteFromBank })

    act(() => host.querySelector('[title="حذف از بانک"]').click())

    expect(onDeleteFromBank).toHaveBeenCalledWith('cbank_own_1')
  })

  it('ignores the legacy device-only routine key', () => {
    localStorage.setItem(
      'biopad_coach_custom_routines',
      JSON.stringify([{ id: 'custom_split_9', title: 'الگوی قدیمی ذخیره‌شده روی دستگاه', days: [] }])
    )
    renderBank({ bankKind: 'workout' })

    expect(host.textContent).not.toContain('الگوی قدیمی ذخیره‌شده روی دستگاه')
    localStorage.removeItem('biopad_coach_custom_routines')
  })

  it('saves a designed routine through the bank callback', () => {
    const onSaveToBank = vi.fn()
    renderBank({ bankKind: 'workout', onSaveToBank })

    act(() => buttonByText('طراحی روتین تمرینی جدید').click())
    setInputValue(host.querySelector('input[placeholder^="مثال:"]'), 'اسپلیت آزمایشی مربی')
    act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))

    expect(onSaveToBank).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'workout', title: 'اسپلیت آزمایشی مربی', source: 'custom' })
    )
  })
})
