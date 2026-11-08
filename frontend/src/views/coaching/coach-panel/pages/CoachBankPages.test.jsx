// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachWorkoutBankPage from './CoachWorkoutBankPage.jsx'
import CoachDietBankPage from './CoachDietBankPage.jsx'
import CoachSupplementBankPage from './CoachSupplementBankPage.jsx'
import CoachBundlesComparePage from './CoachBundlesComparePage.jsx'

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

const ct = () => ({
  bankByKind: { diet: [], supplement: [], workout: [] },
  deleteCoachBankItem: vi.fn(),
  handleApplyDietPlanToTrainee: vi.fn(),
  handleApplySupplementsToTrainee: vi.fn(),
  handleApplyWorkoutPlanToTrainee: vi.fn(),
  handleOpenTraineeDossier: vi.fn(),
  saveCoachBankItem: vi.fn(),
  toast: vi.fn(),
  traineesList: [{ id: 'tr_1', name: 'سهراب مرادی', split: 'PPL', workoutDays: [], nutrition: {} }],
})

function render(Page) {
  act(() => root.render(<Page ct={ct()} />))
}

describe('coach bank pages', () => {
  it('opens the workout bank with the starter splits', () => {
    render(CoachWorkoutBankPage)
    expect(host.textContent).toContain('بانک برنامه تمرینی')
    expect(host.textContent).toContain('پوش / پول / لگز ۵ روزه تخصصی (PPL)')
  })

  it('opens the diet bank on its own tab', () => {
    render(CoachDietBankPage)
    expect(host.textContent).toContain('بانک رژیم')
    expect(host.textContent).toContain('بانک الگوهای رژیم ورزشی و تغذیه مربی')
  })

  it('opens the supplement bank on its own tab', () => {
    render(CoachSupplementBankPage)
    expect(host.textContent).toContain('بانک مکمل')
    expect(host.textContent).toContain('استک‌های تخصصی مکمل‌های ورزشی بیوپاد')
  })

  it('opens the bundles page on the 360 bundles', () => {
    render(CoachBundlesComparePage)
    expect(host.textContent).toContain('پکیج ۳۶۰ درجه و مقایسه')
    expect(host.textContent).toContain('پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)')
  })
})
