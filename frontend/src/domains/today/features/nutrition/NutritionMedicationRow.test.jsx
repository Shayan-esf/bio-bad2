// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { expect, it, vi } from 'vitest'
import NutritionMedicationRow from './NutritionMedicationRow.jsx'

vi.mock('@store/core/useStore.js', () => ({ useStore: select => select({ user: { id: 'test' } }) }))
vi.mock('@shared/api/api.js', () => ({ api: vi.fn() }))
import { api } from '@shared/api/api.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

it('shows only scheduled medication doses and hides empty days', async () => {
  const host = document.createElement('div')
  const root = createRoot(host)
  const render = async (iso, items) => {
    api.mockResolvedValueOnce({ items, taken: [{ id: 'a' }] })
    await act(async () => {
      root.render(<MemoryRouter><NutritionMedicationRow isFa iso={iso} /></MemoryRouter>)
    })
  }
  try {
    await render('2026-12-22', [{ id: 'a' }, { id: 'b' }, { id: 'c', kind: 'supplement' }])
    expect(host.querySelector('button')?.textContent).toContain('داروها')
    expect(host.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('50')
    await render('2026-12-23', [])
    expect(host.childElementCount).toBe(0)
    await render('2026-12-24', [{ id: 'c', kind: 'supplement' }, { id: 'b', time: '09:00', days: [0] }])
    expect(host.childElementCount).toBe(0)
  } finally {
    act(() => root.unmount())
  }
})
