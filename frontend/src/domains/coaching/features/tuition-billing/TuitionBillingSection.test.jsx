// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import TuitionBillingSection from './TuitionBillingSection.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

function render(props) {
  act(() => {
    root.render(<TuitionBillingSection {...props} />)
  })
  return container.textContent
}

const bareTrainee = { id: 'tr_1', name: 'شاگرد تازه‌وارد' }

const fundedTrainee = {
  id: 'tr_2',
  name: 'آرش کمالی',
  billing: {
    subscriptionStatus: 'active',
    monthlyTuitionToman: 1850000,
    cycleEndDate: '۱۴۰۵/۰۸/۲۰',
    daysRemaining: 12,
    receipts: [
      {
        receiptId: 'RCP-4415',
        date: '۱۴۰۵/۰۷/۲۸',
        amountToman: 1850000,
        method: 'واریز مستقیم',
        bank: 'ملت',
        trackingCode: 'TRX-991',
        status: 'verified',
      },
      { receiptId: 'RCP-4416', amountToman: 900000, method: 'کارتخوان', status: 'pending_review' },
    ],
  },
}

const buttonByText = text =>
  Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes(text))

const typeInto = (input, value) => {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
  act(() => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

describe('TuitionBillingSection data honesty', () => {
  it('shows no invented tuition, cycle date or subscription state for a fresh trainee', () => {
    const text = render({ selectedTrainee: bareTrainee })
    expect(text).toContain('ثبت نشده')
    expect(text).toContain('رسید واریزی ثبت نشده است.')
    expect(text).not.toContain('معتبر و فعال')
    expect(text).not.toContain('۱٬۸۰۰٬۰۰۰')
    expect(text).not.toContain('۱٬۴۰۰٬۰۰۰')
    expect(text).not.toContain('۱۴۰۵/۰۲/۱۵')
    expect(text).not.toContain('RCP-8842')
    expect(text).not.toContain('RCP-7910')
  })

  it('renders the receipts that are actually stored, with honest empty cells', () => {
    const text = render({ selectedTrainee: fundedTrainee })
    expect(text).toContain('۱٬۸۵۰٬۰۰۰')
    expect(text).toContain('RCP-4415')
    expect(text).toContain('TRX-991')
    expect(text).toContain('تأیید شده')
    expect(text).toContain('در انتظار بررسی')
    expect(text).toContain('–')
    expect(text).toContain('۱۲ روز')
  })

  it('records an invoice without a tracking code as pending review on today’s date', () => {
    const received = []
    render({ selectedTrainee: bareTrainee, onIssueInvoice: invoice => received.push(invoice) })
    act(() => buttonByText('ثبت فاکتور/رسید واریز').click())
    const [amountInput, trackingInput] = Array.from(container.querySelectorAll('input'))
    typeInto(amountInput, '1850000')
    act(() => buttonByText('ثبت رسید').click())
    expect(received).toHaveLength(1)
    expect(received[0]).toMatchObject({
      amountToman: 1850000,
      trackingCode: '',
      status: 'pending_review',
    })
    expect(received[0].date).toMatch(/^۱۴[۰-۹]{2}\/[۰-۹]{2}\/[۰-۹]{2}$/)
    expect(received[0].date).not.toBe('۱۴۰۵/۰۱/۲۵')
    expect(trackingInput).toBeDefined()
  })

  it('marks an invoice with a tracking code as verified', () => {
    const received = []
    render({ selectedTrainee: fundedTrainee, onIssueInvoice: invoice => received.push(invoice) })
    act(() => buttonByText('ثبت فاکتور/رسید واریز').click())
    const [amountInput, trackingInput] = Array.from(container.querySelectorAll('input'))
    typeInto(amountInput, '700000')
    typeInto(trackingInput, 'TRX-77881')
    act(() => buttonByText('ثبت رسید').click())
    expect(received[0]).toMatchObject({ trackingCode: 'TRX-77881', status: 'verified' })
  })

  it('refuses to record a receipt without an amount', () => {
    const onIssueInvoice = vi.fn()
    render({ selectedTrainee: bareTrainee, onIssueInvoice })
    act(() => buttonByText('ثبت فاکتور/رسید واریز').click())
    const [amountInput] = Array.from(container.querySelectorAll('input'))
    typeInto(amountInput, '0')
    act(() => buttonByText('ثبت رسید').click())
    expect(onIssueInvoice).not.toHaveBeenCalled()
  })

  it('keeps the renew and reminder actions available for the coach', () => {
    const onRenewSubscription = vi.fn()
    const onOpenReminderModal = vi.fn()
    render({ selectedTrainee: bareTrainee, onRenewSubscription, onOpenReminderModal })
    act(() => buttonByText('تمدید ۳۰ روزه دوره و پکیج').click())
    act(() => buttonByText('ارسال یادآور پیامکی').click())
    expect(onRenewSubscription).toHaveBeenCalledTimes(1)
    expect(onOpenReminderModal).toHaveBeenCalledTimes(1)
  })
})
