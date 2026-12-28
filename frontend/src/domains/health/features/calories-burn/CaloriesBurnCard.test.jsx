// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import CaloriesBurnCard from './CaloriesBurnCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('CaloriesBurnCard', () => {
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

  it('renders active calories, BMR, TDEE, and progress percentage', () => {
    act(() => {
      root.render(
        <CaloriesBurnCard
          activeCalories={700}
          basalCalories={1800}
          goal={1000}
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('۷۰۰') // active
    expect(text).toContain('۱۸۰۰') // BMR
    expect(text).toContain('۲,۵۰۰') // TDEE (700 + 1800)
    expect(text).toContain('۷۰٪') // 70% of goal
    expect(host.querySelector('.energy-state-pill')).toBeNull()
  })

  it('triggers onClick handler on details button and container click', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<CaloriesBurnCard activeCalories={600} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات مصرف انرژی"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.orange')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<CaloriesBurnCard activeCalories={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('داده‌ای نیست')
    expect(host.querySelector('header p')).toBeNull()
  })
})
