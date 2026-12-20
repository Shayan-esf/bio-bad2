// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { _setLangState } from '@shared/lib/i18n/i18n-core.js'
import faDict from '@data/i18n/locales/fa.js'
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
    _setLangState('fa', faDict)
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

  afterEach(() => {
    _setLangState('en', {})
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
    expect(container.textContent).toContain('تمرین به سبک تو')
    await click(buttonWith(container, 'دستیار'))
    expect(container.textContent).toContain('دستیار هوشمند')
    expect(buttonWith(container, 'دستیار').getAttribute('aria-pressed')).toBe('true')
    await click(container.querySelector('[aria-label="نمایش قابلیت بعدی"]'))
    expect(buttonWith(container, 'برنامه').getAttribute('aria-pressed')).toBe('true')

    // Three "next" taps: the three feature tabs, then the referral tab.
    for (let i = 0; i < 3; i++) await click(buttonWith(container, 'مرحله بعدی'))

    expect(container.textContent).toContain('مرحله ۴ از ۴')
    expect(container.textContent).toContain('هدیهٔ دعوت دوستت')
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

  it('swipes through a replay and exits without consuming the first-run tour', async () => {
    markAppIntroPending('usr_intro')
    const onDone = vi.fn()
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <MemoryRouter initialEntries={['/welcome?replay=1']}>
          <IntroOnboardingView onDone={onDone} />
        </MemoryRouter>
      )
    })
    const main = container.querySelector('main')
    await act(async () => {
      main.dispatchEvent(Object.assign(new Event('touchstart', { bubbles: true }), {
        touches: [{ clientX: 240, clientY: 120 }],
      }))
      main.dispatchEvent(Object.assign(new Event('touchend', { bubbles: true }), {
        changedTouches: [{ clientX: 80, clientY: 125 }],
      }))
    })
    expect(container.textContent).toContain('مرحله ۲ از ۴')
    await click(buttonWith(container, 'ریکاوری'))
    expect(container.textContent).toContain('نقشهٔ بدن')
    await click(buttonWith(container, 'بستن'))
    expect(onDone).toHaveBeenCalledOnce()
    expect(isAppIntroPending('usr_intro')).toBe(true)
    await act(async () => root.unmount())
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
