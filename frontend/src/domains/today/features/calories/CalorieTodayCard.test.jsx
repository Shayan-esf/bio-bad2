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

it('shows consumed macros and their goals without a mode switch', () => {
  const host = renderDay(600)
  const reading = host.querySelector('.calorie-reading')
  const protein = host.querySelector('[data-macro="protein"]')
  expect(reading.textContent).toContain('۶۰۰')
  expect(reading.textContent).toContain('کیلوکالری مصرف‌شده از ۲٬۶۴۴')
  expect(host.querySelector('.calorie-summary')).toBeNull()
  expect(protein.querySelector('[role="meter"]').getAttribute('aria-valuenow')).toBe('65')
  expect(host.querySelector('[data-macro="fat"] [role="meter"]').getAttribute('aria-valuenow')).toBe('30')
  expect(protein.querySelector('.calorie-amount').textContent).toBe('۶۵')
  expect(host.querySelector('[data-macro="fat"] .calorie-amount').textContent).toBe('۴۰')
  expect(host.querySelector('[data-macro="fat"] [role="meter"]').getAttribute('aria-valuetext')).toContain('۴۰')
  expect(host.querySelector('.calorie-modes, button[aria-pressed]')).toBeNull()
})

it.each([[0, '0% of goal'], [2644, 'Goal reached'], [2700, '102% of goal']])('handles %i kcal', (kcal, label) => {
  const host = renderDay(kcal, 'en')
  expect(host.querySelector('.calorie-reading').textContent).toContain(label)
  if (kcal === 2644) expect(host.querySelector('.calorie-reading strong').textContent).toBe('2,644')
  expect(host.querySelector('.calorie-cta').textContent).toContain(kcal ? 'Log food' : 'Log first meal')
})


it('includes enabled synced nutrition and the training-day target, respecting exclusions', () => {
  _setLangState('en', null, null, null)
  const host = document.createElement('div')
  root = createRoot(host)
  const date = '2026-12-05'
  const S = {
    calories: {
      goals: { targetKcal: 2000, proteinGrams: 100, carbsGrams: 200, fatGrams: 60, trainingDayCycling: true, trainingDayBonusKcal: 200 },
      days: { [date]: { lunch: [{ kcal: 500, protein: 30, carbs: 40, fat: 10 }] } },
      excludedSyncedByDate: { [date]: ['caff_2026-12-05_c2'] },
    },
    caffeine: { logs: { [date]: { entries: [
      { id: 'c1', drinkId: 'latte' }, { id: 'c2', drinkId: 'energy' },
    ] } } },
    hydration: { [date]: { supplements: ['bcaa_eaa'] } },
    workouts: [{ d: date }],
  }
  act(() => root.render(<MemoryRouter><CalorieTodayCard S={S} todayISO={date} /></MemoryRouter>))
  expect(host.querySelector('.calorie-reading strong').textContent).toBe('645')
  expect(host.querySelector('[data-macro="protein"] .calorie-amount').textContent).toBe('42')
  expect(host.querySelector('[data-macro="carbs"] .calorie-amount').textContent).toBe('50')
  S.calories.syncPrefs = { caffeine: false, hydration: false }
  act(() => root.render(<MemoryRouter><CalorieTodayCard S={S} todayISO={date} /></MemoryRouter>))
  expect(host.querySelector('.calorie-reading strong').textContent).toBe('500')
})
