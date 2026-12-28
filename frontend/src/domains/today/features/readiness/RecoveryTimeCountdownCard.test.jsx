// @vitest-environment happy-dom
// This file never ran: it imported @testing-library/react, which this repo does not depend on
// (see WorkplaceStretchCard.test.jsx for the same finding). Rendered with createRoot + act
// instead, the idiom every other component test here uses. The readiness record is keyed by
// todayISO() — calculateRecoveryTimeState() looks the sensor state up for the current day, so a
// fixed authored date would silently make the "connected" case render the "not connected" one.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import RecoveryTimeCountdownCard from './RecoveryTimeCountdownCard.jsx'
import { useStore } from '@store/core/useStore.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('RecoveryTimeCountdownCard', () => {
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

  const render = () => act(() => root.render(<RecoveryTimeCountdownCard />))

  it('renders estimated badge and connection prompt when wearable sensor is not connected', () => {
    act(() => useStore.setState({ S: { workouts: [], readiness: {} } }))
    render()

    const text = host.textContent
    expect(text).toContain('زمان تخمینی ریکاوری عضلات')
    expect(text).toContain('دادهٔ تمرینی ثبت‌شده کافی نیست')
    expect(text).toContain('اتصال داده‌های سلامت')
  })

  it('renders sensor synced state when biometrics are present', () => {
    act(() => useStore.setState({
      S: {
        workouts: [],
        readiness: {
          [todayISO()]: { hrvRmssd: 78, restingHeartRate: 52, recorded: true },
        },
      },
    }))
    render()

    expect(host.textContent).toContain('تخمینی')
    expect(host.textContent).toContain('دادهٔ تمرینی ثبت‌شده کافی نیست')
    expect(host.textContent).not.toContain('اتصال داده‌های سلامت')
  })
})
