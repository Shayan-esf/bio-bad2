// @vitest-environment happy-dom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { expect, it, vi } from 'vitest'
import { EquipmentProfileSheet } from './equipment.jsx'

const update = vi.fn()
vi.mock('@store/core/useStore.js', () => ({ useStore: Object.assign(select => select({ update }), { getState: () => ({ update }) }) }))
vi.mock('@store/ui/useUI.js', () => ({ useUI: { getState: () => ({}) } }))
vi.mock('@domains/exercises/lib/equipment.js', () => ({
  ALL_EQUIPMENT: ['dumbbell', 'cable', 'bench'],
  ACC_V: 1,
  newProfile: name => ({ id: 'new', name }),
  profileEquipment: profile => profile.equipment,
  equipmentIcon: () => 'dumbbell',
}))
vi.mock('@shared/lib/i18n/i18n.js', () => ({ t: value => value, baseLang: () => 'en', getLang: () => 'en' }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true

it('groups equipment, preserves selection through search, and saves the selected items', () => {
  const host = document.createElement('div')
  const root = createRoot(host)
  const close = vi.fn()
  const profile = { id: 'home', name: 'Home', equipment: ['dumbbell'] }
  try {
    act(() => root.render(<EquipmentProfileSheet profile={profile} close={close} />))
    expect(host.textContent).toContain('Barbells & Free Weights')
    expect(host.textContent).toContain('Machines & Cable')
    const search = host.querySelector('input[aria-label="Search…"]')
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(search, 'cable')
      search.dispatchEvent(new Event('input', { bubbles: true }))
    })
    const cable = [...host.querySelectorAll('button')].find(button => button.textContent.includes('cable'))
    act(() => cable.click())
    expect(cable.getAttribute('aria-pressed')).toBe('true')
    act(() => [...host.querySelectorAll('button')].find(button => button.textContent === 'Save').click())
    const state = { equipProfiles: [{ ...profile }] }
    update.mock.calls.at(-1)[0](state)
    expect(state.equipProfiles[0].equipment).toEqual(['dumbbell', 'cable'])
    expect(close).toHaveBeenCalled()
  } finally {
    act(() => root.unmount())
    update.mockClear()
  }
})
