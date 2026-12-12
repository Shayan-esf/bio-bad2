// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import { useStore } from '@store/core/useStore.js'
import FirstPlanCard from './FirstPlanCard.jsx'

describe('first plan flow', () => {
  it('asks only training questions and uses the answers to create a plan', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    useStore.setState({ S: { profile: {}, routines: [], week: {} }, user: null })
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    await act(async () => root.render(<FirstPlanCard />))
    await act(async () => container.querySelector('button').click())
    const dialog = document.body.querySelector('dialog')
    expect(dialog.open).toBe(true)
    expect(dialog.parentElement).toBe(document.body)
    const click = async text => act(async () => [...dialog.querySelectorAll('button')].find(button => button.textContent.includes(text)).click())
    await click('افزایش قدرت')
    await click('قدرت حرکات اصلی')
    await click('۲ جلسه')
    await click('۳۰ دقیقه')
    await click('سبک')
    await click('تازه‌کار')
    await click('ساخت برنامه')
    const state = useStore.getState().S
    expect(state.routines.length).toBeGreaterThan(0)
    expect(Object.keys(state.week)).toHaveLength(2)
    expect(state.routines.every(routine => routine.ex.length <= 3)).toBe(true)
    expect(state.profile).toMatchObject({ goal: 'strength', workoutDaysPerWeek: 2, sessionDurationMinutes: 30, trainingIntensity: 'light', experienceYears: 0 })
    await act(async () => root.unmount())
    container.remove()
  })
})
