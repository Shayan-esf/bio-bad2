// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import SubscriptionInvoicesEmptyState from './SubscriptionInvoicesEmptyState.jsx'

describe('SubscriptionInvoicesEmptyState', () => {
  let container
  let root

  beforeEach(async () => {
    await setLang('fa')
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    act(() => {
      root.unmount()
    })
    container.remove()
    await setLang('en')
  })

  it('renders the Persian empty state text', () => {
    act(() => {
      root.render(<SubscriptionInvoicesEmptyState isFa={true} />)
    })

    expect(container.textContent).toContain('هنوز صورت‌حسابی ثبت نشده است')
    expect(container.textContent).toContain('کد گیفت کارت')
  })

  it('offers no action buttons: history holds history only', () => {
    act(() => {
      root.render(<SubscriptionInvoicesEmptyState isFa={true} />)
    })

    expect(container.querySelectorAll('button')).toHaveLength(0)
    expect(container.textContent).not.toContain('ارسال فیش')
  })

  it('renders the English empty state text', () => {
    act(() => {
      root.render(<SubscriptionInvoicesEmptyState isFa={false} />)
    })

    expect(container.textContent).toContain('No invoices yet')
    expect(container.querySelectorAll('button')).toHaveLength(0)
  })
})
