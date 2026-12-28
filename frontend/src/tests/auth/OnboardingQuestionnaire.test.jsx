// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { SPECIALTY_OPTIONS } from '../../shared/lib/profile/profile-model.js'
import OnboardingQuestionnaireView from '../../views/auth/OnboardingQuestionnaireView.jsx'

// The step content leaves with an exit animation, so give it time before asserting the next step.
const settle = () => act(async () => { await new Promise(r => setTimeout(r, 400)) })

const click = async el => {
  await act(async () => {
    el.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  })
}

describe('OnboardingQuestionnaireView', () => {
  let container

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    useUI.setState({ sheets: [], toasts: [] })
    useStore.setState({
      S: {
        profile: {
          fullName: '',
          sports: [],
          onboardingDone: false,
          onboardingSkipped: false,
          avatarId: 'gym_titan',
        },
        workouts: [],
        routines: [],
        week: {},
      },
      user: { id: 'usr_1', name: 'سامان' },
    })
  })

  it('renders Step 1 with specialty options and step indicator', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(<OnboardingQuestionnaireView />)
    })

    expect(container.textContent).toContain('تخصص شما چیست؟')
    expect(container.textContent).toContain('مربی باشگاه')
    expect(container.textContent).toContain('مربی خصوصی')
    expect(container.textContent).toContain('متخصص تغذیه')
    expect(container.textContent).toContain('فیزیوتراپیست')
    expect(container.textContent).toContain('مرحله ۱ از ۴')
    expect(container.textContent).toContain('رد کردن')
    root.unmount()
  })

  it('advances through steps, selects specialty and sports, and saves profile with character avatar and biometrics', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(<OnboardingQuestionnaireView />)
    })

    // Step 1: Click on 'مربی باشگاه'
    const coachBtn = Array.from(container.querySelectorAll('[role="button"]')).find(
      el => el.textContent.includes('مربی باشگاه')
    )
    expect(coachBtn).toBeTruthy()
    await act(async () => {
      coachBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Click 'مرحله بعد'
    const nextBtn = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('مرحله بعد')
    )
    expect(nextBtn).toBeTruthy()
    await click(nextBtn)
    await settle()

    // Step 2: 'ورزش‌های تخصصی شما'
    expect(container.textContent).toContain('ورزش‌های تخصصی شما')
    expect(container.textContent).toContain('بدنسازی')

    // Click 'بدنسازی'
    const bodyBuildingBtn = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('بدنسازی')
    )
    expect(bodyBuildingBtn).toBeTruthy()
    await click(bodyBuildingBtn)

    // Next to Step 3
    const nextBtn2 = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('مرحله بعد')
    )
    await click(nextBtn2)
    await settle()

    // Step 3: 'اطلاعات شخصی و بیومتریک'
    expect(container.textContent).toContain('اطلاعات شخصی و بیومتریک')
    expect(container.textContent).toContain('بانک کاراکترهای ورزشی بیوپاد')
    expect(container.textContent).toContain('شاخص‌های آناتومیک و فیزیولوژیک پایه')
    expect(container.textContent).toContain('هدف اصلی و برنامه تمرینی')
    expect(container.textContent).toContain('تنظیم خودکار روتین‌های تمرینی آزمایشی')

    // Next to Step 4 (Health)
    const nextBtn3 = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('مرحله بعد')
    )
    expect(nextBtn3).toBeTruthy()
    await click(nextBtn3)
    await settle()

    // Submit final form on Step 4
    const finishBtn = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('تکمیل پروفایل و شروع در بیوپاد')
    )
    expect(finishBtn).toBeTruthy()
    await act(async () => {
      finishBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Verify store state updated
    const st = useStore.getState().S
    const profile = st.profile
    expect(profile.onboardingDone).toBe(true)
    expect(profile.specialty).toBe('gym_coach')
    expect(profile.sports).toContain('بدنسازی')
    expect(profile.avatarId).toBeTruthy()
    expect(profile.heightCm).toBe(178)
    expect(profile.weightKg).toBe(76)
    expect(profile.goal).toBeTruthy()
    expect(profile.workoutDaysPerWeek).toBe(3)

    // Verify starter routines auto-assigned
    expect(st.routines.length).toBeGreaterThan(0)

    root.unmount()
  })

  it('lets several specialties be picked at once, never all of them, and allows none', async () => {
    const root = createRoot(container)
    await act(async () => {
      root.render(<OnboardingQuestionnaireView />)
    })

    const card = label =>
      Array.from(container.querySelectorAll('[role="button"]')).find(el => el.textContent.includes(label))

    const lockedCard = () => card(SPECIALTY_OPTIONS[SPECIALTY_OPTIONS.length - 1].labelFa)

    // Pick every specialty except the last one.
    for (const opt of SPECIALTY_OPTIONS.slice(0, -1)) {
      await click(card(opt.labelFa))
    }
    expect(container.textContent).toContain('۸ مورد انتخاب شده')
    expect(lockedCard().getAttribute('aria-disabled')).toBe('true')

    // Dropping one pick re-opens the last card.
    await click(card(SPECIALTY_OPTIONS[0].labelFa))
    expect(lockedCard().getAttribute('aria-disabled')).toBe('false')
    await click(lockedCard())
    expect(container.textContent).toContain('۸ مورد انتخاب شده')

    // Clearing every pick is free, and the flow still allows moving on.
    for (const opt of SPECIALTY_OPTIONS.slice(1)) {
      await click(card(opt.labelFa))
    }
    expect(container.textContent).not.toContain('مورد انتخاب شده')
    const nextBtn = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('مرحله بعد')
    )
    expect(nextBtn.disabled).toBe(false)

    root.unmount()
  })

  it('clicking skip marks onboardingSkipped in state', async () => {
    const root = createRoot(container)
    const onSkipMock = vi.fn()
    await act(async () => {
      root.render(<OnboardingQuestionnaireView onSkip={onSkipMock} />)
    })

    const skipBtn = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('رد کردن')
    )
    expect(skipBtn).toBeTruthy()
    await act(async () => {
      skipBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(useStore.getState().S.profile.onboardingSkipped).toBe(true)
    expect(onSkipMock).toHaveBeenCalled()
    root.unmount()
  })
})
