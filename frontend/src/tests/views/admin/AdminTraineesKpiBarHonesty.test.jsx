// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import AdminTraineesKpiBar from '../../../views/admin/tabs/trainees/AdminTraineesKpiBar.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

const DASH = String.fromCharCode(0x2014)
const PERCENT = String.fromCharCode(0x066a)
const pct = n => toPersianDigits(n) + PERCENT

const render = async (root, trainees) => {
  await act(async () => {
    root.render(<AdminTraineesKpiBar trainees={trainees} />)
  })
}

describe('AdminTraineesKpiBar average adherence', () => {
  let host, root

  beforeEach(() => {
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root.unmount())
    host.remove()
  })

  it('shows an empty average instead of the old invented 92%', async () => {
    await render(root, [])
    expect(host.textContent).toContain(DASH)
    expect(host.textContent).not.toContain(pct(92))
  })

  it('treats unrecorded trainees as no data rather than as 85%', async () => {
    await render(root, [{ id: 't1', complianceRate: 80 }, { id: 't2' }, { id: 't3' }])
    expect(host.textContent).toContain(pct(80))
    expect(host.textContent).not.toContain(pct(85))
    expect(host.textContent).not.toContain(pct(82))
  })

  it('averages the recorded rates', async () => {
    await render(root, [{ id: 't1', complianceRate: 80 }, { id: 't2', complianceRate: 90 }])
    expect(host.textContent).toContain(pct(85))
    expect(host.textContent).not.toContain(DASH)
  })

  it('keeps the remaining roster counters intact', async () => {
    await render(root, [
      { id: 't1', planStatus: 'active', complianceRate: 88 },
      { id: 't2', planStatus: 'expired', hasPendingCheckin: true },
    ])
    expect(host.textContent).toContain(toPersianDigits(2))
    expect(host.textContent).toContain(pct(88))
  })
})
