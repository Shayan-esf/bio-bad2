// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DossierSummaryPane from './DossierSummaryPane.jsx'

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ openSheet: vi.fn() }),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const trainee = {
  id: 't1',
  name: 'سهراب مرادی',
  goal: 'افزایش حجم خشک',
  split: 'Push / Pull / Legs',
  planStatus: 'active',
  planExpiryDays: 12,
  daysSinceLastSession: 2,
  sessionQuota: {
    totalPackageSessions: 24,
    completedSessions: 9,
    remainingSessions: 15,
    attendedInGymCount: 8,
    onlineCheckinCount: 1,
  },
  billing: { subscriptionStatus: 'active', daysRemaining: 21, cycleEndDate: '۱۴۰۵/۰۲/۲۵' },
  notes: { injuries: 'سابقه فتق دیسک L4-L5', prohibitedExercises: 'ددلیفت سنتی' },
}

let container
let root
let setDossierSubTab

beforeEach(() => {
  setDossierSubTab = vi.fn()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = props =>
  act(() =>
    root.render(
      <DossierSummaryPane
        selectedTrainee={trainee}
        bodyweightLogs={[{ d: '۱۴۰۵/۰۲/۰۴', w: 78.5 }]}
        measurementsLogs={[{ d: '۱۴۰۵/۰۲/۰۱', chest: 104, waist: 82 }]}
        setDossierSubTab={setDossierSubTab}
        {...props}
      />
    )
  )

const link = text => [...container.querySelectorAll('button')].find(b => b.textContent.includes(text))

describe('DossierSummaryPane', () => {
  it('leads with the quota numbers in Persian digits', () => {
    render()

    expect(container.textContent).toContain('سهمیه جلسات')
    expect(container.textContent).toContain('۲۴')
    expect(container.textContent).toContain('۱۵')
  })

  it('shows the latest logs and the active plan', () => {
    render()

    expect(container.textContent).toContain('۷۸.۵ کیلوگرم')
    expect(container.textContent).toContain('سینه ۱۰۴ · کمر ۸۲')
    expect(container.textContent).toContain('افزایش حجم خشک')
    expect(container.textContent).toContain('ددلیفت سنتی')
  })

  it('links the financial row to the billing section', () => {
    render()
    act(() => link('شهریه و مالی').click())

    expect(setDossierSubTab).toHaveBeenCalledWith('billing_hub')
  })

  it('navigates the shortcuts', () => {
    render()
    act(() => link('چک‌این هفتگی').click())
    expect(setDossierSubTab).toHaveBeenCalledWith('weekly_checkins')
  })

  it('renders placeholders without NaN for a bare trainee', () => {
    render({
      selectedTrainee: { id: 't9', name: 'شاگرد تازه‌وارد' },
      bodyweightLogs: [],
      measurementsLogs: [],
    })

    expect(container.textContent).not.toContain('NaN')
    expect(container.textContent).toContain('ثبتی ندارد')
    expect(container.textContent).toContain('هدفی ثبت نشده')
    expect(container.textContent).toContain('نیازمند تمدید')
  })

  it('renders nothing without a trainee', () => {
    render({ selectedTrainee: null })
    expect(container.textContent).toBe('')
  })

  it('shows weekly METs energy and diet alignment when trainee has a plan and nutrition target', () => {
    render({
      selectedTrainee: {
        ...trainee,
        nutrition: { targetCalories: 2400 },
        planDays: [
          {
            id: 'd1',
            name: 'روز سینه و پشت بازو',
            exercises: [
              { id: 'bench', name: 'Barbell Bench Press', bodyPart: 'chest', sets: 4, reps: '8-10', restSec: 90 },
              { id: 'squat', name: 'Barbell Squat', bodyPart: 'upper legs', sets: 4, reps: '8', restSec: 120 },
            ],
          },
        ],
      },
    })

    expect(container.textContent).toContain('بار متابولیک برنامه هفتگی (METs)')
    expect(container.textContent).toContain('MET')
    expect(container.textContent).toContain('هم‌خوانی با رژیم')
  })
})
