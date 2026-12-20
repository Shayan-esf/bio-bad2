// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import ComprehensiveBodyAnalysisSheet, {
  openMandatoryQuestionnaireSheet,
} from '../../domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'
import {
  clearQuestionnairePending,
  isAppIntroPending,
  isQuestionnairePending,
  markAppIntroPending,
  markAppIntroSeen,
  markFirstLoginOnboardingIfNeeded,
} from '../../domains/auth/lib/first-run.js'

describe('First-login onboarding and mandatory questionnaire', () => {
  let container

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    localStorage.clear()
    sessionStorage.clear()
    container = document.createElement('div')
    document.body.appendChild(container)
    useUI.setState({ sheets: [], toasts: [] })
    useStore.setState({
      S: {
        profile: {
          fullName: 'کاربر جدید',
          sports: ['بدنسازی'],
          heightCm: 178,
          weightKg: 76,
          avatarId: 'gym_titan',
        },
        workouts: [],
        routines: [],
        week: {},
      },
      user: { id: 'usr_new_1', name: 'کاربر جدید' },
    })
  })

  it('marks first-login intro and questionnaire pending for fresh accounts, but skips existing accounts', () => {
    expect(markFirstLoginOnboardingIfNeeded('usr_new_1', useStore.getState().S)).toBe(true)
    expect(isAppIntroPending('usr_new_1')).toBe(true)
    expect(isQuestionnairePending('usr_new_1')).toBe(true)

    markAppIntroSeen('usr_new_1')
    expect(isAppIntroPending('usr_new_1')).toBe(false)
    expect(isQuestionnairePending('usr_new_1')).toBe(true)

    clearQuestionnairePending('usr_new_1')
    expect(isQuestionnairePending('usr_new_1')).toBe(false)

    // Existing account with completed analysis or workouts should not be forced into onboarding
    expect(
      markFirstLoginOnboardingIfNeeded('usr_existing', {
        profile: { fullAnalysisDone: true },
        workouts: [],
        routines: [],
      })
    ).toBe(false)
    expect(isAppIntroPending('usr_existing')).toBe(false)
    expect(isQuestionnairePending('usr_existing')).toBe(false)

    expect(
      markFirstLoginOnboardingIfNeeded('usr_with_workouts', {
        profile: {},
        workouts: [{ id: 'w1' }],
        routines: [],
      })
    ).toBe(false)
  })

  it('markAppIntroPending also marks questionnaire pending', () => {
    markAppIntroPending('usr_reg')
    expect(isAppIntroPending('usr_reg')).toBe(true)
    expect(isQuestionnairePending('usr_reg')).toBe(true)
  })

  it('hides the close button when mandatory=true and opens as a locked sheet', async () => {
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
          mandatory
        />
      )
    })

    expect(container.querySelector('button[aria-label="بستن"]')).toBeNull()
    expect(container.textContent).toContain('سریع')
    expect(container.textContent).toContain('جامع')

    root.unmount()

    openMandatoryQuestionnaireSheet()
    const sheets = useUI.getState().sheets
    expect(sheets).toHaveLength(1)
    expect(sheets[0].locked).toBe(true)
    expect(sheets[0].cls).toBe('mandatory-questionnaire-sheet')

    // Calling again does not duplicate the sheet
    openMandatoryQuestionnaireSheet()
    expect(useUI.getState().sheets).toHaveLength(1)
  })

  it('offers the remaining questionnaire and saves quick completion separately', async () => {
    const root = createRoot(container)
    const update = useStore.getState().update
    const close = vi.fn()
    const onComplete = vi.fn()

    await act(async () => {
      root.render(
        <ComprehensiveBodyAnalysisSheet
          S={useStore.getState().S}
          update={update}
          close={close}
          mode="quick"
          startAtStep={10} // last step of QUICK_STEP_INDICES = [0, 1, 2, 4, 5, 6, 10]
          mandatory
          onComplete={onComplete}
        />
      )
    })

    const submitBtn = Array.from(container.querySelectorAll('button')).find(b =>
      (b.textContent || '').includes('ثبت پرونده')
    )
    expect(submitBtn).toBeTruthy()

    await act(async () => {
      submitBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(container.textContent).toContain('۷ پرسش سریع را پشت سر گذاشتی')
    expect(onComplete).not.toHaveBeenCalled()
    const later = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes('فعلاً ورود به بیوپاد'))
    await act(async () => later.dispatchEvent(new MouseEvent('click', { bubbles: true })))

    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(close).toHaveBeenCalledTimes(1)
    expect(useStore.getState().S.profile.quickAnalysisDone).toBe(true)
    expect(useStore.getState().S.profile.fullAnalysisDone).toBe(false)
    expect(useStore.getState().S.profile.deepProfileDone).toBe(false)

    root.unmount()
  })

  it('continues through the nine remaining steps without repeating quick steps', async () => {
    const root = createRoot(container)
    await act(async () => root.render(
      <ComprehensiveBodyAnalysisSheet S={useStore.getState().S} update={useStore.getState().update} close={vi.fn()} startAtStep={10} mandatory />
    ))
    const click = async text => {
      const button = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes(text))
      expect(button).toBeTruthy()
      await act(async () => {
        button.dispatchEvent(new MouseEvent('click', { bubbles: true }))
        await new Promise(resolve => setTimeout(resolve, 350))
      })
    }
    expect(container.querySelector('[role="tab"][aria-selected="true"]').textContent).toContain('سریع')
    await click('ثبت پرونده')
    await click('تکمیل بقیهٔ پرسش‌ها')
    expect(container.textContent).toContain('۱ از ۹')
    expect(container.textContent).toContain('سابقه و تجربه تمرین')
    expect(container.textContent).toContain('جامع۱۶')
    expect(useStore.getState().S.profile.quickAnalysisDone).toBe(true)
    await click('ادامه')
    expect(container.textContent).toContain('۲ از ۹')
    expect(container.textContent).toContain('پایش خواب و ریکاوری')
    expect(container.textContent).not.toContain('اندازه‌گیری ابعاد بدن')
    for (let i = 0; i < 7; i++) {
      await act(async () => container.querySelector('button[aria-label="مرحله بعد"]').dispatchEvent(new MouseEvent('click', { bubbles: true })))
    }
    expect(container.textContent).toContain('۹ از ۹')
    await click('ثبت پرونده')
    expect(useStore.getState().S.profile.fullAnalysisDone).toBe(true)
    expect(useStore.getState().S.profile.deepProfileDone).toBe(true)
    await act(async () => root.unmount())
  })
})
