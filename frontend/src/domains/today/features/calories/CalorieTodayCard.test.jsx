// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import CalorieTodayCard from './CalorieTodayCard.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root

function renderDay(kcal, lang = 'fa') {
  _setLangState(lang, null, null, null)
  const host = document.createElement('div')
  root = createRoot(host)
  const calories = {
    goals: { targetKcal: 2644, proteinGrams: 175, fatGrams: 30 },
    days: { today: { lunch: kcal ? [{ kcal, protein: 65, fat: 40 }] : [] } },
  }
  act(() => root.render(
    <MemoryRouter>
      <CalorieTodayCard todayISO="today" S={{ calories }} />
    </MemoryRouter>
  ))
  return host
}

afterEach(() => act(() => root.unmount()))

it('shows remaining amounts and excess without a mode switch', () => {
  const host = renderDay(600)
  const reading = host.querySelector('.calorie-reading')
  const protein = host.querySelector('[data-macro="protein"]')
  expect(reading.textContent).toContain('۲٬۰۴۴')
  expect(reading.textContent).toContain('۷۷٪')
  expect(protein.querySelector('[role="meter"]').getAttribute('aria-valuenow')).toBe('110')
  expect(host.querySelector('[data-macro="fat"] [role="meter"]').getAttribute('aria-valuenow')).toBe('0')
  expect(protein.querySelector('.calorie-amount').textContent).toBe('۱۱۰')
  expect(protein.textContent).not.toContain('گرم')
  expect(host.querySelector('[data-macro="fat"] .calorie-amount').textContent).toBe('۱۰')
  expect(host.querySelector('[data-macro="fat"] .calorie-macro-label').textContent).toContain('مازاد')
  expect(host.querySelector('.calorie-modes, button[aria-pressed]')).toBeNull()
})

it.each([[0, 'Daily goal'], [2644, 'Goal reached'], [2700, 'over']])('handles %i kcal', (kcal, label) => {
  const host = renderDay(kcal, 'en')
  expect(host.querySelector('.calorie-reading').textContent).toContain(label)
  if (kcal === 2644) expect(host.querySelector('.calorie-reading strong').textContent).toBe('0')
  expect(host.querySelector('.calorie-cta').textContent).toContain(kcal ? 'Log food' : 'Log first meal')
})
