// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import {
  EATING_PATTERN_QUESTIONS,
  EATING_SAFETY_QUESTIONS,
  WELLBEING_QUESTIONS,
} from '../../lib/eating-assessment/eating-assessment-model.js'
import EatingAssessmentSheet from './EatingAssessmentSheet.jsx'

const api = vi.hoisted(() => ({ profile: {}, update: vi.fn(), toast: vi.fn(), sync: vi.fn() }))
vi.mock('@store/core/useStore.js', () => ({ useStore: select => select(api) }))
vi.mock('@store/ui/useUI.js', () => ({ useUI: select => select(api) }))
vi.mock('@shared/lib/profile/profile-sync.js', () => ({
  getMergedProfile: () => api.profile,
  syncProfileFields: api.sync,
}))
vi.mock('@app/lib/sound.js', () => ({ vibrate: vi.fn() }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root
beforeEach(() => {
  api.profile = {}
  api.sync.mockClear()
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

it('keeps the midpoint unanswered until selected and saves a partial draft', () => {
  const close = vi.fn()
  act(() => root.render(<EatingAssessmentSheet close={close} />))
  const save = host.querySelector('footer button')
  expect(save.disabled).toBe(true)
  expect(host.querySelector('[role=progressbar]').getAttribute('aria-valuenow')).toBe('0')

  const midpoint = host.querySelectorAll('article button')[5]
  expect(midpoint.getAttribute('aria-pressed')).toBe('false')
  act(() => midpoint.click())
  expect(midpoint.getAttribute('aria-pressed')).toBe('true')
  expect(host.querySelector('[role=progressbar]').getAttribute('aria-valuenow')).toBe('1')
  act(() => save.click())

  expect(api.sync).toHaveBeenCalledExactlyOnceWith({
    eatingAssessment: { pattern: { [EATING_PATTERN_QUESTIONS[0].id]: 5 }, safety: {}, wellbeing: {} },
  }, api.update)
  expect(close).toHaveBeenCalledOnce()
})

it('finalizes all answers from the first section, including zero scores and false safety answers', () => {
  const assessment = {
    pattern: Object.fromEntries(EATING_PATTERN_QUESTIONS.map(q => [q.id, 0])),
    safety: Object.fromEntries(EATING_SAFETY_QUESTIONS.map(q => [q.id, false])),
    wellbeing: Object.fromEntries(WELLBEING_QUESTIONS.map(q => [q.id, 0])),
  }
  api.profile = { eatingAssessment: assessment }
  const onComplete = vi.fn()
  act(() => root.render(<EatingAssessmentSheet close={vi.fn()} onComplete={onComplete} />))
  const save = host.querySelector('footer button')
  expect(save.disabled).toBe(false)
  act(() => save.click())
  expect(onComplete).toHaveBeenCalledExactlyOnceWith({ ...assessment, completedAt: expect.any(String) })
  expect(api.sync).toHaveBeenCalledOnce()
})
