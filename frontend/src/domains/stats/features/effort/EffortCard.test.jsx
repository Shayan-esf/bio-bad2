// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import { todayISO } from '@shared/lib/i18n/format.js'
import EffortCard from './EffortCard.jsx'

it('shows each intensity as a share of all rated sets, including the largest group', () => {
  const sets = [0, 0, 0, 2, 4].map(rir => ({ rir, done: true, w: 60, r: 8 }))
  const S = { workouts: [{ d: todayISO(), start: Date.now(), entries: [{ id: 'press', sets }] }] }
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(<EffortCard S={S} />)
  const bars = Array.from(host.querySelectorAll('[role="meter"]'))
  expect(bars.map(bar => Number(bar.getAttribute('aria-valuenow')))).toEqual([60, 0, 20, 0, 20])
  expect(bars[0].firstElementChild.style.width).toBe('60%')
})
