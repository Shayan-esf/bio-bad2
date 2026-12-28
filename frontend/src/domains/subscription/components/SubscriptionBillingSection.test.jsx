// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import SubscriptionBillingSection from './SubscriptionBillingSection.jsx'

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}]/u

function render(props = {}) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  act(() => {
    root.render(<SubscriptionBillingSection isFa={true} {...props} />)
  })
  return { container, root }
}

describe('SubscriptionBillingSection', () => {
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

  it('calls the discount option a gift card, never a discount code', () => {
    mounted = render()
    const text = mounted.container.textContent

    expect(text).toContain('کد گیفت کارت')
    expect(text).not.toContain('کد تخفیف')
    expect(text).not.toContain('کد هدیه')
  })

  it('carries no emoji', () => {
    mounted = render()
    expect(mounted.container.textContent).not.toMatch(EMOJI)
  })

  it('opens the bank receipt and gift card dialogs from their tiles', () => {
    const onOpenReceipt = vi.fn()
    const onOpenGiftCard = vi.fn()
    mounted = render({ onOpenReceipt, onOpenGiftCard })

    const [receiptTile, giftTile] = mounted.container.querySelectorAll('button')
    act(() => receiptTile.click())
    act(() => giftTile.click())

    expect(onOpenReceipt).toHaveBeenCalledTimes(1)
    expect(onOpenGiftCard).toHaveBeenCalledTimes(1)
  })

  it('turns the renewal reminder on and off', () => {
    const onToggleReminder = vi.fn()
    mounted = render({ reminderOn: false, onToggleReminder })

    act(() => mounted.container.querySelector('[role="switch"]').click())

    expect(onToggleReminder).toHaveBeenCalledWith(true)
  })

  it('marks a pending receipt on the bank tile', () => {
    mounted = render({ pendingReceipt: true })
    expect(mounted.container.textContent).toContain('در انتظار تایید ادمین')
  })
})
