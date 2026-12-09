// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import WorkoutLocationPicker from './WorkoutLocationPicker.jsx'
import {
  applyWorkoutLocationEquipment,
  equipmentPriorityForLocation,
} from '@domains/exercises/lib/equipment.js'

describe('WorkoutLocationPicker & location equipment presets', () => {
  let container
  let root

  beforeEach(() => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders locations with live exercise counts and updates location + equipment on click', () => {
    const onLocationChange = vi.fn()
    const onEquipmentChange = vi.fn()
    act(() => {
      root.render(
        <WorkoutLocationPicker
          location="commercial_gym"
          onLocationChange={onLocationChange}
          onEquipmentChange={onEquipmentChange}
        />
      )
    })

    expect(container.textContent).toContain('باشگاه بزرگ و مجهز')
    expect(container.textContent).toContain('منزل با تجهیزات سبک')
    expect(container.textContent).toContain('حرکت قابل اجرا با تجهیزات شما')

    const homeBtn = Array.from(container.querySelectorAll('button')).find(b =>
      b.textContent.includes('منزل با تجهیزات سبک')
    )
    act(() => {
      homeBtn.click()
    })

    expect(onLocationChange).toHaveBeenCalledWith('home')
    expect(onEquipmentChange).toHaveBeenCalled()
    const eqArg = onEquipmentChange.mock.calls[0][0]
    expect(eqArg).toContain('body weight')
    expect(eqArg).toContain('band')
  })

  it('applyWorkoutLocationEquipment enables equipFilterOn and sets gym priority', () => {
    const state = { equipFilterOn: false, equipProfiles: [], activeEquipId: null }
    applyWorkoutLocationEquipment(state, 'commercial_gym')
    expect(state.equipFilterOn).toBe(true)
    expect(state.equipProfiles.length).toBe(1)
    expect(state.activeEquipId).toBe(state.equipProfiles[0].id)

    const gymPriority = equipmentPriorityForLocation('commercial_gym')
    expect(gymPriority[0]).toBe('leverage machine')
    expect(gymPriority[1]).toBe('cable')
  })
})
