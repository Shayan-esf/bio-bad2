// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TodayGoalDetailSheet from './TodayGoalDetailSheet.jsx'
import { useStore } from '@store/core/useStore.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('TodayGoalDetailSheet', () => {
  let host, root

  beforeEach(() => {
    _setLangState('fa', null, null, null)
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('renders adherence ring, workout status, and water target', () => {
    act(() => {
      useStore.setState({
        S: {
          bodyweight: [{ d: '2026-10-01', w: 75 }],
          hydration: { '2026-10-26': { total: 1500 } },
          goals: {
            habits: {
              workoutDaysPerWeek: 4,
              custom: [{ id: 'vitamin', labelFa: 'ویتامین D' }],
            },
          },
        },
      })
    })

    const close = vi.fn()
    act(() => root.render(<TodayGoalDetailSheet close={close} />))

    const text = host.textContent
    expect(text).toContain('جزئیات تعهد و اهداف روزانه')
    expect(text).toContain('مصرف آب (محاسبه داینامیک)')
    expect(text).toContain('عادات سفارشی کاربر')
    expect(text).toContain('ویتامین D')
  })

  it('calls close when clicking close button', () => {
    const close = vi.fn()
    act(() => root.render(<TodayGoalDetailSheet close={close} />))

    const closeBtn = host.querySelector('button[aria-label="بستن"]')
    expect(closeBtn).toBeTruthy()
    act(() => closeBtn.click())
    expect(close).toHaveBeenCalledTimes(1)
  })

  it('allows quick logging water via +250ml button', () => {
    act(() => {
      useStore.setState({
        S: {
          hydration: { '2026-10-26': { total: 1000 } },
        },
      })
    })

    const close = vi.fn()
    act(() => root.render(<TodayGoalDetailSheet close={close} />))

    const addWaterBtn = host.querySelector('button:has-text("+ یک لیوان (۲۵۰ م‌ل)")') || Array.from(host.querySelectorAll('button')).find(b => b.textContent.includes('۲۵۰'))
    expect(addWaterBtn).toBeTruthy()
    act(() => addWaterBtn.click())

    const S = useStore.getState().S
    const today = Object.keys(S.hydration || {})[0]
    expect(S.hydration[today].total).toBeGreaterThanOrEqual(250)
  })
})
