// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import MedicationDailyInsightsCard from './MedicationDailyInsightsCard.jsx'

vi.mock('@store/core/useStore.js', () => ({
  useStore: select => select({ S: { profile: {} } }),
}))
vi.mock('@store/ui/useUI.js', () => ({
  useUI: select => select({ openSheet: vi.fn(), toast: vi.fn() }),
}))
vi.mock('@domains/settings/index.js', () => ({ ProfileFieldEditSheet: () => null }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

it('keeps recent as-needed entries when the panel closes and allows removing them', () => {
  const host = document.createElement('div')
  const root = createRoot(host)
  const findButton = label => [...host.querySelectorAll('button')]
    .find(button => button.textContent.includes(label))
  const click = label => {
    const button = findButton(label)
    expect(button).toBeDefined()
    act(() => button.click())
  }

  localStorage.clear()
  try {
    act(() => root.render(
      <MedicationDailyInsightsCard medications={[{ name: 'Metformin' }]} date="2026-12-22" />,
    ))
    const disclosure = findButton('ثبت سریع داروی در صورت نیاز')
    const panel = host.querySelector(`[id="${disclosure.getAttribute('aria-controls')}"]`)
    expect(disclosure.getAttribute('aria-expanded')).toBe('false')
    expect(panel.hidden).toBe(true)
    expect(findButton('استامینوفن')).toBeUndefined()
    click('ثبت سریع داروی در صورت نیاز')
    expect(disclosure.getAttribute('aria-expanded')).toBe('true')
    expect(panel.hidden).toBe(false)
    click('استامینوفن')
    expect(findButton('حذف')).toBeDefined()
    click('ثبت سریع داروی در صورت نیاز')
    expect(findButton('حذف')).toBeUndefined()
    click('ثبت سریع داروی در صورت نیاز')
    click('حذف')
    expect(findButton('حذف')).toBeUndefined()

    click('سرگیجه')
    expect(findButton('سرگیجه').getAttribute('aria-pressed')).toBe('true')
    click('سرگیجه')
    expect(findButton('سرگیجه').getAttribute('aria-pressed')).toBe('false')
  } finally {
    act(() => root.unmount())
    localStorage.clear()
  }
})
