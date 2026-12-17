// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { expect, it } from 'vitest'
import NutritionAnalyticsCareCard from './NutritionAnalyticsCareCard.jsx'

function renderWeek(days) {
  const host = document.createElement('div')
  host.innerHTML = renderToStaticMarkup(
    <MemoryRouter>
      <NutritionAnalyticsCareCard S={{ calories: { days } }} today="2026-01-03" isFa={false} />
    </MemoryRouter>
  )
  return host
}

it('uses the last seven calendar days including today and averages only logged intake', () => {
  const host = renderWeek({
    '2025-12-27': { lunch: [{ kcal: 900 }] },
    '2025-12-28': { lunch: [{ kcal: 1200 }] },
    '2026-01-01': { lunch: [{ kcal: 800, consumed: false }] },
    '2026-01-03': { lunch: [{ kcal: 1600 }] },
    '2026-01-04': { lunch: [{ kcal: 2500 }] },
  })
  const bars = host.querySelectorAll('.care-bar')
  expect(bars).toHaveLength(7)
  expect(bars[0].title).toContain('2025-12-28')
  expect(bars[6].title).toContain('2026-01-03')
  expect(host.querySelector('.care-week-summary strong').textContent).toBe('1400')
})

it('does not report a zero average when the week is empty', () => {
  const host = renderWeek({})
  expect(host.textContent).toContain('No meals logged')
  expect(host.querySelector('.care-week-summary strong')).toBeNull()
  expect(host.querySelector('a').getAttribute('href')).toBe('/nutrition-analytics')
})

