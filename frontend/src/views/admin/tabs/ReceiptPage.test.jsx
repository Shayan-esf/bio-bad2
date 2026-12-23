// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useReceiptPage } from './useReceiptPage.js'
import { AdminReceiptCard } from './AdminReceiptCard.jsx'

const mocks = vi.hoisted(() => ({ api: vi.fn(), openSheet: vi.fn() }))
vi.mock('@shared/api/api.js', () => ({ api: mocks.api }))
vi.mock('@store/ui/useUI.js', () => ({ useUI: select => select({ openSheet: mocks.openSheet }) }))
vi.mock('@shared/ui/controls.jsx', () => ({ TextArea: () => null }))
vi.mock('@shared/ui/Icon.jsx', () => ({ default: () => null }))
vi.mock('@shared/lib/i18n/format.js', () => ({ formatToman: value => String(value) }))
vi.mock('@shared/lib/i18n/persian-date.js', () => ({ toPersianDigits: String }))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let root, host, page
function Screen() {
  page = useReceiptPage(true)
  return null
}

beforeEach(() => {
  vi.useFakeTimers()
  host = document.createElement('div')
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  vi.useRealTimers()
  vi.clearAllMocks()
})

it('uses global counts, follows the cursor and ignores stale responses', async () => {
  const first = { receipts: [{ id: 'r1' }], counts: { pending: 25 }, hasMore: true }
  let finish
  mocks.api.mockResolvedValueOnce(first)
    .mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
    .mockResolvedValueOnce({ receipts: [{ id: 'approved' }], counts: { pending: 25 }, hasMore: false })
  act(() => root.render(<Screen />))
  await act(async () => { await vi.runOnlyPendingTimersAsync() })
  expect(page.counts.pending).toBe(25)
  act(() => page.next())
  await act(async () => { await vi.runOnlyPendingTimersAsync() })
  expect(mocks.api.mock.calls[1][0]).toContain('after=r1')
  act(() => page.setFilter('approved'))
  await act(async () => { await vi.runOnlyPendingTimersAsync() })
  await act(async () => { finish(first) })
  expect(page.receipts[0].id).toBe('approved')
  expect(page.pageNumber).toBe(1)
})

it('shows both amounts and requires a separate confirmation for a mismatch', () => {
  const receipt = { id: 'r', status: 'pending', amount: 95000, expectedAmount: 99000, amountMismatch: true }
  const approve = vi.fn()
  act(() => root.render(<AdminReceiptCard receipt={receipt} onApprove={approve} />))
  expect(host.textContent).toContain('95000')
  expect(host.textContent).toContain('99000')
  const click = label => [...host.querySelectorAll('button')].find(b => b.textContent.includes(label)).click()
  act(() => click('فعال‌سازی'))
  expect(approve).not.toHaveBeenCalled()
  act(() => root.render(mocks.openSheet.mock.calls[0][0](vi.fn())))
  act(() => click('بررسی کردم'))
  expect(approve).toHaveBeenCalledWith(receipt, true)
})
