// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn(), setRemoteAuth: vi.fn() }))
vi.mock('@app/sheets.jsx', () => ({ exercisePicker: vi.fn() }))

import { DEF, useStore } from '@store/core/useStore.js'
import { usePlanCompositionHandlers } from './plan-actions.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const clone = value => JSON.parse(JSON.stringify(value))

let host, root, handlers

function Probe({ scope }) {
  handlers = usePlanCompositionHandlers(scope)
  return null
}

const trainee = {
  id: 't1',
  name: 'سهراب مرادی',
  split: 'قدیمی',
  workoutDays: [{ dayId: 'old', title: 'روز قدیمی', exercises: [] }],
}

function buildScope(overrides = {}) {
  return {
    activeDayIdx: 2,
    ghostCoach: null,
    saveCoachBankItem: vi.fn(() => ({ id: 'cbank_new' })),
    selectedTrainee: trainee,
    setActiveDayIdx: vi.fn(),
    setIsRoutineBankModalOpen: vi.fn(),
    setTraineesList: vi.fn(),
    toast: vi.fn(),
    user: null,
    ...overrides,
  }
}

function render(scope) {
  act(() => root.render(<Probe scope={scope} />))
  return scope
}

beforeEach(() => {
  localStorage.clear()
  useStore.setState({ S: clone(DEF), user: null, ready: false })
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('applying the coach own workout bank from inside the dossier', () => {
  it('replaces the trainee plan with the saved pattern and rewinds to day one', () => {
    const scope = render(buildScope())
    const record = {
      id: 'cbank_own_1',
      kind: 'workout',
      title: 'اسپلیت فشار/کشش',
      payload: {
        split: 'فشار کشش',
        days: [
          { dayId: 'a', title: 'روز ۱: فشار', exercises: [{ id: '0025' }] },
          { dayId: 'b', title: 'روز ۲: کشش', exercises: [{ id: '0030' }] },
        ],
      },
    }

    act(() => handlers.handleSelectCoachBankRoutine(record))

    const next = scope.setTraineesList.mock.calls[0][0]([trainee])
    expect(next[0].split).toBe('فشار کشش')
    expect(next[0].workoutDays).toHaveLength(2)
    expect(next[0].workoutDays[0].title).toBe('روز ۱: فشار')
    expect(scope.setActiveDayIdx).toHaveBeenCalledWith(0)
    expect(scope.toast).toHaveBeenCalledWith(expect.stringContaining('بانک شما'))
  })

  it('falls back to the record title when the pattern carries no split name', () => {
    const scope = render(buildScope())

    act(() =>
      handlers.handleSelectCoachBankRoutine({
        id: 'cbank_own_2',
        kind: 'workout',
        title: 'الگوی بدون نام',
        payload: { days: [{ dayId: 'a', title: 'روز ۱', exercises: [] }] },
      })
    )

    const next = scope.setTraineesList.mock.calls[0][0]([trainee])
    expect(next[0].split).toBe('الگوی بدون نام')
  })

  it('refuses an empty pattern instead of wiping the trainee plan', () => {
    const scope = render(buildScope())

    act(() => handlers.handleSelectCoachBankRoutine({ id: 'x', title: 'خالی', payload: { days: [] } }))

    expect(scope.setTraineesList).not.toHaveBeenCalled()
    expect(scope.toast).toHaveBeenCalledWith(expect.stringContaining('قابل اعمال نیست'))
  })

  it('saves the trainee current plan into the bank as a workout record', () => {
    const scope = render(buildScope())

    act(() => handlers.handleSaveTemplateToBank())

    expect(scope.saveCoachBankItem).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'workout', source: 'trainee_plan' })
    )
  })
})

describe('duplicating workout days and copying plans across trainees', () => {
  it('duplicates a workout day right after the source day and switches focus to it', () => {
    const markPlanDraft = vi.fn()
    const scope = render(buildScope({ markPlanDraft }))

    act(() => handlers.handleDuplicateWorkoutDay(0))

    const next = scope.setTraineesList.mock.calls[0][0]([trainee])
    expect(next[0].workoutDays).toHaveLength(2)
    expect(next[0].workoutDays[1].title).toBe('روز قدیمی (کپی)')
    expect(next[0].workoutDays[1].dayId).not.toBe(next[0].workoutDays[0].dayId)
    expect(scope.setActiveDayIdx).toHaveBeenCalledWith(1)
    expect(markPlanDraft).toHaveBeenCalledWith('t1')
  })

  it('copies the current plan directly to selected trainees with an undo action', () => {
    const other = { id: 't2', name: 'آرمان رستگار', split: 'خالی', workoutDays: [] }
    let list = [trainee, other]
    const setTraineesList = vi.fn(updater => {
      list = updater(list)
    })
    const markPlanDraft = vi.fn()
    const scope = render(buildScope({ setTraineesList, markPlanDraft }))

    act(() => handlers.handleCopyPlanToTrainees(['t2']))

    expect(list[1].workoutDays).toHaveLength(1)
    expect(list[1].workoutDays[0].title).toBe('روز قدیمی')
    expect(list[1].split).toBe('قدیمی')
    expect(markPlanDraft).toHaveBeenCalledWith('t2')

    const [, toastOpts] = scope.toast.mock.calls[0]
    expect(toastOpts?.action).toBe('بازگشت')
    act(() => toastOpts.onAction())
    expect(list[1].workoutDays).toHaveLength(0)
    expect(list[1].split).toBe('خالی')
  })

  it('applies a workout template in bulk to multiple trainees with undo', () => {
    const other = { id: 't2', name: 'آرمان رستگار', split: 'خالی', workoutDays: [] }
    let list = [trainee, other]
    const setTraineesList = vi.fn(updater => {
      list = updater(list)
    })
    const scope = render(buildScope({ setTraineesList }))
    const templateDays = [{ dayId: 'd1', title: 'روز ۱: بالاتنه', exercises: [] }]

    act(() => handlers.handleBulkApplyWorkoutTemplate(['t1', 't2'], templateDays, 'بالاتنه/پایین‌تنه'))

    expect(list[0].split).toBe('بالاتنه/پایین‌تنه')
    expect(list[1].split).toBe('بالاتنه/پایین‌تنه')
    expect(list[1].workoutDays).toHaveLength(1)

    const [, toastOpts] = scope.toast.mock.calls[0]
    expect(toastOpts?.action).toBe('بازگشت')
    act(() => toastOpts.onAction())
    expect(list[1].split).toBe('خالی')
    expect(list[1].workoutDays).toHaveLength(0)
  })
})
