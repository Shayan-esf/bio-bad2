// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import WorkoutBuilderSection from './WorkoutBuilderSection.jsx'

const mocks = vi.hoisted(() => ({ openSheet: vi.fn(), close: vi.fn() }))

vi.mock('@store/ui/useUI.js', () => ({
  useUI: selector => selector({ openSheet: mocks.openSheet }),
}))
vi.mock('@domains/media/index.js', () => ({ Thumb: () => null }))
vi.mock('@domains/workout/index.js', () => ({
  WorkoutSetSchemePicker: ({ value, onChange, placeholder }) => (
    <input value={value ?? ''} onChange={e => onChange?.(e.target.value)} aria-label={placeholder} />
  ),
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const trainee = () => ({
  id: 't1',
  name: 'سهراب مرادی',
  currentPlanName: 'دوره ۸ هفته‌ای هایپرتروفی',
  split: 'Push / Pull / Legs (PPL)',
  daysPerWeek: 4,
  periodizationPhase: 'hypertrophy',
  planWeek: 5,
  planTotalWeeks: 6,
  notes: { injuries: 'سابقه دیسک کمر L5', prohibitedExercises: '' },
  workoutDays: [
    {
      dayId: 'd1',
      title: 'روز ۱: سینه و سه‌سر',
      targetMuscles: 'سینه، سه‌سر',
      exercises: [
        { id: 'ex1', name: 'ددلیفت با هالتر', sets: 3, reps: '8', rpe: '8', restSec: 120, load: '' },
        { id: 'ex2', name: 'پرس سینه با هالتر', sets: 4, reps: '10', rpe: '8', restSec: 90, load: '' },
      ],
    },
    { dayId: 'd2', title: 'روز ۲: پشت و دو‌سر', targetMuscles: 'زیربغل', exercises: [] },
  ],
})

let container
let root
let handlers

beforeEach(() => {
  mocks.openSheet.mockReset()
  mocks.close.mockReset()
  handlers = {
    setActiveDayIdx: vi.fn(),
    onOpenTemplateModal: vi.fn(),
    onSaveTemplate: vi.fn(),
    onSendPlan: vi.fn(),
    onAddWorkoutDay: vi.fn(),
    onRemoveWorkoutDay: vi.fn(),
    onOpenAddExerciseModal: vi.fn(),
    onUpdateExerciseField: vi.fn(),
    onRemoveExercise: vi.fn(),
    onUpdatePlanField: vi.fn(),
    onOpenMuscleAnalytics: vi.fn(),
  }
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const render = (selectedTrainee = trainee(), activeDayIdx = 0) =>
  act(() =>
    root.render(
      <WorkoutBuilderSection
        selectedTrainee={selectedTrainee}
        activeDayIdx={activeDayIdx}
        {...handlers}
      />
    )
  )

const buttonWith = label => [...container.querySelectorAll('button')].find(b => b.textContent.includes(label))
const lastSheet = () => {
  const [renderSheet] = mocks.openSheet.mock.calls[mocks.openSheet.mock.calls.length - 1]
  const host = document.createElement('div')
  document.body.appendChild(host)
  const mounted = createRoot(host)
  act(() => mounted.render(renderSheet(mocks.close)))
  return { host, text: () => host.textContent, click: label => {
    const b = [...host.querySelectorAll('button')].find(x => x.textContent.includes(label))
    act(() => b.click())
  } }
}

describe('WorkoutBuilderSection', () => {
  it('shows one compact row per exercise with a day summary', () => {
    render()

    expect(buttonWith('روز ۱: سینه و سه‌سر')).toBeTruthy()
    expect(container.textContent).toContain('ددلیفت با هالتر')
    expect(container.textContent).toContain('پرس سینه با هالتر')
    expect(container.textContent).toContain('۲ حرکت')
    expect(container.textContent).toContain('مجموع ۷ ست')
    expect(container.textContent).toContain('۱ ملاحظه بیومکانیک')
  })

  it('keeps the muscle analytics on its own section instead of embedding it twice', () => {
    render()

    expect(container.textContent).not.toContain('نقشه توزیع عضلانی')
    act(() => buttonWith('آنالیز و بالانس عضلانی این برنامه').click())
    expect(handlers.onOpenMuscleAnalytics).toHaveBeenCalledTimes(1)
  })

  it('opens the %1RM calculator as a global sheet and writes the rounded load', () => {
    render()

    act(() => container.querySelector('button[title="محاسبه بار بر پایه درصد ۱RM"]').click())
    expect(mocks.openSheet).toHaveBeenCalledTimes(1)

    const sheet = lastSheet()
    expect(sheet.text()).toContain('۱۴۰ کیلوگرم')
    sheet.click('۷۵٪')
    expect(handlers.onUpdateExerciseField).toHaveBeenCalledWith('ex1', 'load', '105kg (75% 1RM)')
    expect(mocks.close).toHaveBeenCalledTimes(1)
  })

  it('opens the biomechanic caution as a sheet and records the coach cue', () => {
    render()

    act(() => buttonWith('منع آسیب دیسک/کمر').click())
    const sheet = lastSheet()
    expect(sheet.text()).toContain('سابقه دیسک کمر L5')

    sheet.click('تأیید مربی')
    expect(handlers.onUpdateExerciseField).toHaveBeenCalledWith(
      'ex1',
      'cue',
      'ملاحظه مربی: با وزنه سبک و تمرکز بر قوس ایمن اجرا شود'
    )
  })

  it('binds superset grouping to the exercise fields', () => {
    render()

    act(() => container.querySelector('button[title="باندل کردن به عنوان سوپرست (A1/A2)"]').click())
    expect(handlers.onUpdateExerciseField).toHaveBeenCalledWith('ex1', 'supersetGroup', 'A')
    expect(handlers.onUpdateExerciseField).toHaveBeenCalledWith('ex1', 'setType', 'superset')
    expect(handlers.onUpdateExerciseField).toHaveBeenCalledWith('ex1', 'interExerciseRestSec', 10)
  })

  it('persists plan-level edits instead of dropping them on tab change', () => {
    render()

    act(() => buttonWith('قدرت و توان').click())
    expect(handlers.onUpdatePlanField).toHaveBeenCalledWith('periodizationPhase', 'strength')

    const weekInc = container.querySelector('button[aria-label="هفته جاری: بیشتر"]')
    act(() => weekInc.click())
    expect(handlers.onUpdatePlanField).toHaveBeenCalledWith('planWeek', 6)

    const title = container.querySelector('input[value="دوره ۸ هفته‌ای هایپرتروفی"]')
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    act(() => {
      set.call(title, 'دوره ۱۲ هفته‌ای حجم')
      title.dispatchEvent(new Event('input', { bubbles: true }))
    })
    expect(handlers.onUpdatePlanField).toHaveBeenCalledWith('currentPlanName', 'دوره ۱۲ هفته‌ای حجم')
  })

  it('warns about a long heavy block and offers the deload phase', () => {
    render()
    expect(container.textContent).toContain('هشدار ریکاوری')
    act(() => buttonWith('اعمال فاز دیلود').click())
    expect(handlers.onUpdatePlanField).toHaveBeenCalledWith('periodizationPhase', 'deload')
  })

  it('switches days from the chips and adds a new session', () => {
    render()

    act(() => buttonWith('روز ۲: پشت و دو‌سر').click())
    expect(handlers.setActiveDayIdx).toHaveBeenCalledWith(1)

    act(() => buttonWith('جلسه جدید').click())
    expect(handlers.onAddWorkoutDay).toHaveBeenCalledTimes(1)
  })

  it('shows an honest empty state without emoji or a duplicated table', () => {
    const empty = { ...trainee(), workoutDays: [] }
    render(empty)

    expect(container.textContent).toContain('هنوز جلسه‌ای برای این شاگرد طراحی نشده است')
    expect(container.textContent).not.toMatch(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u)
    act(() => buttonWith('ایجاد اولین جلسه').click())
    expect(handlers.onAddWorkoutDay).toHaveBeenCalledTimes(1)
  })

  it('shows an add-first hint when the open day has no exercises', () => {
    render(trainee(), 1)
    expect(container.textContent).toContain('حرکتی برای این جلسه ثبت نشده است')
  })

  it('previews the plan in a sheet and sends only after confirmation', () => {
    render()

    act(() => buttonWith('ارسال به شاگرد').click())
    expect(mocks.openSheet).toHaveBeenCalledTimes(1)
    expect(handlers.onSendPlan).not.toHaveBeenCalled()

    const sheet = lastSheet()
    expect(sheet.text()).toContain('ارسال برنامه اختصاصی')
    expect(sheet.text()).toContain('۲ حرکت و ۷ ست ثبت شده است')
    expect(sheet.text()).toContain('عنوان دوره: دوره ۸ هفته‌ای هایپرتروفی')

    sheet.click('تأیید و ارسال')
    expect(handlers.onSendPlan).toHaveBeenCalledTimes(1)
    expect(mocks.close).toHaveBeenCalledTimes(1)
  })

  it('blocks confirmation while the plan has no exercises', () => {
    render({
      ...trainee(),
      workoutDays: [{ dayId: 'd1', title: 'روز ۱', targetMuscles: 'سینه', exercises: [] }],
    })

    act(() => buttonWith('ارسال به شاگرد').click())
    const sheet = lastSheet()
    const confirm = [...sheet.host.querySelectorAll('button')].find(b =>
      b.textContent.includes('تأیید و ارسال')
    )

    expect(confirm.disabled).toBe(true)
    act(() => confirm.click())
    expect(handlers.onSendPlan).not.toHaveBeenCalled()
  })

  it('never renders a page-local modal overlay', () => {
    render()
    expect(container.querySelector('.fixed')).toBeNull()
    expect(container.innerHTML).not.toContain('z-50')
  })
})
