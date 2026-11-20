// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AdminSubscriptionReceiptsPanel from '../../../views/admin/tabs/AdminSubscriptionReceiptsPanel.jsx'

describe('AdminSubscriptionReceiptsPanel', () => {
  let container
  let root

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  const mockReceipts = [
    {
      id: 'srec_1',
      userName: 'علی احمدی',
      userPhone: '۰۹۱۲۳۴۵۶۷۸۹',
      tier: 'plus',
      cycle: 'monthly',
      amount: 99000,
      refNumber: 'TRK-100200',
      status: 'pending',
      receiptImage: 'data:image/png;base64,sample',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'srec_2',
      userName: 'سارا رضایی',
      userPhone: '۰۹۱۸۱۱۱۲۲۳۳',
      tier: 'premium',
      cycle: 'halfYear',
      amount: 907200,
      refNumber: 'TRK-300400',
      status: 'approved',
      receiptImage: 'data:image/png;base64,sample',
      createdAt: new Date().toISOString(),
    },
  ]

  it('renders summary statistics and list of receipts', () => {
    act(() => {
      root.render(
        <AdminSubscriptionReceiptsPanel
          receipts={mockReceipts}
          onApprove={() => {}}
          onReject={() => {}}
        />
      )
    })

    expect(container.textContent).toContain('فیش‌های واریزی')
    expect(container.textContent).toContain('علی احمدی')
    expect(container.textContent).toContain('TRK-۱۰۰۲۰۰')
    expect(container.textContent).toContain('سارا رضایی')
  })

  it('calls onApprove when clicking approve button on pending receipt', () => {
    const onApprove = vi.fn()
    act(() => {
      root.render(
        <AdminSubscriptionReceiptsPanel
          receipts={mockReceipts}
          onApprove={onApprove}
          onReject={() => {}}
        />
      )
    })

    const approveBtn = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes('تایید و فعال‌سازی'))
    expect(approveBtn).toBeDefined()
    act(() => {
      approveBtn.click()
    })

    expect(onApprove).toHaveBeenCalledWith(mockReceipts[0])
  })
})
