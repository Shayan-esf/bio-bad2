// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'
import { useStore } from '../../store/core/useStore.js'
import ComprehensiveBodyAnalysisSheet from '../../domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'

describe('ComprehensiveBodyAnalysisSheet', () => {
  let container

  beforeEach(async () => {
    await setLang('fa')
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    useStore.setState({
      S: {
        profile: {
          fullName: 'شایان',
          sports: ['بدنسازی'],
          heightCm: 180,
          weightKg: 78,
          targetWeightKg: 82,
          avatarId: 'gym_titan',
        },
        workouts: [],
        routines: [],
        week: {},
      },
      user: { id: 'usr_1', name: 'شایان' },
    })
  })

  afterEach(async () => {
    container.remove()
    await setLang('en')
  })

  it('renders Step 1 with 1/17 badge and navigation controls in full mode', async () => {
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          mode="full"
          startAtStep={0}
        />
      )
    })

    expect(container.textContent).toContain('۱ از ۱۷')
    expect(container.textContent).toContain('فعالیت روزانه‌ات چطوره؟')
    expect(container.textContent).toContain('کمی دربارهٔ تو')
    expect(container.querySelector('button[aria-label="بستن"]')).not.toBeNull()
    const body = container.querySelector('main.analysis-body')
    expect(body.previousElementSibling.matches('header.analysis-header')).toBe(true)
    expect(body.nextElementSibling.matches('footer.analysis-footer')).toBe(true)
    expect(body.classList.contains('overflow-y-auto')).toBe(true)
    expect(body.querySelector('details').open).toBe(false)
    expect(body.querySelectorAll('.analysis-occupation-grid button')).toHaveLength(6)
    root.unmount()
  })

  it('renders Step 7 with BMI preview and target weight', async () => {
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          mode="full"
          startAtStep={6} // Step 7
        />
      )
    })

    expect(container.textContent).toContain('۷ از ۱۷')
    expect(container.textContent).toContain('وزن، وزن هدف و گروه خونی')
    expect(container.textContent).toContain('پیش‌نمایش شاخص توده بدنی (BMI)')
    expect(container.textContent).toContain('وزن هدف')
    root.unmount()
  })

  it('falls back from omitted body-measurement index 7 to Step 1 in full mode', async () => {
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          mode="full"
          startAtStep={7}
        />
      )
    })

    // Step index 7 (BodyMeasurementMap) is no longer part of the 17-step full flow.
    expect(container.textContent).toContain('۱ از ۱۷')
    expect(container.textContent).toContain('فعالیت روزانه‌ات چطوره؟')
    root.unmount()
  })

  it('renders Step 15 with muscle focus selector and front/back view toggle', async () => {
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          startAtStep={14} // Step 15
        />
      )
    })

    expect(container.textContent).toContain('۱۴ از ۱۷')
    expect(container.textContent).toContain('کدام عضلات تمرکز اصلی شماست؟')

    // Switch to muscle list tab to access front/back view toggle
    const listTabBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.includes('فهرست عضلات')
    )
    expect(listTabBtn).toBeTruthy()
    await act(async () => {
      listTabBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.textContent).toContain('نمای پشت')

    // Click on toggle view to back
    const toggleBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.includes('نمای پشت')
    )
    expect(toggleBtn).toBeTruthy()
    await act(async () => {
      toggleBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(container.textContent).toContain('نمای جلو')
    root.unmount()
  })

  it('renders Step 16 with injury yes/no toggle and body cards', async () => {
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          startAtStep={15} // Step 16
        />
      )
    })

    expect(container.textContent).toContain('۱۵ از ۱۷')
    expect(container.textContent).toContain('آیا آسیب دیدگی خاصی دارید؟')

    // Click "بله"
    const yesBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.trim() === 'بله'
    )
    expect(yesBtn).toBeTruthy()
    await act(async () => {
      yesBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(container.textContent).toContain('گردن')
    expect(container.textContent).toContain('زانو')
    expect(container.textContent).toContain('شانه')
    expect(container.textContent).toContain('ستون فقرات')
    root.unmount()
  })

  it('completes Step 17 and triggers update with fullAnalysisDone', async () => {
    const root = createRoot(container)
    let stateHolder = useStore.getState().S
    const update = vi.fn(updater => {
      updater(stateHolder)
    })
    const close = vi.fn()
    const toast = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={stateHolder}
          update={update}
          close={close}
          toast={toast}
          startAtStep={16} // Step 17
        />
      )
    })

    expect(container.textContent).toContain('۱۶ از ۱۷')
    expect(container.textContent).toContain('مکمل‌ها و تغذیه ورزشی')

    // Advance to final Add-ons step (17 of 17)
    const nextBtn = container.querySelector('button[aria-label="مرحله بعد"]')
    expect(nextBtn).not.toBeNull()
    await act(async () => {
      nextBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.textContent).toContain('۱۷ از ۱۷')

    // Click finish button
    const finishBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.includes('ثبت پرونده')
    )
    expect(finishBtn).toBeTruthy()
    await act(async () => {
      finishBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(update).toHaveBeenCalled()
    expect(stateHolder.profile.fullAnalysisDone).toBe(true)
    expect(stateHolder.profile.sessionDurationMinutes).toBe(60)
    expect(toast).toHaveBeenCalled()
    expect(close).toHaveBeenCalled()
    root.unmount()
  })

  it('ProfileCompletionSheet forwards to ComprehensiveBodyAnalysisSheet seamlessly', async () => {
    const { default: ProfileCompletionSheet } = await import('../../views/settings/ProfileCompletionSheet.jsx')
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ProfileCompletionSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
        />
      )
    })

    expect(container.textContent).toContain('۱ از ۸')
    expect(container.textContent).toContain('فعالیت روزانه‌ات چطوره؟')
    root.unmount()
  })

  it('clicking step badge resets to step 1 (0)', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          mode="full"
          startAtStep={5}
        />
      )
    })

    expect(container.textContent).toContain('۶ از ۱۷')

    const badgeBtn = container.querySelector('button[title="بازگشت به مرحله ۱"]')
    expect(badgeBtn).not.toBeNull()

    await act(async () => {
      badgeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await act(async () => {
      await new Promise(r => setTimeout(r, 350))
    })

    expect(container.textContent).toContain('۱ از ۱۷')
    expect(container.textContent).toContain('فعالیت روزانه‌ات چطوره؟')
    root.unmount()
  })

  it('directional chevrons advance and backtrack steps properly', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          mode="full"
          startAtStep={1}
        />
      )
    })

    expect(container.textContent).toContain('۲ از ۱۷')

    const prevBtn = container.querySelector('button[aria-label="مرحله قبل"]')
    const nextBtn = container.querySelector('button[aria-label="مرحله بعد"]')
    expect(prevBtn).not.toBeNull()
    expect(nextBtn).not.toBeNull()

    // Step 2 -> Step 3
    const scrollBody = container.querySelector('main.analysis-body')
    scrollBody.scrollTop = 180
    await act(async () => {
      nextBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.textContent).toContain('۳ از ۱۷')
    expect(scrollBody.scrollTop).toBe(0)

    // Step 3 -> Step 2
    await act(async () => {
      prevBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.textContent).toContain('۲ از ۱۷')

    root.unmount()
  })

  it('automatically syncs biometrics and blood type to store', async () => {
    const root = createRoot(container)
    let stateHolder = useStore.getState().S
    const update = vi.fn(updater => {
      updater(stateHolder)
    })
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={stateHolder}
          update={update}
          close={close}
          mode="full"
          startAtStep={6} // Step 7: Height, Weight & Blood Type
        />
      )
    })

    expect(container.textContent).toContain('۷ از ۱۷')
    expect(container.textContent).toContain('گروه خونی')

    // Click on A+ blood type
    const aPlusBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.trim() === 'A+'
    )
    expect(aPlusBtn).toBeTruthy()
    await act(async () => {
      aPlusBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Advance step to trigger sync
    const nextBtn = container.querySelector('button[aria-label="مرحله بعد"]')
    await act(async () => {
      nextBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(update).toHaveBeenCalled()
    expect(stateHolder.profile.bloodType).toBe('A+')
    expect(stateHolder.profile.heightCm).toBe(180)
    expect(stateHolder.profile.weightKg).toBe(78)
    expect(Array.isArray(stateHolder.bodyweight)).toBe(true)

    root.unmount()
  })

  it('supports progressive profiling quick mode with 8 essential steps', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          mode="quick"
          startAtStep={0}
        />
      )
    })

    expect(container.textContent).toContain('۱ از ۸')
    expect(container.textContent).toContain('سریع')
    expect(container.textContent).toContain('جامع')
    root.unmount()
  })

  it('renders Step 6 with HeightStadiometerRuler component', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          mode="full"
          startAtStep={5} // Step 6
        />
      )
    })

    expect(container.textContent).toContain('۶ از ۱۷')
    expect(container.textContent).toContain('استادیومتر قد بدنی')
    expect(container.textContent).toContain('میانگین جامعه')
    root.unmount()
  })

  it('renders Step 9 with CircadianSkyDial component', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          startAtStep={8} // Step 9
        />
      )
    })

    expect(container.textContent).toContain('۸ از ۱۷')
    expect(container.textContent).toContain('مدت خواب شبانه')
    expect(container.textContent).toContain('سقف مصرف کافئین')
    root.unmount()
  })

  it('renders Step 14 with WorkoutDurationStopwatchDial component', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          startAtStep={13} // Step 14
        />
      )
    })

    expect(container.textContent).toContain('۱۳ از ۱۷')
    expect(container.textContent).toContain('کرونومتر مدت جلسه تمرین')
    expect(container.textContent).toContain('هایپرتروفی')
    root.unmount()
  })

  it('hides free gift banner in Step 1 if user already completed analysis', async () => {
    const root = createRoot(container)
    const completedState = {
      ...useStore.getState().S,
      profile: {
        ...useStore.getState().S.profile,
        fullAnalysisDone: true,
      },
    }

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={completedState}
          update={vi.fn()}
          close={vi.fn()}
          startAtStep={0}
        />
      )
    })

    expect(container.textContent).not.toContain('هدیه ویژه تکمیل پرونده')
    expect(container.textContent).toContain('فعالیت روزانه‌ات چطوره؟')
    root.unmount()
  })

  it('renders Step 2 with personal identity details without titan/companion controls', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          mode="full"
          startAtStep={1} // Step 2
        />
      )
    })

    expect(container.textContent).toContain('۲ از ۱۷')
    expect(container.textContent).toContain('مشخصات فردی و هویت')
    expect(container.textContent).toContain('نام و نام خانوادگی')
    expect(container.textContent).toContain('جنسیت')
    expect(container.textContent).not.toContain('مشخصات و کاراکتر تایتان')
    expect(container.textContent).not.toContain('انتخاب فرم کاراکتر')
    root.unmount()
  })

  it('saves one daily work activity without changing the existing occupation', async () => {
    const root = createRoot(container)
    const state = useStore.getState().S
    state.profile.occupation = 'student'
    state.profile.occupations = ['student']
    const update = vi.fn(fn => fn(state))
    await act(async () => root.render(<ComprehensiveBodyAnalysisSheet S={state} update={update} close={vi.fn()} startAtStep={0} />))
    const options = container.querySelectorAll('.analysis-occupation-grid button')
    expect(options).toHaveLength(6)
    await act(async () => options[2].click())
    expect(options[2].getAttribute('aria-pressed')).toBe('true')
    await act(async () => container.querySelector('button[aria-label="مرحله بعد"]').click())
    expect(state.profile.dailyActivityIntensity).toBe('light')
    expect(state.profile.workActivityType).toBe('standing')
    expect(state.profile.occupation).toBe('student')
    await act(async () => root.unmount())
  })

  it('shows companion reaction on single-choice list selection and auto-advances to next step', async () => {
    const settle = ms => act(async () => {
      await new Promise(r => setTimeout(r, ms))
    })
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          startAtStep={3}
        />
      )
    })

    expect(container.textContent).toContain('۴ از ۱۷')
    expect(container.textContent).toContain('چقدر تجربه تمرین دارید؟')

    const optionBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.includes('۱ تا ۲ سال')
    )
    expect(optionBtn).toBeTruthy()

    await act(async () => {
      optionBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    await settle(400)

    expect(container.textContent).toContain('در حال رفتن به مرحله بعد')
    expect(container.textContent).toContain('برای عبور سریع روی صفحه ضربه بزنید')

    await settle(2600)

    // Auto-advanced to the goal step (5/17)
    expect(container.textContent).toContain('۵ از ۱۷')
    expect(container.textContent).toContain('هدف اصلی از ورزش')

    root.unmount()
  })
})
