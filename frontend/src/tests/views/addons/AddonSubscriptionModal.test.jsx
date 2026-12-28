// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '../../../shared/lib/i18n/i18n.js'
import { MemoryRouter } from 'react-router-dom'
import AddonSubscriptionModal from '../../../domains/addons/components/AddonSubscriptionModal.jsx'
import { useStore } from '../../../store/core/useStore.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('AddonSubscriptionModal Component', () => {
  let host, root

  beforeEach(async () => {
    await setLang('fa')
    host = document.createElement('div')
    document.body.appendChild(host)
    root = createRoot(host)

    // Reset store state
    useStore.setState({
      S: {
        subscription: { tier: 'basic', profileBonusClaimed: false },
        profile: { deepProfileDone: false, onboardingDone: false },
      },
      user: { id: 'u1', name: 'Tester' },
    })
  })

  afterEach(async () => {
    act(() => root.unmount())
    host.remove()
    await setLang('en')
  })

  it('renders modal with required tier and profile bonus offer when profile is incomplete', () => {
    const addon = {
      id: 'caffeine_window',
      name: 'پنجره کافئین',
      englishName: 'Caffeine Window',
      access: 'plus',
      icon: 'clock',
      colors: ['#0284C7', '#38BDF8'],
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <AddonSubscriptionModal
            addon={addon}
            isOpen={true}
            onClose={() => {}}
            isFa={true}
          />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('پنجره کافئین')
    expect(text).toContain('پلن پلاس')
    expect(text).toContain('هدیه ویژه: اشتراک رایگان!')
    expect(text).toContain('تکمیل پروفایل و دریافت اشتراک رایگان')
    expect(text).toContain('مشاهده پلن‌های اشتراک (پلاس)')
  })

  it('hides profile bonus offer if profile is already complete and bonus claimed', () => {
    useStore.setState({
      S: {
        subscription: { tier: 'plus', profileBonusClaimed: true },
        profile: { deepProfileDone: true, onboardingDone: true },
      },
      user: { id: 'u1', name: 'Tester' },
    })

    const addon = {
      id: 'health_hrv_recovery',
      name: 'تغییرپذیری ضربان قلب (HRV)',
      englishName: 'HRV Recovery',
      access: 'pro',
      icon: 'bolt',
      colors: ['#8B5CF6', '#A78BFA'],
    }

    act(() => {
      root.render(
        <MemoryRouter>
          <AddonSubscriptionModal
            addon={addon}
            isOpen={true}
            onClose={() => {}}
            isFa={true}
          />
        </MemoryRouter>
      )
    })

    const text = host.textContent
    expect(text).toContain('HRV')
    expect(text).toContain('پلن پریمیوم')
    expect(text).not.toContain('هدیه ویژه: اشتراک رایگان!')
  })
})
