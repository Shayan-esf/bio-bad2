// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it, beforeEach, afterEach } from 'vitest'
import TraineePlanComparisonEngine from './TraineePlanComparisonEngine.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const measured = {
  id: 'tr_measured',
  name: 'سهراب',
  initials: 'س',
  goal: 'هایپرتروفی',
  split: 'PPL',
  biometrics: { weightKg: 82.4, bodyFatPct: 18, muscleMassKg: 38 },
  biopadSync: { recoveryBattery: 76, sleepAvgHours: 7.2, strainAvgRpe: 7.4 },
  nutrition: { targetCalories: 2700, proteinGrams: 165, carbsGrams: 300, fatsGrams: 70, supplements: [] },
  workoutDays: [
    {
      title: 'روز A: سینه',
      targetMuscles: 'سینه',
      exercises: [
        { id: 'e1', name: 'پرس سینه هالتر', sets: 4, reps: '8-10' },
        { id: 'e2', name: 'پرس بالا سینه دمبل', sets: 3, reps: '12' },
      ],
    },
  ],
}

const unmeasured = {
  id: 'tr_new',
  name: 'نوین',
  initials: 'ن',
  goal: 'تناسب اندام',
  split: 'فول بادی',
  biometrics: {},
  nutrition: {},
  workoutDays: [],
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

const render = (trainees = [measured, unmeasured]) =>
  act(() =>
    root.render(<TraineePlanComparisonEngine traineesList={trainees} toast={() => {}} />)
  )

const selectHistoryMode = () => {
  const btn = [...container.querySelectorAll('button')].find(b =>
    b.textContent.includes('Longitudinal')
  )
  act(() => btn.click())
}

describe('TraineePlanComparisonEngine data honesty', () => {
  it('does not invent a weight for an unmeasured trainee', () => {
    render([unmeasured, measured])
    expect(container.textContent).not.toContain('۷۵kg')
    expect(container.textContent).not.toContain('۷۵ کیلوگرم')
    expect(container.textContent).toContain('—')
  })

  it('shows the recorded weight of a measured trainee', () => {
    render([measured, unmeasured])
    expect(container.textContent).toContain('۸۲.۴kg')
    expect(container.textContent).toContain('۲۷۰۰ kcal')
  })

  it('labels the longitudinal history as a model estimate, not a measurement', () => {
    render([measured, unmeasured])
    selectHistoryMode()
    expect(container.textContent).toContain('تخمین مدل')
  })

  it('uses a real calendar date for the projected period instead of a fixed one', () => {
    render([measured, unmeasured])
    selectHistoryMode()
    expect(container.textContent).not.toContain('۱۴۰۴/۱۲/۲۰')
    expect(container.textContent).toMatch(/۱۴۰[۴۵]/)
  })

  it('asks for a weigh-in instead of projecting from nothing', () => {
    render([unmeasured])
    selectHistoryMode()
    expect(container.textContent).toContain('وزنی ثبت نشده است')
    const disabledPills = [...container.querySelectorAll('button')].filter(
      b => b.textContent.includes('ماه قبل')
    )
    expect(disabledPills.every(b => b.disabled)).toBe(true)
  })
})
