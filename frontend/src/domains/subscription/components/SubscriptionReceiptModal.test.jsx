// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SubscriptionReceiptModal from './SubscriptionReceiptModal.jsx'
import { getLang, setLang } from '@shared/lib/i18n/i18n.js'

describe('SubscriptionReceiptModal', () => {
  let container
  let root
  let prevLang

  beforeEach(async () => {
    prevLang = getLang()
    await setLang('fa')
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    await setLang(prevLang)
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('renders bank details and plan selection when open', () => {
    act(() => {
      root.render(
        <SubscriptionReceiptModal
          isOpen={true}
          isFa={true}
          onClose={() => {}}
          initialTier="plus"
          initialCycle="monthly"
        />
      )
    })

    expect(container.textContent).toContain('واریز کارت‌به‌کارت')
    expect(container.textContent).toContain('بانک اقتصاد نوین')
    expect(container.textContent).toContain('شماره کارت')
    expect(container.textContent).toContain('۶۲۷۴')
    expect(container.textContent).toContain('شایان اصفهانی‌زاده')
    // No IBAN any more: the card number is the only thing the payer has to copy.
    expect(container.textContent).not.toContain('شبا')
    expect(container.querySelector('img[src="/enbank_mark.webp"]')).not.toBeNull()
  })

  it('shows instant activation button when a 100% gift card code is entered', () => {
    act(() => {
      root.render(
        <SubscriptionReceiptModal
          isOpen={true}
          isFa={true}
          onClose={() => {}}
          initialTier="plus"
          initialCycle="monthly"
        />
      )
    })

    const couponInput = container.querySelector('input[type="text"]')
    expect(couponInput).toBeDefined()

    act(() => {
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        'value'
      ).set
      nativeInputValueSetter.call(couponInput, 'VIP100')
      couponInput.dispatchEvent(new Event('input', { bubbles: true }))
    })

    const applyBtn = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes('اعمال'))
    expect(applyBtn).toBeDefined()
    act(() => {
      applyBtn.click()
    })

    expect(container.textContent).toContain('کد گیفت کارت ۱۰۰٪')
    expect(container.textContent).toContain('فعال‌سازی آنی اشتراک')
  })

  it('copies the card number with Latin digits for a banking app', () => {
    const writeText = vi.fn()
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })

    act(() => {
      root.render(
        <SubscriptionReceiptModal
          isOpen={true}
          isFa={true}
          onClose={() => {}}
          initialTier="plus"
          initialCycle="monthly"
        />
      )
    })

    const copyBtn = container.querySelector('button[aria-label="کپی شماره کارت"]')
    expect(copyBtn).not.toBeNull()
    act(() => copyBtn.click())

    expect(writeText).toHaveBeenCalledWith('6274121771871381')
  })
})
