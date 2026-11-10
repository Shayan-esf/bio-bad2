// @vitest-environment happy-dom
// The coach catalogue lives in each coach's synced state, not in db.exercises. The admin tab
// reads it from GET /api/admin/exercises and must offer it as its own source segment, with the
// coach's name on the card and no edit action (the record belongs to the coach's document).
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminExercisesTab from '../../../views/admin/tabs/AdminExercisesTab.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const mocks = vi.hoisted(() => ({ answers: {} }))
vi.mock('../../../shared/api/api.js', () => ({
  api: path => {
    const key = path.split('?')[0]
    return key in mocks.answers ? Promise.resolve(mocks.answers[key]) : Promise.reject(new Error('not found'))
  }
}))
vi.mock('../../../store/core/useStore.js', () => {
  const user = { id: 'adm', name: 'Admin', admin: true }
  const S = {}
  const snap = () => ({ user, S })
  const useStore = selector => selector ? selector(snap()) : snap()
  useStore.getState = snap
  return { useStore }
})
vi.mock('../../../store/ui/useUI.js', () => {
  const toast = vi.fn()
  const openSheet = vi.fn()
  const snap = () => ({ toast, openSheet })
  const useUI = selector => selector ? selector(snap()) : snap()
  useUI.getState = snap
  return { useUI }
})
vi.mock('../../../app/sheets.jsx', () => ({ confirmSheet: vi.fn(), exerciseDetailSheet: vi.fn() }))

const mounted = []
function render(el) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const root = createRoot(host)
  mounted.push(root)
  act(() => root.render(el))
  return host
}
const settle = () => act(() => new Promise(r => setTimeout(r, 0)))
const buttonWith = (page, text) => [...page.querySelectorAll('button')].find(b => b.textContent.includes(text))

const coachExercise = {
  id: 'cex_1',
  n: 'Coach Curl',
  nameFa: 'جلو بازو مربی',
  bp: 'upper arms',
  eq: 'dumbbell',
  tg: 'biceps',
  instructions: ['آرنج ثابت'],
  source: 'coach',
  isCoachBank: true,
  coachId: 'c_1',
  coachUid: 'u1',
  coachName: 'علی رضایی',
}

beforeEach(() => {
  document.body.innerHTML = ''
  mocks.answers = {
    '/api/admin/exercises': {
      exercises: [],
      totalCount: 0,
      coachExercises: [coachExercise],
      coachCatalog: [{ uid: 'u1', coachId: 'c_1', name: 'علی رضایی', count: 1 }],
    },
  }
})
afterEach(() => { act(() => { mounted.splice(0).forEach(root => root.unmount()) }) })

describe('Admin exercises — coach catalogue', () => {
  it('lists coach-created movements behind their own source segment', async () => {
    const page = render(<AdminExercisesTab />)
    await settle()

    const segment = buttonWith(page, 'اختصاصی مربی‌ها')
    expect(segment).toBeTruthy()
    expect(segment.textContent).toContain('۱')

    act(() => segment.click())
    expect(page.textContent).toContain('جلو بازو مربی')
    expect(page.textContent).toContain('علی رضایی')
    // Read-only: the card offers a copy into the central library, never an edit of the coach's record.
    expect(buttonWith(page, 'کپی به کتابخانه')).toBeTruthy()
    expect(buttonWith(page, 'ویرایش')).toBeFalsy()
  })
})
