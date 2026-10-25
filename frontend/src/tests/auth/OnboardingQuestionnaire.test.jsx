// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import OnboardingQuestionnaireView from '../../views/auth/OnboardingQuestionnaireView.jsx'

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
    expect(container.textContent).toContain('مرحله ۱ از ۳')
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
    await act(async () => {
      nextBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Step 2: 'ورزش‌های تخصصی شما'
    expect(container.textContent).toContain('ورزش‌های تخصصی شما')
    expect(container.textContent).toContain('بدنسازی')

    // Click 'بدنسازی'
    const bodyBuildingBtn = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('بدنسازی')
    )
    expect(bodyBuildingBtn).toBeTruthy()
    await act(async () => {
      bodyBuildingBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Next to Step 3
    const nextBtn2 = Array.from(container.querySelectorAll('button')).find(
      el => el.textContent.includes('مرحله بعد')
    )
    await act(async () => {
      nextBtn2.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    // Step 3: 'اطلاعات شخصی و بیومتریک'
    expect(container.textContent).toContain('اطلاعات شخصی و بیومتریک')
    expect(container.textContent).toContain('بانک کاراکترهای ورزشی بیوپاد')
    expect(container.textContent).toContain('شاخص‌های آناتومیک و فیزیولوژیک پایه')
    expect(container.textContent).toContain('هدف اصلی و برنامه تمرینی')
    expect(container.textContent).toContain('تنظیم خودکار روتین‌های تمرینی اولیه')

    // Submit final form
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
