// @vitest-environment happy-dom
// The substituted-day summary used to repeat the same secondary action twice (once beside the
// primary button and once inside a callout) and explain the substitution in a long sentence.
// One badge now carries the moved date, so the card keeps both actions exactly once.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'

vi.mock('../../../app/sheets.jsx', () => ({
  workoutDetailSheet: vi.fn(),
  dayOverrideSheet: vi.fn(),
  logPastWorkoutSheet: vi.fn(),
}))

import SelectedDaySummary from '../../../domains/today/features/week-strip/SelectedDaySummary.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root
beforeAll(async () => {
  await setLang('fa')
})
afterAll(async () => {
  await setLang('en')
})
beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const render = props => {
  act(() => {
    root.render(
      <SelectedDaySummary
        isFa
        selectedDateLabel="شنبه ۹ آبان"
        selectedSubstituted={{
          isSubstituted: true,
          routineName: 'Push',
          substitutedDateLabel: 'دو ۱۱ آبان',
          workout: { d: '2026-10-31' },
        }}
        isSelectedDone={true}
        isSelectedFrozen={false}
        selectedIso="2026-11-07"
        today="2026-11-07"
        hasSelectedRoutine={true}
        isSelectedOverride={false}
        hasCompletedWorkout={false}
        selectedWorkouts={[]}
        selectedRoutines={[{ id: 'r1', name: 'Push' }]}
        nav={vi.fn()}
        S={{ routines: [{ id: 'r1', name: 'Push', ex: [] }], week: {}, dayPlan: {} }}
        {...props}
      />
    )
  })
  return host.textContent
}

describe('SelectedDaySummary — substituted day', () => {
  it('shows the moved date in the badge and keeps each action only once', () => {
    const text = render()
    expect(text).toContain('قبلاً انجام شده · دو ۱۱ آبان')
    expect(text).toContain('فشاری')
    expect(text.match(/قبلاً تکمیل شده/g)).toHaveLength(1)
    expect(text).toContain('مشاهده تمرین')
    expect(text).not.toContain('پیشنهاد می‌کنم استراحت')
  })

  it('keeps the date and status pills on one line instead of letting them wrap into a blob', () => {
    render()
    const spans = [...host.querySelectorAll('span')]
    const date = spans.find(el => el.textContent.trim() === 'شنبه ۹ آبان')
    const badge = spans.find(el => el.textContent.includes('قبلاً انجام شده'))
    expect(date.className).toContain('whitespace-nowrap')
    expect(badge.className).toContain('whitespace-nowrap')
  })
})