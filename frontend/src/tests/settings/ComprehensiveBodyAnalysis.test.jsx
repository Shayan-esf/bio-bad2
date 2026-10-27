// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '../../store/core/useStore.js'
import ComprehensiveBodyAnalysisSheet from '../../views/settings/ComprehensiveBodyAnalysisSheet.jsx'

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

  it('renders Step 1 with 1/18 badge and navigation controls', async () => {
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

    expect(container.textContent).toContain('1 / 18')
    expect(container.textContent).toContain('کارت چیه؟')
    expect(container.textContent).toContain('کمی دربارهٔ تو')
    expect(container.querySelector('button[aria-label="بستن"]')).not.toBeNull()
    root.unmount()
  })

  it('renders Step 8 with BMI preview and target weight', async () => {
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

    expect(container.textContent).toContain('8 / 18')
    expect(container.textContent).toContain('وزن، وزن هدف و گروه خونی')
    expect(container.textContent).toContain('پیش‌نمایش شاخص توده بدنی (BMI)')
    expect(container.textContent).toContain('وزن هدف خود را انتخاب کنید')
    root.unmount()
  })

  it('renders Step 16 with muscle focus selector and front/back view toggle', async () => {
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

    expect(container.textContent).toContain('16 / 18')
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

  it('renders Step 17 with injury yes/no toggle and body cards', async () => {
    const root = createRoot(container)
    const update = vi.fn()
    const close = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          startAtStep={16} // Step 17
        />
      )
    })

    expect(container.textContent).toContain('17 / 18')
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

  it('completes Step 18 and triggers update with fullAnalysisDone', async () => {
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
          startAtStep={17} // Step 18
        />
      )
    })

    expect(container.textContent).toContain('18 / 18')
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

    expect(container.textContent).toContain('1 / 18')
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

    expect(container.textContent).toContain('6 / 18')
    expect(container.textContent).toContain('از ابتدا')

    const badgeBtn = container.querySelector('button[title*="ویرایش از ابتدا"]')
    expect(badgeBtn).not.toBeNull()

    await act(async () => {
      badgeBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(container.textContent).toContain('1 / 18')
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

    expect(container.textContent).toContain('2 / 18')

    const prevBtn = container.querySelector('button[aria-label="مرحله قبل"]')
    const nextBtn = container.querySelector('button[aria-label="مرحله بعد"]')
    expect(prevBtn).not.toBeNull()
    expect(nextBtn).not.toBeNull()

    // Step 2 -> Step 3
    await act(async () => {
      nextBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.textContent).toContain('3 / 18')

    // Step 3 -> Step 2
    await act(async () => {
      prevBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(container.textContent).toContain('2 / 18')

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
          startAtStep={7} // Step 8: Height, Weight & Blood Type
        />
      )
    })

    expect(container.textContent).toContain('8 / 18')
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

  it('renders Step 7 with HeightStadiometerRuler component', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          startAtStep={6} // Step 7
        />
      )
    })

    expect(container.textContent).toContain('7 / 18')
    expect(container.textContent).toContain('استادیومتر قد بدنی')
    expect(container.textContent).toContain('میانگین جامعه')
    root.unmount()
  })

  it('renders Step 10 with CircadianSkyDial component', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          startAtStep={9} // Step 10
        />
      )
    })

    expect(container.textContent).toContain('10 / 18')
    expect(container.textContent).toContain('مدت خواب شبانه')
    expect(container.textContent).toContain('سقف مصرف کافئین')
    root.unmount()
  })

  it('renders Step 15 with WorkoutDurationStopwatchDial component', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={vi.fn()}
          close={vi.fn()}
          startAtStep={14} // Step 15
        />
      )
    })

    expect(container.textContent).toContain('15 / 18')
    expect(container.textContent).toContain('کرونومتر مدت جلسه تمرین')
    expect(container.textContent).toContain('هایپرتروفی')
    root.unmount()
  })
})
