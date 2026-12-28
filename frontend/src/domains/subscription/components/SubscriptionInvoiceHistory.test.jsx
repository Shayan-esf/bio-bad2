// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import SubscriptionInvoiceHistory from './SubscriptionInvoiceHistory.jsx'

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u

function render(invoices) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() => {
    root.render(<SubscriptionInvoiceHistory isFa={true} invoices={invoices} />)
  })
  return { container, root }
}

describe('SubscriptionInvoiceHistory', () => {
  let mounted

  beforeEach(async () => {
    await setLang('fa')
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    mounted = null
  })

  afterEach(async () => {
    if (mounted) {
      act(() => mounted.root.unmount())
      mounted.container.remove()
      mounted = null
    }
    await setLang('en')
  })

  it('shows only the empty state when nothing was ever paid', () => {
    mounted = render([])

    expect(mounted.container.textContent).toContain('هنوز صورت‌حسابی ثبت نشده است')
    expect(mounted.container.querySelectorAll('button')).toHaveLength(0)
  })

  it('lists an invoice with its amount and paid state', () => {
    mounted = render([
      {
        id: 'inv_1',
        title: 'فعال‌سازی با کد گیفت کارت (VIP100)',
        date: 'هم‌اکنون',
        amount: 0,
        status: 'paid',
        refId: 'VIP100',
      },
    ])

    const text = mounted.container.textContent
    expect(text).toContain('فعال‌سازی با کد گیفت کارت (VIP100)')
    expect(text).toContain('رایگان')
    expect(text).toContain('پرداخت‌شده')
    expect(mounted.container.querySelectorAll('li')).toHaveLength(1)
  })

  it('labels a receipt waiting for admin review', () => {
    mounted = render([
      { id: 'inv_2', title: 'واریز کارت‌به‌کارت', date: 'دیروز', amount: 290000, status: 'pending' },
    ])

    expect(mounted.container.textContent).toContain('در انتظار تایید')
  })

  it('carries no emoji', () => {
    mounted = render([
      { id: 'inv_3', title: 'تمدید پلاس', date: 'امروز', amount: 99000, status: 'failed' },
    ])

    expect(mounted.container.textContent).not.toMatch(EMOJI)
  })
})
