// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import FeatureUnlockGate from '../../shared/ui/FeatureUnlockGate.jsx'
import { DEFERRED_STEPS } from '../../domains/weight/components/ComprehensiveBodyAnalysisSheet.jsx'

describe('FeatureUnlockGate & Progressive Profiling', () => {
  let container

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
  })

  it('renders locked state with options when isUnlocked is false', async () => {
    const root = createRoot(container)
    const onUnlock = vi.fn()

    await act(async () => {
      root.render(
        <FeatureUnlockGate
          featureName="برنامه رژیم غذایی"
          featureBadge="نیاز به تعیین سبک رژیم"
          title="فعال‌سازی پلن رژیم"
          description="توضیحات راهنما"
          options={[
            { value: 'keto', label: 'کتوژنیک' },
            { value: 'balanced', label: 'متعادل' },
          ]}
          defaultValue="balanced"
          onUnlock={onUnlock}
          isUnlocked={false}
        >
          <div id="unlocked-content">محتوای آنلاک شده</div>
        </FeatureUnlockGate>
      )
    })

    expect(container.textContent).toContain('برنامه رژیم غذایی')
    expect(container.textContent).toContain('فعال‌سازی پلن رژیم')
    expect(container.textContent).toContain('کتوژنیک')
    expect(container.textContent).toContain('متعادل')
    expect(container.querySelector('#unlocked-content')).toBeNull()

    // Click unlock button
    const btn = Array.from(container.querySelectorAll('button')).find(b => b.textContent.includes('تکمیل و آنلاک فوری'))
    expect(btn).toBeTruthy()

    await act(async () => {
      btn.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })

    expect(onUnlock).toHaveBeenCalledWith('balanced')
    // After unlock, children rendered
    expect(container.textContent).toContain('محتوای آنلاک شده')

    root.unmount()
  })

  it('renders children immediately if isUnlocked is true', async () => {
    const root = createRoot(container)

    await act(async () => {
      root.render(
        <FeatureUnlockGate
          featureName="خواب"
          isUnlocked={true}
        >
          <div id="unlocked-content">خواب فعال است</div>
        </FeatureUnlockGate>
      )
    })

    expect(container.querySelector('#unlocked-content')).not.toBeNull()
    expect(container.textContent).toContain('خواب فعال است')
    root.unmount()
  })

  it('verifies DEFERRED_STEPS mapping contains all 6 targeted stages', () => {
    expect(DEFERRED_STEPS[8].name).toBe('اندازه‌گیری ابعاد بدن')
    expect(DEFERRED_STEPS[9].name).toBe('پایشگر خواب و ریکاوری')
    expect(DEFERRED_STEPS[10].name).toBe('برنامه رژیم غذایی')
    expect(DEFERRED_STEPS[15].name).toBe('نقشه عضلات و تقارن')
    expect(DEFERRED_STEPS[16].name).toBe('پرونده سلامت و پیشگیری از آسیب')
    expect(DEFERRED_STEPS[17].name).toBe('مکمل‌ها و تغذیه ورزشی')
  })
})
