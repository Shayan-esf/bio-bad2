// @vitest-environment happy-dom
// The settings subscription card must show what the details page shows. A legacy demo
// subscription (plus trial, 38 days, the inv_1042 demo invoice) is cleansed to Basic by
// effectiveSubscription everywhere else; the card used to read the raw copy and advertise
// 38 days of a plan that no longer exists.
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { SettingsSubscriptionCard } from '../../../domains/settings/components/SettingsPromoCards.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let root = null
let host = null

async function render(S) {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  await act(async () => {
    root.render(<SettingsSubscriptionCard S={S} open={() => {}} lang="fa" />)
  })
  return host.textContent
}

afterEach(async () => {
  if (root) await act(async () => root.unmount())
  if (host) host.remove()
  root = null
  host = null
})

describe('SettingsSubscriptionCard', () => {
  it('shows the Basic plan for a legacy demo subscription instead of its fake trial days', async () => {
    const text = await render({
      subscription: {
        tier: 'plus',
        cycle: 'monthly',
        isTrial: true,
        daysLeft: 38,
        invoices: [{ id: 'inv_1042', title: 'demo', amount: 0, code: 'inv_1042' }],
      },
    })
    expect(text).toContain('پلن پایه')
    expect(text).not.toContain('۳۸')
    expect(text).not.toContain('هدیه')
  })

  it('keeps a real trial subscription and its remaining days', async () => {
    const text = await render({
      subscription: { tier: 'plus', cycle: 'monthly', isTrial: true, daysLeft: 9, invoices: [] },
    })
    expect(text).toContain('۹ روز باقی‌مانده')
    expect(text).toContain('هدیه')
  })
})
