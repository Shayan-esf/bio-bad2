// @vitest-environment happy-dom
// The hero card used to keep showing the "already done on another day / choose another workout"
// panel even after every session the week's plan asked for was complete. A completed week now
// gets its own state with no call to action.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'

vi.mock('../../../app/sheets.jsx', () => ({
  workoutDetailSheet: vi.fn(),
  dayOverrideSheet: vi.fn(),
  exerciseDetailSheet: vi.fn(),
}))

import TodayWorkoutHeroCard from '../../../domains/today/features/workout-hero/TodayWorkoutHeroCard.jsx'

let host, root
beforeAll(async () => {
  await setLang('fa')
})
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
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
      <TodayWorkoutHeroCard
        S={{ unit: 'kg', workouts: [], routines: [], week: {}, dayPlan: {} }}
        nav={vi.fn()}
        todayRoutines={[{ id: 'r1', name: 'روز سوم: سرشانه', ex: [] }]}
        routine={{ id: 'r1', name: 'روز سوم: سرشانه', ex: [] }}
        todayName="روز سوم: سرشانه"
        doneToday={null}
        onToday={vi.fn()}
        {...props}
      />
    )
  })
  return host.textContent
}

describe('TodayWorkoutHeroCard — completed week', () => {
  it('replaces the substitution / planned state with an all-done message and no CTA', () => {
    const text = render({ weekComplete: true })
    expect(text).toContain('همه جلسات این هفته انجام شد')
    expect(text).toContain('همه جلسات این هفته را انجام دادی')
    expect(text).toContain('دیگه تمرین بیشتری لازم نیست')
    expect(text).not.toContain('شروع تمرین')
    expect(text).not.toContain('انتخاب تمرین دیگر')
    expect(text).not.toContain('جلسه قبلاً در روز دیگر انجام شده')
  })

  it('keeps today\'s summary reachable when the last session closed the week', () => {
    const text = render({
      weekComplete: true,
      doneToday: { id: 'w1', d: '2026-11-07' },
      doneVol: 1200,
      doneSetsCount: 12,
      doneDuration: '۴۵د',
    })
    expect(text).toContain('همه جلسات این هفته را انجام دادی')
    expect(text).toContain('مشاهده خلاصه تمرین')
    expect(text).not.toContain('انتخاب تمرین دیگر')
  })

  it('leaves the ordinary planned state untouched while the week is unfinished', () => {
    const text = render({ weekComplete: false })
    expect(text).toContain('شروع تمرین')
    expect(text).not.toContain('همه جلسات این هفته را انجام دادی')
  })
})