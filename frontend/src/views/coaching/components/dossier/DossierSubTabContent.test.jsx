// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import DossierSubTabContent from './DossierSubTabContent.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const stub = name => ({ default: () => <div>section:{name}</div> })

vi.mock('@domains/coaching/features/workout-builder/WorkoutBuilderSection.jsx', () => ({
  default: ({ onSaveTemplate }) => (
    <div>
      section:workout_builder
      <button type="button" onClick={onSaveTemplate}>
        ذخیره در بانک تمرین
      </button>
    </div>
  ),
}))
vi.mock('@domains/coaching/features/body-analysis/TraineePhysiologySection.jsx', () => ({ default: () => <div>section:body_analysis</div> }))
vi.mock('@domains/coaching/features/milestone-roadmap/TraineeMilestoneRoadmapSection.jsx', () => ({ default: () => <div>section:milestone_roadmap</div> }))
vi.mock('@domains/coaching/features/muscle-analytics/TraineeMuscleAnalyticsSection.jsx', () => ({ default: () => <div>section:muscle_analytics</div> }))
vi.mock('@domains/coaching/features/vision-analytics/TraineeVisionAnalyticsSection.jsx', () => ({ default: () => <div>section:vision_analytics</div> }))
vi.mock('@domains/coaching/features/nutrition-prescriptions/NutritionPrescriptionSection.jsx', () => ({ default: () => <div>section:nutrition_rx</div> }))
vi.mock('@domains/coaching/features/feedback-chat/CoachFeedbackChatSection.jsx', () => ({ default: () => <div>section:feedback_chat</div> }))
vi.mock('@domains/coaching/features/gym-membership/CoachGymMembershipSection.jsx', () => ({ default: () => <div>section:gym_membership</div> }))
vi.mock('@domains/coaching/features/progress-photos-review/ProgressPhotosReviewSection.jsx', () => ({ default: () => <div>section:body_progress</div> }))
vi.mock('@domains/coaching/features/checkins/TraineeCheckinsSection.jsx', () => ({ default: () => <div>section:weekly_checkins</div> }))
vi.mock('@domains/coaching/features/tuition-billing/TuitionBillingSection.jsx', () => ({ default: () => <div>section:billing_hub</div> }))
vi.mock('@domains/coaching/features/notes-logs/CoachNotesLogsSection.jsx', () => ({
  default: ({ onExportPdf }) => (
    <div>
      section:notes_logs
      <button type="button" onClick={onExportPdf}>
        خروجی PDF
      </button>
    </div>
  ),
}))

vi.mock('../../coach-panel/dossier/DossierSummaryPane.jsx', () => ({
  default: () => <div>section:summary</div>,
}))

vi.mock('@domains/coaching/components/CoachBioPadBanner.jsx', () => ({
  default: () => <div>section:health_recovery</div>,
}))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ openSheet: vi.fn() }),
}))

const trainee = { id: 't1', name: 'سهراب مرادی', phone: '0912', initials: 'س‌م' }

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

const render = (props = {}) =>
  act(() =>
    root.render(
      <DossierSubTabContent
        selectedTrainee={trainee}
        setDossierSubTab={vi.fn()}
        setIsExportModalOpen={vi.fn()}
        toast={vi.fn()}
        {...props}
      />
    )
  )

describe('DossierSubTabContent', () => {
  it.each([
    ['summary', 'summary'],
    ['workout_builder', 'workout_builder'],
    ['health_recovery', 'health_recovery'],
    ['body_analysis', 'body_analysis'],
    ['milestone_roadmap', 'milestone_roadmap'],
    ['muscle_analytics', 'muscle_analytics'],
    ['vision_analytics', 'vision_analytics'],
    ['nutrition_rx', 'nutrition_rx'],
    ['feedback_chat', 'feedback_chat'],
    ['gym_membership', 'gym_membership'],
    ['body_progress', 'body_progress'],
    ['weekly_checkins', 'weekly_checkins'],
    ['billing_hub', 'billing_hub'],
    ['notes_logs', 'notes_logs'],
  ])('mounts only the section for sub=%s', (sub, expected) => {
    render({ dossierSubTab: sub })

    expect([...(container.textContent.match(/section:[a-z_]+/g) || [])]).toEqual([`section:${expected}`])
  })

  it('falls back to the summary pane for an unknown or empty sub', () => {
    render({ dossierSubTab: 'nope' })
    expect(container.textContent).toContain('section:summary')

    render({ dossierSubTab: undefined })
    expect(container.textContent).toContain('section:summary')
  })

  it('saves the trainee plan into the coach bank from the builder', () => {
    const handleSaveTemplateToBank = vi.fn()
    render({ dossierSubTab: 'workout_builder', handleSaveTemplateToBank })

    const button = [...container.querySelectorAll('button')].find(b =>
      b.textContent.includes('ذخیره در بانک تمرین')
    )
    expect(button).toBeTruthy()
    act(() => button.click())
    expect(handleSaveTemplateToBank).toHaveBeenCalledTimes(1)
  })

  it('opens the export modal from the medical file section', () => {
    const setIsExportModalOpen = vi.fn()
    render({ dossierSubTab: 'notes_logs', setIsExportModalOpen })

    const button = [...container.querySelectorAll('button')].find(b => b.textContent === 'خروجی PDF')
    expect(button).toBeTruthy()
    expect(() => act(() => button.dispatchEvent(new MouseEvent('click', { bubbles: true })))).not.toThrow()
    expect(setIsExportModalOpen).toHaveBeenCalledWith(true)
  })
})
