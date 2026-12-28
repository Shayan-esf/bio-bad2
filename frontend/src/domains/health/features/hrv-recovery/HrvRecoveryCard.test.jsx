// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import HrvRecoveryCard from './HrvRecoveryCard.jsx'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('HrvRecoveryCard', () => {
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

  it('renders RMSSD value, baseline, readiness score and CNS state', () => {
    act(() => {
      root.render(
        <HrvRecoveryCard
          hrvMs={70}
          baselineMs={60}
          readinessScore={88}
          status="optimal"
        />
      )
    })

    const text = host.textContent
    expect(text).toContain('۷۰') // RMSSD
    expect(text).toContain('۶۰') // baseline
    expect(text).toContain('+۱۰') // diff
    expect(text).toContain('ریکاوری عالی')
    expect(text).toContain('۸۸٪') // 3D SVG embedded score
  })

  it('triggers onClick handler on details button and container click', () => {
    const onClick = vi.fn()
    act(() => {
      root.render(<HrvRecoveryCard hrvMs={64} onClick={onClick} />)
    })

    const btn = host.querySelector('button[aria-label="مشاهده جزئیات ریکاوری عصبی"]')
    expect(btn).not.toBeNull()
    act(() => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(1)

    const card = host.querySelector('.card.purple')
    act(() => {
      card.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it('renders clean empty state with dashes when hasData is false', () => {
    act(() => {
      root.render(<HrvRecoveryCard hrvMs={null} hasData={false} />)
    })
    const text = host.textContent
    expect(text).toContain('--')
    expect(text).toContain('داده‌ای نیست')
    expect(host.querySelector('header p')).toBeNull()
  })
})
