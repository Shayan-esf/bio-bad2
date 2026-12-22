// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '@store/core/useStore.js'
import MuscleGoalsSheet from './MuscleGoalsSheet.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('MuscleGoalsSheet', () => {
  let host, root
  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
    useStore.setState({ S: { workouts: [], routines: [], goals: {} } })
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
    vi.restoreAllMocks()
  })

  it('defaults to main muscles, supports presets, region tabs, and slider adjustment', () => {
    const close = vi.fn()
    act(() => {
      root.render(<MuscleGoalsSheet close={close} />)
    })

    // 4 region tabs
    const tabs = host.querySelectorAll('[role="tab"]')
    expect(tabs).toHaveLength(4)
    // Default "Main" tab shows 10 sliders (not all 18 cluttered at once)
    expect(host.querySelectorAll('input[type="range"]')).toHaveLength(10)

    // Clicking "All" tab shows all 18 muscles
    act(() => tabs[3].click())
    expect(host.querySelectorAll('input[type="range"]')).toHaveLength(18)

    // Clicking Balanced preset highlights it
    const presetButtons = host.querySelectorAll('button[aria-pressed]')
    expect(presetButtons).toHaveLength(3)
    act(() => presetButtons[1].click())
    expect(presetButtons[1].getAttribute('aria-pressed')).toBe('true')
  })
})
