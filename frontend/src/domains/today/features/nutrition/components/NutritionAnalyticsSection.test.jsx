// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'
import NutritionAnalyticsSection from './NutritionAnalyticsSection.jsx'

import { setLang } from '@shared/lib/i18n/i18n.js'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn() }))
vi.mock('@shared/lib/i18n/i18n.js', async importOriginal => {
  const actual = await importOriginal()
  return { ...actual, baseLang: () => 'fa', getLang: () => 'fa' }
})
vi.mock('@shared/lib/i18n/format.js', async importOriginal => {
  const actual = await importOriginal()
  return { ...actual, todayISO: () => '2026-12-05' }
})

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let host, root
beforeEach(async () => {
  await setLang('fa')
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  useStore.setState({ user: { id: 'u1' }, isGhost: false })
})

afterEach(async () => {
  act(() => root.unmount())
  host.remove()
  await setLang('en')
  vi.clearAllMocks()
})

it('shows real supplement adherence percentage and most-missed supplement from MedicationDailyLog history', async () => {
  api.mockResolvedValue({
    items: [
      { id: 's1', name: 'کراتین', kind: 'supplement', time: '09:00', active: true, days: [0, 1, 2, 3, 4, 5, 6] },
      { id: 's2', name: 'منیزیم', kind: 'supplement', time: '22:00', active: true, days: [0, 1, 2, 3, 4, 5, 6] },
    ],
    takenByDate: {
      '2026-12-05': [{ id: 's1', name: 'کراتین', kind: 'supplement', time: '09:00' }],
      '2026-12-04': [{ id: 's1', name: 'کراتین', kind: 'supplement', time: '09:00' }],
    },
  })

  await act(async () => {
    root.render(
      <NutritionAnalyticsSection
        nutritionState={{ logs: {} }}
        targetProtein={160}
        targetCreatine={5}
        currentIso="2026-12-05"
      />
    )
  })

  expect(api).toHaveBeenCalledWith(expect.stringContaining('/api/medications/intake?from='), { timeout: 8000 })
  const supplementCard = host.querySelector('section[aria-label="پایبندی مکمل‌ها"]')
  expect(supplementCard).not.toBeNull()
  expect(supplementCard.textContent).toContain('درصد پایبندی')
  expect(supplementCard.textContent).toContain('بیشترین فراموشی')
  expect(supplementCard.textContent).toContain('منیزیم')
  expect(supplementCard.textContent).toContain('وعدهٔ شب')
})
