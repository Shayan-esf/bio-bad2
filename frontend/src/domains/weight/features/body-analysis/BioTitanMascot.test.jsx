// @vitest-environment happy-dom
import React, { act } from 'react'
import { createRoot } from 'react-dom/client'
import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { setLang } from '@shared/lib/i18n/i18n.js'

const store = vi.hoisted(() => ({ user: null }))
vi.mock('@store/core/useStore.js', () => ({
  useStore: vi.fn(selector => selector({ user: store.user })),
}))

import BioTitanMascot, { resolveTitanState, MASCOT_STATES } from './BioTitanMascot.jsx'

describe('BioTitanMascot states and interaction', () => {
  let container
  let root

  beforeEach(async () => {
    await setLang('fa')
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    store.user = null
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(async () => {
    act(() => root.unmount())
    container.remove()
    await setLang('en')
  })

  const render = async props => {
    await act(async () => {
      root.render(<BioTitanMascot isFa {...props} />)
    })
  }

  it('resolves biometric states with sex-specific thresholds and muscular high BMI', () => {
    expect(resolveTitanState(17.5, 12, true)).toBe('underweight')
    expect(resolveTitanState(21, 10, true)).toBe('lean_fit')
    expect(resolveTitanState(22, 15, true)).toBe('athletic')
    expect(resolveTitanState(27, 14, true)).toBe('bulking')
    expect(resolveTitanState(26.5, 20, true)).toBe('soft_bulk')
    expect(resolveTitanState(27, 26, true)).toBe('overweight')
    expect(resolveTitanState(32, 30, true)).toBe('obese')
    expect(resolveTitanState(31, 14, true)).toBe('bulking')
    expect(resolveTitanState(22, 18, false)).toBe('lean_fit')
    expect(resolveTitanState(22, 31, false)).toBe('overweight')
  })

  it('renders the active-care state for high BMI/BFP without alarm wording', async () => {
    await render({ bmi: 44.1, bfp: 43.2, gender: 'male' })
    const section = container.querySelector('section[data-state]')
    expect(section.dataset.state).toBe('obese')
    expect(container.textContent).toContain('مراقبت فعال')
    expect(container.textContent).not.toContain('اورلود')
    expect(container.querySelector('svg[data-character-state="obese"]')).not.toBeNull()
  })

  it('gives a one-shot reaction when the character is tapped', async () => {
    await render({ bmi: 44.1, bfp: 43.2, gender: 'male' })
    expect(container.textContent).toContain('برای واکنش تایتان ضربه بزن')
    const btn = container.querySelector('[data-testid="titan-character-button"]')
    await act(async () => { btn.click() })
    expect(container.textContent).toContain(MASCOT_STATES.obese.reactionsFa[0])
    await act(async () => { btn.click() })
    expect(container.textContent).toContain(MASCOT_STATES.obese.reactionsFa[1])
  })

  it('labels weekly trend relative to the goal direction', async () => {
    await render({ bmi: 26.5, bfp: 20, gender: 'male', targetW: 70, currentW: 75, rateAnalysis: { avgWeeklyDelta: -0.4 } })
    expect(container.textContent).toContain('به هدف نزدیک‌تر')
    await render({ bmi: 26.5, bfp: 20, gender: 'male', targetW: 80, currentW: 75, rateAnalysis: { avgWeeklyDelta: -0.4 } })
    expect(container.textContent).toContain('از هدف دورتر')
    await render({ bmi: 26.5, bfp: 20, gender: 'male', rateAnalysis: { avgWeeklyDelta: 0 } })
    expect(container.textContent).toContain('میانگین هفتگی باثبات')
  })

  it('lets admins preview every morph and return to live data', async () => {
    store.user = { role: 'admin' }
    await render({ bmi: 22, bfp: 15, gender: 'male' })
    expect(container.querySelector('section[data-state]').dataset.state).toBe('athletic')
    const leanBtn = [...container.querySelectorAll('button')].find(b => b.textContent.includes('کات و چابک'))
    await act(async () => { leanBtn.click() })
    expect(container.querySelector('section[data-state]').dataset.state).toBe('lean_fit')
    expect(container.querySelector('svg[data-character-state="lean_fit"]')).not.toBeNull()
    const liveBtn = [...container.querySelectorAll('button')].find(b => b.textContent.includes('دادهٔ واقعی'))
    await act(async () => { liveBtn.click() })
    expect(container.querySelector('section[data-state]').dataset.state).toBe('athletic')
  })
})