// @vitest-environment happy-dom
import { act } from 'react'
import { expect, it, vi } from 'vitest'
import { DEF, useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { doFinishWorkout } from '../../domains/workout/sheets/finish/finish-flow.jsx'
import { EXDB } from '../../domains/exercises/lib/exercises-data.js'

it('records a fully completed challenge day when the workout is saved', () => {
  const state = structuredClone(DEF)
  state.challengeRuns = [{ runId: 'run', challengeId: 'challenge', durationDays: 30, completedDays: [] }]
  state.active = {
    id: 'workout', d: '2026-12-12', start: Date.now() - 60000, name: 'Day 1',
    challenge: { runId: 'run', challengeId: 'challenge', day: 1 },
    entries: [{ id: EXDB[0].id, sets: [{ w: 0, r: 10, done: true }] }],
  }
  useStore.setState({ S: state, user: null })
  useUI.setState({ sheets: [] })
  vi.spyOn(useStore.getState(), 'autoBackupNow').mockImplementation(() => {})
  act(() => doFinishWorkout())
  expect(useStore.getState().S.challengeRuns[0].completedDays).toEqual([1])
  expect(useStore.getState().S.workouts[0].challenge.day).toBe(1)
  vi.restoreAllMocks()
})

it('records a saved challenge day even when some sets were skipped', () => {
  const state = structuredClone(DEF)
  state.challengeRuns = [{ runId: 'run', challengeId: 'challenge', durationDays: 30, completedDays: [] }]
  state.active = {
    id: 'workout', d: '2026-12-12', start: Date.now() - 60000,
    challenge: { runId: 'run', challengeId: 'challenge', day: 1 },
    entries: [{ id: EXDB[0].id, sets: [{ w: 0, r: 10, done: true }, { w: 0, r: 10, done: false }] }],
  }
  useStore.setState({ S: state, user: null })
  useUI.setState({ sheets: [] })
  vi.spyOn(useStore.getState(), 'autoBackupNow').mockImplementation(() => {})
  act(() => doFinishWorkout())
  expect(useStore.getState().S.challengeRuns[0].completedDays).toEqual([1])
  vi.restoreAllMocks()
})
