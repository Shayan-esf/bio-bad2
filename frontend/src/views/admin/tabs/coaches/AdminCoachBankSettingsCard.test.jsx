// @vitest-environment happy-dom
import React, { act } from 'react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import AdminCoachBankSettingsCard from './AdminCoachBankSettingsCard.jsx'

vi.mock('@shared/api/api.js', () => ({ api: vi.fn() }))

let host, root

beforeAll(async () => { await setLang('fa') })
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  api.mockReset()
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

describe('AdminCoachBankSettingsCard', () => {
  it('renders bank info and submits updates', async () => {
    api.mockResolvedValue({
      ok: true,
      bankInfo: {
        bankName: 'بانک پاسارگاد',
        cardNumber: '5022291012345678',
        cardHolder: 'شایان اصفهانی زاده',
        shabaNumber: 'IR980570000000000000000000',
      },
    })

    const toast = vi.fn()
    const onSaved = vi.fn()

    await act(async () => {
      root.render(
        <AdminCoachBankSettingsCard
          bankInfo={{
            bankName: 'بانک سامان',
            cardNumber: '6219861012345678',
            cardHolder: 'شرکت بیوپاد',
            shabaNumber: '',
          }}
          toast={toast}
          onSaved={onSaved}
        />
      )
    })

    expect(host.textContent).toContain('تنظیمات حساب بانکی واریز کارت‌به‌کارت PRO')
    const inputs = host.querySelectorAll('input')
    expect(inputs[0].value).toBe('بانک سامان')
    expect(inputs[1].value).toBe('شرکت بیوپاد')
    expect(inputs[2].value).toBe('6219861012345678')

    const saveBtn = [...host.querySelectorAll('button')].find(b => b.textContent.includes('ذخیره مشخصات حساب'))
    expect(saveBtn).toBeTruthy()

    await act(async () => {
      saveBtn.click()
    })

    expect(api).toHaveBeenCalledWith('/api/admin/coach-packages/bank-info', expect.objectContaining({
      method: 'POST',
      body: expect.stringContaining('6219861012345678'),
    }))
    expect(toast).toHaveBeenCalledWith(expect.stringContaining('موفقیت'))
    expect(onSaved).toHaveBeenCalled()
  })
})
