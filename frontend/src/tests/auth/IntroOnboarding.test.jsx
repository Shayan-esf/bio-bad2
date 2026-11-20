// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import IntroOnboardingView from '../../views/auth/IntroOnboardingView.jsx'
import {
  isAppIntroPending,
  markAppIntroPending,
  markAppIntroSeen,
} from '../../domains/auth/lib/first-run.js'

const { apiMock } = vi.hoisted(() => ({ apiMock: vi.fn() }))

vi.mock('@shared/api/api.js', async importOriginal => {
  const actual = await importOriginal()
  return { ...actual, api: apiMock }
})

const settle = () => act(async () => { await new Promise(r => setTimeout(r, 400)) })

const click = async el => {
  await act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
  await settle()
}

const buttonWith = (root, text) =>
  Array.from(root.querySelectorAll('button')).find(b => (b.textContent || '').includes(text))

describe('IntroOnboardingView — the first-run tour', () => {
  let container

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    sessionStorage.clear()
    localStorage.clear()
    container = document.createElement('div')
    document.body.appendChild(container)
    useUI.setState({ sheets: [], toasts: [] })
    useStore.setState({ user: { id: 'usr_intro', name: 'سامان' } })
    apiMock.mockReset()
    apiMock.mockImplementation(async (path, opts) => {
      if (path === '/api/referrals/me') return { ok: true, referralDiscountAvailable: false, referralCode: 'REFMINE' }
      if (path === '/api/referrals/apply') return { ok: true, message: 'کد معرف با موفقیت ثبت شد' }
      throw new Error('unexpected ' + path + ' ' + JSON.stringify(opts || {}))
    })
  })

  it('walks four tabs, sends the referral code and marks the tour seen', async () => {
    markAppIntroPending('usr_intro')
    const onDone = vi.fn()
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <MemoryRouter>
          <IntroOnboardingView onDone={onDone} />
        </MemoryRouter>
      )
    })
    await settle()

    expect(container.textContent).toContain('مرحله ۱ از ۴')
    expect(container.textContent).toContain('اکوسیستم هوشمند تمرین و برنامه‌ریزی')
    expect(container.textContent).toContain('۵۶۵۰ حرکت تخصصی')

    // Three "next" taps: the three feature tabs, then the referral tab.
    for (let i = 0; i < 3; i++) await click(buttonWith(container, 'مرحله بعدی'))

    expect(container.textContent).toContain('مرحله ۴ از ۴')
    expect(container.textContent).toContain('کد معرف و پاداش ویژه عضویت')
    const input = container.querySelector('input[aria-label="کد معرف"]')
    expect(input).toBeTruthy()

    const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
    await act(async () => {
      setValue.call(input, 'ref3bd85d')
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })
    await click(buttonWith(container, 'ثبت کد'))

    const applyCall = apiMock.mock.calls.find(([path]) => path === '/api/referrals/apply')
    expect(applyCall, 'the code is sent to the referral endpoint').toBeTruthy()
    expect(JSON.parse(applyCall[1].body)).toEqual({ referralCode: 'REF3BD85D' })
    expect(container.textContent).toContain('✓ ثبت شد')
    expect(sessionStorage.getItem('opengym_referral_code')).toBe('REF3BD85D')

    await click(buttonWith(container, 'تأیید و ساخت پروفایل'))
    expect(onDone).toHaveBeenCalledTimes(1)
    expect(isAppIntroPending('usr_intro')).toBe(false)

    root.unmount()
  })

  it('applies a code that arrived with the invitation link, without a tap', async () => {
    markAppIntroPending('usr_intro')
    sessionStorage.setItem('opengym_referral_code', 'REFLINK1')
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <MemoryRouter>
          <IntroOnboardingView onDone={() => {}} />
        </MemoryRouter>
      )
    })
    await settle()

    const applyCall = apiMock.mock.calls.find(([path]) => path === '/api/referrals/apply')
    expect(applyCall, 'the ?ref= code is sent as soon as the tour opens').toBeTruthy()
    expect(JSON.parse(applyCall[1].body)).toEqual({ referralCode: 'REFLINK1' })

    root.unmount()
  })

  it('shows an account that already has a code as applied instead of sending it again', async () => {
    markAppIntroSeen('usr_intro')
    sessionStorage.setItem('opengym_referral_code', 'REFDONE')
    apiMock.mockImplementation(async path => {
      if (path === '/api/referrals/me') return { ok: true, referralDiscountAvailable: true, referralCode: 'REFDONE' }
      throw new Error('unexpected ' + path)
    })
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <MemoryRouter>
          <IntroOnboardingView onDone={() => {}} initialIndex={3} />
        </MemoryRouter>
      )
    })
    await settle()

    expect(apiMock.mock.calls.some(([path]) => path === '/api/referrals/apply')).toBe(false)
    expect(container.textContent).toContain('✓ ثبت شد')

    root.unmount()
  })
})
