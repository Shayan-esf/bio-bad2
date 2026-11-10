// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CoachCustomExercisesTab from './CoachCustomExercisesTab.jsx'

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

const sampleExercises = [
  {
    id: 'cbank_ex_1',
    title: 'پرس بالا سینه دمبل دست مربی',
    payload: {
      id: 'cex_1',
      name: 'پرس بالا سینه دمبل دست مربی',
      nameEn: 'Incline Dumbbell Press (Coach)',
      bp: 'chest',
      tg: 'upper chest',
      eq: 'dumbbell',
      gifUrl: 'https://example.com/coach-press.gif',
      cues: { fa: ['کتف‌ها قفل به نیمکت', 'آرنج‌ها در زاویه ۴۵ درجه'] },
      mistakes: { fa: ['قوس بیش از حد کمر'] },
      tempo: '3-0-1-0',
      desc: 'اجرای کنترل‌شده با مکث در بخش پایین',
    },
  },
]

describe('CoachCustomExercisesTab', () => {
  it('renders custom exercise cards with cues and mistakes badges', () => {
    act(() => {
      root.render(
        <CoachCustomExercisesTab
          coachExercises={sampleExercises}
          onCreateCustom={vi.fn()}
          onEditExercise={vi.fn()}
          onDeleteExercise={vi.fn()}
          onPreviewExercise={vi.fn()}
          onAssignToTrainee={vi.fn()}
        />
      )
    })

    expect(host.textContent).toContain('پرس بالا سینه دمبل دست مربی')
    expect(host.textContent).toContain('Incline Dumbbell Press (Coach)')
    expect(host.textContent).toContain('نکته فرم')
    expect(host.textContent).toContain('نباید')
    expect(host.textContent).toContain('اختصاصی مربی')
  })

  it('renders empty state when no exercises exist', () => {
    const onCreate = vi.fn()
    act(() => {
      root.render(
        <CoachCustomExercisesTab
          coachExercises={[]}
          onCreateCustom={onCreate}
          onEditExercise={vi.fn()}
          onDeleteExercise={vi.fn()}
          onPreviewExercise={vi.fn()}
          onAssignToTrainee={vi.fn()}
        />
      )
    })

    expect(host.textContent).toContain('هنوز حرکت اختصاصی ثبت نکرده‌اید')
    const addBtn = [...host.querySelectorAll('button')].find(b =>
      b.textContent.includes('ثبت اولین حرکت و گیف اختصاصی')
    )
    expect(addBtn).toBeDefined()
    act(() => addBtn.click())
    expect(onCreate).toHaveBeenCalled()
  })
})
