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

describe('CoachProgramBankSection', () => {
  it('renders successfully without crashing when starterSplits is provided', () => {
    act(() => {
      root.render(
        <CoachProgramBankSection
          traineesList={sampleTrainees}
          selectedTrainee={sampleTrainees[0]}
          starterSplits={STARTER_SPLITS}
        />
      )
    })

    expect(host.textContent).toContain('بانک جامع برنامه‌ها، الگوها و پکیج‌های ۳۶۰ درجه مربی')
    expect(host.textContent).toContain('پکیج‌های ۳۶۰ درجه')
    expect(host.textContent).toContain('برنامه‌های تمرینی')
    expect(host.textContent).toContain('الگوهای تغذیه')
    expect(host.textContent).toContain('استک‌های مکمل')
  })

  it('renders successfully with default starterSplits when starterSplits prop is omitted', () => {
    act(() => {
      root.render(
        <CoachProgramBankSection
          traineesList={sampleTrainees}
          selectedTrainee={sampleTrainees[0]}
        />
      )
    })

    expect(host.textContent).toContain('بانک جامع برنامه‌ها، الگوها و پکیج‌های ۳۶۰ درجه مربی')
    expect(host.textContent).toContain('دوره ۸ هفته‌ای هایپرتروفی و حجم خشک تخصصی')
  })

  it('switches to workouts subtab and displays workout splits', () => {
    act(() => {
      root.render(
        <CoachProgramBankSection
          traineesList={sampleTrainees}
          selectedTrainee={sampleTrainees[0]}
          starterSplits={STARTER_SPLITS}
        />
      )
    })

    const buttons = Array.from(host.querySelectorAll('button'))
    const workoutBtn = buttons.find(b => b.textContent.includes('برنامه‌های تمرینی'))
    expect(workoutBtn).toBeTruthy()

    act(() => {
      workoutBtn.click()
    })

    expect(host.textContent).toContain('بانک برنامه‌ها و اسپلیت‌های تمرینی مربی')
    expect(host.textContent).toContain('پوش / پول / لگز ۵ روزه تخصصی (PPL)')
    expect(host.textContent).toContain('بالاتنه / پایین‌تنه ۴ روزه تفکیکی')
  })
})
