// @vitest-environment happy-dom
// The panel used to repeat the actions the hero already renders below it ("view completed
// workout" / "choose another workout"), so the substituted state showed each one twice.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import SubstitutedWorkoutPanel from '../../../domains/today/features/workout-hero/components/SubstitutedWorkoutPanel.jsx'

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

const render = () => {
  act(() => {
    root.render(
      <SubstitutedWorkoutPanel
        isFa
        todayName="روز اول: سینه، پشت بازو و هوازی"
        substitution={{
          routineName: 'روز اول',
          substitutedDateLabel: 'دو ۱۱ آبان',
          substitutedIso: '2026-11-03',
          workout: { id: 'w1' },
        }}
      />
    )
  })
  return host.textContent
}

describe('SubstitutedWorkoutPanel', () => {
  it('renders no buttons of its own', () => {
    render()
    expect(host.querySelectorAll('button')).toHaveLength(0)
  })

  it('keeps one short sentence instead of repeating the badge and the actions', () => {
    const text = render()
    expect(text).toContain('به‌جای امروز رفتی')
    expect(text).toContain('دو ۱۱ آبان')
    expect(text).not.toContain('این جلسه قبلاً انجام شده است')
    expect(text).not.toContain('مشاهده تمرین انجام‌شده')
    expect(text).not.toContain('انتخاب تمرین دیگر')
  })
})