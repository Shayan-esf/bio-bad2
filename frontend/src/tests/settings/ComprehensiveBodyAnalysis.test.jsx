// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '../../store/core/useStore.js'
import { OCCUPATION_OPTIONS } from '../../shared/lib/profile/profile-model.js'
import ComprehensiveBodyAnalysisSheet from '../../domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'

describe('ComprehensiveBodyAnalysisSheet', () => {
  let container

  beforeEach(() => {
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

  it('renders Step 1 with 1/17 badge and navigation controls', async () => {
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          startAtStep={0}
        />
      )
    })

    expect(container.textContent).toContain('1 / 17')
    expect(container.textContent).toContain('کارت چیه؟')
    expect(container.textContent).toContain('کمی دربارهٔ تو')
    expect(container.querySelector('button[aria-label="بستن"]')).not.toBeNull()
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
          startAtStep={6} // Step 7
        />
      )
    })

    expect(container.textContent).toContain('7 / 17')
    expect(container.textContent).toContain('وزن، وزن هدف و گروه خونی')
    expect(container.textContent).toContain('پیش‌نمایش شاخص توده بدنی (BMI)')
    expect(container.textContent).toContain('وزن هدف خود را انتخاب کنید')
    root.unmount()
  })

  it('renders Step 8 with single-layer BodyMeasurementMap without nested wrapper', async () => {
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          startAtStep={7} // Step 8
        />
      )
    })

    expect(container.textContent).toContain('8 / 17')
    expect(container.textContent).toContain('اندازه‌گیری اعضای بدن')
    expect(container.textContent).toContain('کاراکتر تعاملی اندازه‌گیری')
    // Ensure single layer: only one .measure-body-canvas-card directly inside the step motion.div
    const canvasCard = container.querySelector('.measure-body-canvas-card')
    expect(canvasCard).not.toBeNull()
    expect(canvasCard.parentElement.classList.contains('space-y-3')).toBe(true)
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

    expect(container.textContent).toContain('15 / 17')
    expect(container.textContent).toContain('کدام عضلات تمرکز اصلی شماست؟')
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

    expect(container.textContent).toContain('16 / 17')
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

    expect(container.textContent).toContain('17 / 17')
    expect(container.textContent).toContain('مکمل‌ها و تغذیه ورزشی')

    // Click finish button
    const finishBtn = Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.includes('تکمیل و ثبت پرونده بیومتریک جامع')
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

    expect(container.textContent).toContain('1 / 17')
    expect(container.textContent).toContain('کارت چیه؟')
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
          startAtStep={5}
        />
      )
    })

    expect(container.textContent).toContain('6 / 17')
    expect(container.textContent).toContain('از ابتدا')

    const badgeBtn = container.querySelector('button[title*="ویرایش از ابتدا"]')
    expect(badgeBtn).not.toBeNull()

    await act(async () => {
      badgeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(container.textContent).toContain('1 / 17')
    expect(container.textContent).toContain('کارت چیه؟')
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
          startAtStep={1}
        />
      )
    })

    expect(container.textContent).toContain('2 / 17')

    const prevBtn = container.querySelector('button[aria-label="مرحله قبل"]')
    const nextBtn = container.querySelector('button[aria-label="مرحله بعد"]')
    expect(prevBtn).not.toBeNull()
    expect(nextBtn).not.toBeNull()

    // Step 2 -> Step 3
    await act(async () => {
      nextBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.textContent).toContain('3 / 17')

    // Step 3 -> Step 2
    await act(async () => {
      prevBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.textContent).toContain('2 / 17')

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
          startAtStep={6} // Step 7: Height, Weight & Blood Type
        />
      )
    })

    expect(container.textContent).toContain('7 / 17')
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

  it('supports progressive profiling quick mode with 7 essential steps', async () => {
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

    expect(container.textContent).toContain('1 / 7')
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
          startAtStep={5} // Step 6
        />
      )
    })

    expect(container.textContent).toContain('6 / 17')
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

    expect(container.textContent).toContain('9 / 17')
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

    expect(container.textContent).toContain('14 / 17')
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
    expect(container.textContent).toContain('کارت چیه؟')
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
          startAtStep={1} // Step 2
        />
      )
    })

    expect(container.textContent).toContain('2 / 17')
    expect(container.textContent).toContain('مشخصات فردی و هویت')
    expect(container.textContent).toContain('نام و نام خانوادگی')
    expect(container.textContent).toContain('جنسیت')
    expect(container.textContent).not.toContain('مشخصات و کاراکتر تایتان')
    expect(container.textContent).not.toContain('انتخاب فرم کاراکتر')
    root.unmount()
  })

  it('caps occupation multi-select: several at once allowed, never all, clearing allowed', async () => {
    const root = createRoot(container)

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          startAtStep={0}
        />
      )
    })

    const findBtn = label => Array.from(container.querySelectorAll('button')).find(
      b => b.textContent.includes(label)
    )
    const click = async el => {
      await act(async () => {
        el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      })
    }

    expect(container.textContent).toContain('هیچ موردی انتخاب نشده')

    const all = OCCUPATION_OPTIONS.map(o => o.labelFa)
    const lastLabel = all[all.length - 1]

    // Select every option except the last one
    for (const label of all.slice(0, -1)) {
      await click(findBtn(label))
    }

    expect(container.textContent).toContain('۹ مورد انتخاب شده')
    expect(findBtn(lastLabel).disabled).toBe(true)

    // Deselecting re-opens the last option
    await click(findBtn(all[0]))
    expect(findBtn(lastLabel).disabled).toBe(false)

    await click(findBtn(lastLabel))
    expect(container.textContent).toContain('۹ مورد انتخاب شده')
    expect(findBtn(all[0]).disabled).toBe(true)

    // Clearing everything is allowed
    for (const label of all.slice(1)) {
      await click(findBtn(label))
    }
    expect(container.textContent).toContain('هیچ موردی انتخاب نشده')
    expect(findBtn(lastLabel).disabled).toBe(false)

    root.unmount()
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

    expect(container.textContent).toContain('4 / 17')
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
    expect(container.textContent).toContain('عبور سریع به مرحله بعد')

    await settle(2600)

    // Auto-advanced to the goal step (5/17)
    expect(container.textContent).toContain('5 / 17')
    expect(container.textContent).toContain('هدف اصلی از ورزش')

    root.unmount()
  })
})
